export default function SearchBar({ city, setCity, searchWeather, loading }) {
  return <form className="search-Box" onSubmit={(event) => { event.preventDefault(); searchWeather(city); }}>
    <input value={city} onChange={(event) => setCity(event.target.value)} placeholder="Enter city" aria-label="Search city"/>
    <button type="submit" disabled={loading}>{loading ? "Searching..." : "Search"}</button>
  </form>;
}