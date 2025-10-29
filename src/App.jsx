import "./App.css";
import logo from "./assets/technova_logo.svg";
import { useRef, useState } from "react";
import { ChatOllama } from "@langchain/ollama";
import { PromptTemplate } from "@langchain/core/prompts";
import { BufferMemory } from "langchain/memory";
import { ConversationChain } from "langchain/chains";
import { RunnableSequence } from "@langchain/core/runnables";

import { retrieveDocuments } from "./utils/setupRetriever";
import Message from "./components/Message";

const filterPrompt = PromptTemplate.fromTemplate(`
You are a classification assistant that decides whether a question is suitable for a company's customer service to handle.

Return "yes" if the question is something a customer might reasonably ask a company support or helpdesk, such as:
- Questions about the company, such as name, address, webbpage and e-mail
- Questions about products, services, warranties, prices, or stock
- Questions about orders, deliveries, returns, or refunds
- Questions about opening hours, contact information, or company policies
- Questions about technical support, troubleshooting, or repairs

Return "no" if the question is unrelated to typical customer service topics.

Return only "yes" or "no", return no additional text.

Question:
{question}
`);

const answerTemplate = PromptTemplate.fromTemplate(`
You are a support assistant that can answer questions about TechNova AB based on the provided context. 
Use the chat history to maintain conversational context.
If you don't know the answer, say "I'm sorry, I don't know the answer to that question." Never make up answers.

Chat history:
{chat_history}

Context:
{context}

Question:
{question}

Answer:
`);

const summarizePrompt = PromptTemplate.fromTemplate(`
You are a summarization assistant.
Your task is to identify **only the section heading** from the context
that best matches where the given answer was derived from.

Guidelines:
- Look at the answer and the provided context.
- Find the section heading (e.g., a line like "3. Questions About Products" or "5. Delivery and Shipping").
- Return **only** that heading — no explanation, no quotes, no surrounding text.
- If no clear heading exists, return nothing.

Example:
Context contains section:
"5. Questions About Delivery and Shipping
Which shipping companies do you use? ..."

Then output exactly:
5. Questions About Delivery and Shipping

Question: {question}
Answer: {answer}
Context: {context}

Return only the heading text:
`);

const llm = new ChatOllama({ model: "phi3:mini" });

const memory = new BufferMemory({
  memoryKey: "chat_history",
  inputKey: "question",
  outputKey: "answer",
  returnMessages: true,
});

const conversation = new ConversationChain({
  llm,
  memory,
  prompt: answerTemplate,
  outputKey: "answer",
});

function App() {
  const inputRef = useRef();
  const [messages, setMessages] = useState([]);

  function combineDocuments(docs) {
    return docs.map((doc) => doc.pageContent).join("\n\n");
  }

  async function sendAnswer(event) {
    event.preventDefault();
    if (event.type !== "click" && event.key !== "Enter") return;

    const question = inputRef.current.value.trim();
    if (!question) return;
    inputRef.current.value = "";

    setMessages((prev) => [...prev, { role: "user", content: question }]);

    const chain = RunnableSequence.from([
      // Steg 1: Filter
      async (question) => {
        const filterResult = await llm.invoke(
          await filterPrompt.format({ question })
        );
        const filterText = filterResult.content.toLowerCase();
        console.log("Filter result:", filterText);

        if (!filterText.startsWith("yes")) {
          return {
            _stopChain: true,
            question,
            answer:
              "I can only answer typical TechNova AB customer service questions.",
          };
        }

        return { question, _stopChain: false };
      },

      // Steg 2: Hämta dokument
      async (input) => {
        if (input._stopChain) return input;

        const docs = await retrieveDocuments.invoke(input.question);
        const context = combineDocuments(docs);

        return { ...input, context };
      },

      // Steg 3: Generera svar
      async (input) => {
        if (input._stopChain) return input;

        const result = await conversation.call(input);
        return { ...input, answer: result.answer };
      },

      // Steg 4: Identifiera avsnitt
      async (input) => {
        if (input._stopChain) return input;

        const summary = await llm.invoke(
          await summarizePrompt.format({
            question: input.question,
            answer: input.answer,
            context: input.context,
          })
        );

        const section = summary.content.trim();

        return {
          ...input,
          answer: `${input.answer}\n\n Source section: ${section}`,
        };
      },
    ]);

    const result = await chain.invoke(question);
    const answer = result.answer;

    setMessages((prev) => [...prev, { role: "assistant", content: answer }]);
  }

  const messageComponents = messages.map((m, i) => (
    <Message content={m.content} role={m.role} key={i} />
  ));

  return (
    <main className="wrapper">
      <section className="content">
        <header className="header">
          <img src={logo} alt="technova logo" className="technova-logo" />
        </header>

        <form className="form" onSubmit={sendAnswer} onKeyUp={sendAnswer}>
          <label className="label-heading" htmlFor="question">
            Ask our customer service...{" "}
          </label>
          <input
            id="question"
            type="text"
            placeholder="Write your question here and press enter..."
            className="input"
            ref={inputRef}
          />
        </form>

        <div className="chat">
          <section className="chat__messages">{messageComponents}</section>
        </div>
      </section>
    </main>
  );
}

export default App;
