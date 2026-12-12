# Weather App AI — React + Express + Gemini

An upgraded copy of your Weather App. It keeps the storm background, blue heading, centered city search and dark weather card, and adds a 5-day forecast plus a floating Gemini-powered AI assistant.

## Requirements
- Node.js 20.19+ or 22.12+
- OpenWeatherMap API key (for live weather)
- Google Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey)

Gemini's free tier is subject to Google's model, region and usage limits. A ChatGPT subscription is not required. Do not enable billing unless you intentionally choose to.

## 1. Configure and run the backend
Open a terminal in `backend`:

```bash
npm install
```

Copy `.env.example` to `.env` inside `backend`, then add your own keys:

```env
WEATHER_API_KEY=your_openweathermap_api_key
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
PORT=5000
FRONTEND_URL=http://localhost:5173
```

Keep `.env` private. Never paste API keys into React code, GitHub, screenshots or chat messages.

Start the backend:

```bash
npm run dev
```

## 2. Configure and run the frontend
Open a second terminal in `frontend`:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173/weather-app/`).

## Included
- Original storm background and overall layout retained
- City search, current weather, feels-like temperature, humidity and wind
- 5-day forecast using OpenWeatherMap's 5-day/3-hour forecast endpoint
- Main search updates shared React state; AI receives the latest searched city and forecast
- Floating assistant appears after 4 seconds, drops from above the viewport, bounces and remains fixed bottom-right
- Original synthesized falling swoosh/chime sound (not copied from another app) and sound toggle
- Gemini assistant can answer greetings/general chat as well as weather questions
- Weather answers use supplied weather API data; the assistant is instructed not to invent live weather

## Sound
The sound is generated with Web Audio. Modern browsers may block audio autoplay before the visitor interacts with the page. The drop animation still plays; after interacting with the page, use the speaker control in the chat panel to manage sound.

## Deploy
### Backend on Render
Create a Web Service with `backend` as the Root Directory:
- Build command: `npm install`
- Start command: `npm start`
- Environment variables: `WEATHER_API_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `FRONTEND_URL`
- Set `FRONTEND_URL` to the exact deployed frontend origin (for a GitHub Pages project site, usually `https://YOURNAME.github.io`).

### Frontend on GitHub Pages
The Vite config is set to `base: "/weather-app/"` for your existing `weather-app` repository.
Set `VITE_API_BASE_URL` to your Render backend URL before building. In Windows PowerShell, from `frontend`:

```powershell
$env:VITE_API_BASE_URL="https://YOUR-RENDER-SERVICE.onrender.com"
npm run build
```

Deploy `frontend/dist` with your existing GitHub Pages workflow. If your repository name differs, update `base` in `frontend/vite.config.js`.

## Security
Never put API keys in React code, `VITE_` variables, GitHub Pages, or a committed file. Keep real keys only in `backend/.env` locally and backend environment variables in production. The ZIP intentionally does not include any real `.env` file or API keys.
