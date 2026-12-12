import { Droplets, Wind, ThermometerSun } from "lucide-react";
export default function WeatherCard({ data }) {
  const icon = data.weather?.[0]?.icon;
  const description = data.weather?.[0]?.description || "Weather unavailable";
  return <section className="weather-card" aria-live="polite">
    <h2>{data.name}{data.sys?.country ? `, ${data.sys.country}` : ""}</h2>
    {icon && <img className="current-weather-icon" src={`https://openweathermap.org/img/wn/${icon}@2x.png`} alt={description}/>}
    <p className="current-temperature">{Math.round(data.main.temp * 10) / 10}°C</p>
    <p className="weather-description">{description}</p>
    <div className="weather-details">
      <span><ThermometerSun size={17}/> Feels like {Math.round(data.main.feels_like)}°C</span>
      <span><Droplets size={17}/> {data.main.humidity}% humidity</span>
      <span><Wind size={17}/> {Math.round(data.wind?.speed || 0)} m/s wind</span>
    </div>
  </section>;
}