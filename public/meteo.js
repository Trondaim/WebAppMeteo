const cityEl = document.getElementById("city-name");
const tempEl = document.getElementById("temperature");
const windEl = document.getElementById("wind");
const lastUpdateEl = document.getElementById("last-update");
const statusEl = document.getElementById("status");

async function loadConfig() {
  const res = await fetch("config.json", { cache: "no-cache" });
  if (!res.ok) {
    throw new Error("Impossible de charger le fichier de configuration (config.json)");
  }
  return res.json();
}

async function geocodeCity(city, country) {
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.searchParams.set("name", city);
  if (country) url.searchParams.set("country", country);
  url.searchParams.set("count", "1");

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error("Erreur lors de la récupération des coordonnées");
  }

  const data = await res.json();
  if (!data.results || data.results.length === 0) {
    throw new Error(`Ville introuvable : ${city}`);
  }

  const { latitude, longitude, name, country_code, timezone } = data.results[0];
  return { latitude, longitude, displayName: name, countryCode: country_code, timezone };
}

async function fetchWeather(latitude, longitude) {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", latitude);
  url.searchParams.set("longitude", longitude);
  url.searchParams.set("current", "temperature_2m,wind_speed_10m");

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error("Erreur lors de la récupération des données météo");
  }

  const data = await res.json();
  return data.current;
}

function formatTime(date) {
  return date.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit"
  });
}

async function updateWeatherOnce() {
  try {
    statusEl.textContent = "Mise à jour des données météo…";

    const config = await loadConfig();
    const { city, country, refreshIntervalMinutes } = config;

    cityEl.textContent = city;

    const geo = await geocodeCity(city, country);
    cityEl.textContent = `${geo.displayName} (${geo.countryCode})`;

    const current = await fetchWeather(geo.latitude, geo.longitude);

    const temperature = current.temperature_2m;
    const windSpeed = current.wind_speed_10m;

    tempEl.textContent = `${Math.round(temperature)}°C`;
    windEl.textContent = `${Math.round(windSpeed)} km/h`;
    lastUpdateEl.textContent = formatTime(new Date());
    statusEl.textContent = "Données mises à jour.";
  } catch (err) {
    console.error(err);
    statusEl.textContent = err.message || "Erreur lors de la récupération des données.";
    tempEl.textContent = "--°C";
    windEl.textContent = "-- km/h";
  }
}

async function init() {
  // Premier chargement
  await updateWeatherOnce();

  // Relire la config pour connaître l’intervalle
  try {
    const config = await loadConfig();
    const minutes = Number(config.refreshIntervalMinutes) || 60;
    const intervalMs = minutes * 60 * 1000;

    setInterval(updateWeatherOnce, intervalMs);
  } catch (err) {
    console.error("Erreur de configuration, utilisation de l’intervalle par défaut (60 min)", err);
    setInterval(updateWeatherOnce, 60 * 60 * 1000);
  }
}

init();
