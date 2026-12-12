# AtmosAI 🌦️ — AI-Powered Weather Assistant

AtmosAI is an AI-powered weather application built with React, Node.js and Express. It provides real-time weather information, a 5-day forecast and an AI assistant powered by Groq.

## 🚀 Features

- Search weather by city.
- Real-time weather information using OpenWeatherMap.
- 5-day weather forecast.
- AI-powered weather assistant using Groq.
- AI assistant with animated arrival effect and sound.
- Responsive user interface.
- Secure backend API integration.

## 🛠️ Tech Stack

**Frontend**
- React.js
- Vite
- JavaScript
- CSS

**Backend**
- Node.js
- Express.js
- REST API

**APIs & Services**
- OpenWeatherMap API
- Groq API
- Render (Backend Hosting)
- Vercel (Frontend Hosting)

## 📁 Project Structure

```text
AtmosAI/
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── README.md
```

## 💻 Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/itz-Hari/AtmosAI.git
cd AtmosAI
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
WEATHER_API_KEY=your_openweathermap_api_key
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-20b
PORT=5000
FRONTEND_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

### 3. Configure the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_BASE_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL provided by Vite.

## ☁️ Deployment

### Backend — Render

1. Create a Web Service on Render.
2. Connect the AtmosAI GitHub repository.
3. Set Root Directory to `backend`.
4. Set Build Command to `npm install`.
5. Set Start Command to `npm start`.
6. Add these environment variables:

```env
WEATHER_API_KEY=your_openweathermap_api_key
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-20b
FRONTEND_URL=your_vercel_frontend_url
```

Render automatically provides the `PORT` environment variable.

### Frontend — Vercel

1. Import the AtmosAI GitHub repository into Vercel.
2. Set Root Directory to `frontend`.
3. Framework Preset: Vite.
4. Build Command: `npm run build`.
5. Output Directory: `dist`.
6. Add the environment variable:

```env
VITE_API_BASE_URL=https://your-render-backend.onrender.com
```

Deploy the application.

After deployment, update `FRONTEND_URL` in Render with your exact Vercel frontend URL.

## 🔐 Security

- Never expose API keys in frontend code.
- Keep backend secrets inside environment variables.
- Never commit `.env` files to GitHub.
- Use environment variables for production configuration.

## 👨‍💻 Developer

**Hariharan**

GitHub: https://github.com/itz-Hari

---

Built with ❤️ using React, Node.js, Express and Groq AI.