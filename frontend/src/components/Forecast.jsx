import { CalendarDays } from "lucide-react";
export default function Forecast({ days }) {
  if (!days?.length) return null;
  return <section className="forecast-section">
    <h2><CalendarDays size={20}/> 5-Day Forecast</h2>
    <div className="forecast-grid">{days.map((day) => <article className="forecast-day" key={day.date}>
      <strong>{day.day}</strong><img src={`https://openweathermap.org/img/wn/${day.icon}.png`} alt={day.description}/>
      <span className="forecast-description">{day.description}</span>
      <strong>{Math.round(day.max)}° <span className="low-temp">/ {Math.round(day.min)}°</span></strong>
    </article>)}</div>
  </section>;
}