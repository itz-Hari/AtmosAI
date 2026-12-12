import { useCallback, useState } from "react";
import SearchBar from "./components/SearchBar";
import WeatherCard from "./components/WeatherCard";
import Forecast from "./components/Forecast";
import WeatherAI from "./components/WeatherAI";
import { apiUrl } from "./lib/api";
import "./App.css";

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const searchWeather = useCallback(async (value = city) => {
    const query = value.trim();

    if (!query) { setError(<>
      Please enter a city bro 😭
      <br />
      What bro, it's very wrong bro 😂
    </>); 
    setWeather(null); setForecast([]); return; }
    setLoading(true); setError("");

    try {
      const response = await fetch(apiUrl(`/api/weather?city=${encodeURIComponent(query)}`));
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to fetch weather.");
      setWeather(data.current);
      setForecast(data.forecast || []);
      setCity(data.current.name);
      
    } catch (err) {
      setWeather(null); setForecast([]);
      setError(err.message || "Something went wrong. Please try again.");
    } finally { setLoading(false); }
  }, [city]);

  return <main className="app">
    <p style={{color:"white"}}>
  <b style={{ color: "AccentColor" }}>Note:</b>{" "}
  This website is currently a work in progress. If the AI Assistant
  encounters an error with your first message, please try again
  or rephrase your request.
</p>
    <h1 className="animated-title">
  <span className="brand-name">AtmosAI</span>
  <small> — Weather & AI Assistant</small>
</h1>
    <SearchBar city={city} setCity={setCity} searchWeather={searchWeather} loading={loading}/>
    {loading && <p className="status-message">Checking the weather...</p>}
    {error && <p className="status-message error-message" role="alert">{error}</p>}
    {weather && <><WeatherCard data={weather}/><Forecast days={forecast}/></>}
    <WeatherAI weather={weather} forecast={forecast}/>
  </main>;
}