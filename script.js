async function searchWeather() {
  const city = document.getElementById("cityInput").value;
  const result = document.getElementById("mainResult");
  result.innerHTML = "";

  try {
    const geoRes = await fetch(
      "https://geocoding-api.open-meteo.com/v1/search?name=" +
        encodeURIComponent(city) +
        "&count=1"
    );
    const geoData = await geoRes.json();

    if (!geoData.results) {
      throw new Error("Ciudad no encontrada");
    }

    const location = geoData.results[0];

    const weatherRes = await fetch(
      "https://api.open-meteo.com/v1/forecast" +
        "?latitude=" + location.latitude +
        "&longitude=" + location.longitude +
        "&current=temperature_2m,wind_speed_10m,wind_direction_10m,weather_code" +
        "&timezone=auto"
    );

    const weatherData = await weatherRes.json();

    const weather = {
      city: location.name,
      country: location.country,
      temperature: weatherData.current.temperature_2m,
      wind: weatherData.current.wind_speed_10m,
      direction: weatherData.current.wind_direction_10m,
      code: weatherData.current.weather_code
    };

    result.innerHTML = `
      <div class="weather-card">
        <h5>${weather.city}, ${weather.country}</h5>
        <p>Temperatura: ${weather.temperature} °C</p>
        <p>Viento: ${weather.wind} km/h</p>
        <p>Direccion del viento: ${weather.direction}°</p>
        <p>Codigo del clima: ${weather.code}</p>
        <button class="btn btn-neon mt-3"
          onclick='addFavorite(${JSON.stringify(weather)})'>
          Agregar a favoritos
        </button>
      </div>
    `;
  } catch (error) {
    result.innerHTML = `<p class="text-danger">${error.message}</p>`;
  }
}

/* ===== FAVORITES ===== */

function addFavorite(weather) {
  const favorites =
    JSON.parse(localStorage.getItem("favorites")) || [];

  if (!favorites.find(f => f.city === weather.city)) {
    favorites.push(weather);
    localStorage.setItem("favorites", JSON.stringify(favorites));
    loadFavorites();
  }
}

function removeFavorite(city) {
  let favorites =
    JSON.parse(localStorage.getItem("favorites")) || [];

  favorites = favorites.filter(f => f.city !== city);
  localStorage.setItem("favorites", JSON.stringify(favorites));
  loadFavorites();
}

function loadFavorites() {
  const container = document.getElementById("favorites");
  container.innerHTML = "";

  const favorites =
    JSON.parse(localStorage.getItem("favorites")) || [];

  favorites.forEach(weather => {
    container.innerHTML += `
      <div class="favorite-card">
        <strong>${weather.city}</strong>
        <p>${weather.temperature} °C | ${weather.wind} km/h</p>
        <span class="remove-btn"
          onclick="removeFavorite('${weather.city}')">
          Eliminar
        </span>
      </div>
    `;
  });
}

loadFavorites();
