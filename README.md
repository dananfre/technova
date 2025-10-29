# TechNova – AI Customer Support Chatbot

TechNova är ett React + Vite-projekt som implementerar en "intelligent" kundtjänstassistent.  
Assistenten använder **Ollama (phi3:mini)** som språkmodell och **Supabase** som kunskapsdatabas för att besvara kundfrågor baserade på företagets FAQ och policy-dokument.

Examinerande uppgift i kursen "Utveckling av AI-drivna webbapplikationer" på utbildning Frontendutvecklare 400 yhp på Folkuniversitetet.

---

## Funktioner

- **AI-baserad frågehantering** – modellen analyserar frågan och svarar endast på kundtjänstrelaterade ämnen.
- **Dynamisk dokumenthämtning** – kontext hämtas från Supabase utifrån användarens fråga.
- **Minneshantering** – tidigare meddelanden bevaras via LangChain BufferMemory.
- **Källhänvisning** – varje svar visar vilket avsnitt i dokumentet det baseras på.
- **Filtersteg** – systemet sorterar bort irrelevanta frågor automatiskt.

---

## Teknologier

| Teknologi | Användning |
|------------|-------------|
| **React (Vite)** | Frontend-ramverk |
| **LangChain** | LLM-hantering och kedjelogik |
| **Ollama (phi3:mini)** | Lokalt LLM för svarsgenerering |
| **Supabase** | Databas och dokumenthämtning |
| **CSS / Flexbox** | Layout och styling |

---

## Begränsningar

Jag fick välja en svagare språkmodell pga begränsningar i hårdvara. Detta resulterade bland annat i att svenska inte fungerade som språk. Den FAQ som lästs in till supabase är därför översatt till engelska:

![Supabase_screenshot](./public/Supabase_screenshot.png)

