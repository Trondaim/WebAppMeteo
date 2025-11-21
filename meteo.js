// Sélecteurs liés à ton HTML actuel
const cityNameEl = document.getElementById("city-name");
const tempEl = document.getElementById("temperature");
const iconEl = document.querySelector(".icon");
const footerTextEl = document.querySelector(".footer span");

// Charge la configuration (ville uniquement)
async function loadConfig() {
  const res = await fetch("config.json", { cache: "no-cache" });
  if (!res.ok) throw new Error();
  return res.json(); // { city: "Niort" }
}

// Appel API de géocodage Open-Meteo (ville → lat/lon)
async function geocodeCity(city) {
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.searchParams.set("name", city);
  url.searchParams.set("count", "1");

  const res = await fetch(url);
  if (!res.ok) throw new Error();

  const data = await res.json();
  if (!data.results || data.results.length === 0) throw new Error();

  const { latitude, longitude, name } = data.results[0];
  return { latitude, longitude, name };
}

// Appel API météo Open-Meteo (température + weather_code + is_day)
async function fetchWeather(latitude, longitude) {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", latitude);
  url.searchParams.set("longitude", longitude);
  url.searchParams.set("current", "temperature_2m,weather_code,is_day");

  const res = await fetch(url);
  if (!res.ok) throw new Error();

  const data = await res.json();
  if (!data.current) throw new Error();

  const { temperature_2m, weather_code, is_day } = data.current;
  return { temperature_2m, weather_code, is_day };
}

// Mappe weather_code Open-Meteo → icônes OpenWeather
function mapWeatherCodeToIconId(code, isDay) {
  const suffix = isDay ? "d" : "n";

  if (code === 0) return "01" + suffix;
  if (code === 1 || code === 2) return "02" + suffix;
  if (code === 3) return "03" + suffix;
  if (code === 45 || code === 48) return "50" + suffix;

  if (code >= 51 && code <= 57) return "09" + suffix;
  if ((code >= 61 && code <= 65) || (code >= 80 && code <= 82)) return "10" + suffix;
  if (code >= 71 && code <= 77) return "13" + suffix;
  if (code >= 95 && code <= 99) return "11" + suffix;

  return "02" + suffix; // fallback silencieux
}

// Met à jour le DOM
function updateUI(cityLabel, temperature, weatherCode, isDay) {
  cityNameEl.textContent = cityLabel;

  tempEl.textContent = `${Math.round(temperature)}°C`;

  const iconId = mapWeatherCodeToIconId(weatherCode, isDay);
  iconEl.src = `https://openweathermap.org/img/wn/${iconId}@4x.png`;

  footerTextEl.textContent = `La ville de ${cityLabel} vous souhaite une belle journée !`;
}

// Gestion de la météo
async function updateWeather() {
  try {
    const config = await loadConfig();
    const cityFromConfig = config.city;

    const { latitude, longitude, name } = await geocodeCity(cityFromConfig);
    const { temperature_2m, weather_code, is_day } = await fetchWeather(latitude, longitude);

    updateUI(name, temperature_2m, weather_code, is_day);
  } catch {
    // Si le code plante
    tempEl.textContent = "--°C";
    iconEl.src = "https://openweathermap.org/img/wn/02n@4x.png";
  }
}

// Init + rafraîchissement automatique
async function init() {
  await updateWeather();
  setInterval(updateWeather, 60 * 60 * 1000); // toutes les heures
}

init();
