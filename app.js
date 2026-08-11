console.log("Weather App loaded");

const locationElement = document.getElementById("location");
const temperatureElement = document.getElementById("temperature");
const conditionElement = document.getElementById("condition");
const feelsLikeElement = document.getElementById("feels-like");
const humidityElement = document.getElementById("humidity");
const windSpeedElement = document.getElementById("wind-speed");
const weatherIconElement = document.getElementById("weather-icon");
const retryButton = document.getElementById("retry-button");
const dailyForecastElement = document.getElementById("daily-forecast");
const hourlyForecastElement = document.getElementById("hourly-forecast");
const locationAccuracyElement = document.getElementById("location-accuracy");

function getUserLocation() {
  hideRetryButton();
  if (!navigator.geolocation) {
    locationElement.textContent =
      "Geolocation is not supported by this browser.";
    showRetryButton();
    return;
  }

  navigator.geolocation.getCurrentPosition(
    handleLocationSuccess,
    handleLocationError,
    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    },
  );
}
function getWeatherTheme(weather) {
  const temperature = weather.temperature;
  const weatherCode = weather.weatherCode;

  const hour = new Date(weather.time).getHours();
  const isNight = hour >= 19 || hour < 6;

  // Thunderstorm
  if (weatherCode >= 95) {
    return "storm";
  }

  // Rain / drizzle
  if (weatherCode >= 51 && weatherCode <= 82) {
    return "rain";
  }

  // Fog
  if (weatherCode >= 45 && weatherCode <= 48) {
    return "fog";
  }

  // Snow
  if (weatherCode >= 71 && weatherCode <= 86) {
    return "snow";
  }

  // Night
  if (isNight) {
    return "night";
  }

  // Very hot
  if (temperature >= 32) {
    return "hot";
  }

  // Warm
  if (temperature >= 26) {
    return "warm";
  }

  // Cool
  if (temperature < 20) {
    return "cool";
  }

  // Default
  return "clear";
}
const weatherThemes = {
  clear: {
    background: "#dff1ff",
    backgroundSecondary: "#a9dfff",
    surface: "rgba(255, 255, 255, 0.68)",
    surfaceStrong: "rgba(255, 255, 255, 0.86)",
    text: "#10243e",
    textSecondary: "#58708d",
    textMuted: "#7890a8",
    accent: "#1683d8",
    accentSoft: "rgba(22, 131, 216, 0.14)",
  },

  warm: {
    background: "#fff1cf",
    backgroundSecondary: "#ffd59a",
    surface: "rgba(255, 255, 255, 0.65)",
    surfaceStrong: "rgba(255, 255, 255, 0.84)",
    text: "#432b13",
    textSecondary: "#76532e",
    textMuted: "#9a7650",
    accent: "#e58a17",
    accentSoft: "rgba(229, 138, 23, 0.15)",
  },

  hot: {
    background: "#ffe0b2",
    backgroundSecondary: "#ffae6d",
    surface: "rgba(255, 249, 239, 0.68)",
    surfaceStrong: "rgba(255, 250, 243, 0.88)",
    text: "#49210f",
    textSecondary: "#7b4527",
    textMuted: "#a76b4a",
    accent: "#e85d04",
    accentSoft: "rgba(232, 93, 4, 0.15)",
  },

  cool: {
    background: "#dcecff",
    backgroundSecondary: "#b7d2f4",
    surface: "rgba(255, 255, 255, 0.68)",
    surfaceStrong: "rgba(255, 255, 255, 0.86)",
    text: "#172b46",
    textSecondary: "#526b88",
    textMuted: "#7890a8",
    accent: "#3978c7",
    accentSoft: "rgba(57, 120, 199, 0.14)",
  },

  rain: {
    background: "#b9cce0",
    backgroundSecondary: "#7189a5",
    surface: "rgba(242, 247, 252, 0.58)",
    surfaceStrong: "rgba(242, 247, 252, 0.76)",
    text: "#142337",
    textSecondary: "#455a72",
    textMuted: "#687d94",
    accent: "#287fb8",
    accentSoft: "rgba(40, 127, 184, 0.15)",
  },

  fog: {
    background: "#d8dde1",
    backgroundSecondary: "#b8c0c6",
    surface: "rgba(255, 255, 255, 0.62)",
    surfaceStrong: "rgba(255, 255, 255, 0.80)",
    text: "#29343d",
    textSecondary: "#5f6b73",
    textMuted: "#818b91",
    accent: "#697983",
    accentSoft: "rgba(105, 121, 131, 0.14)",
  },

  snow: {
    background: "#e9f5ff",
    backgroundSecondary: "#c8e4f8",
    surface: "rgba(255, 255, 255, 0.72)",
    surfaceStrong: "rgba(255, 255, 255, 0.90)",
    text: "#19324a",
    textSecondary: "#56728c",
    textMuted: "#7f98ad",
    accent: "#4b9bd1",
    accentSoft: "rgba(75, 155, 209, 0.14)",
  },

  storm: {
    background: "#262a44",
    backgroundSecondary: "#15172c",
    surface: "rgba(43, 47, 75, 0.72)",
    surfaceStrong: "rgba(52, 57, 88, 0.82)",
    text: "#f4f6ff",
    textSecondary: "#c5c9df",
    textMuted: "#969cb8",
    accent: "#9b8cff",
    accentSoft: "rgba(155, 140, 255, 0.17)",
  },

  night: {
    background: "#101c35",
    backgroundSecondary: "#182b4d",
    surface: "rgba(27, 43, 72, 0.70)",
    surfaceStrong: "rgba(34, 53, 86, 0.84)",
    text: "#f2f6ff",
    textSecondary: "#b7c7df",
    textMuted: "#8295b1",
    accent: "#7bb8ff",
    accentSoft: "rgba(123, 184, 255, 0.15)",
  },
};
async function handleLocationSuccess(position) {
  const latitude = position.coords.latitude;
  const longitude = position.coords.longitude;
  const accuracy = position.coords.accuracy;

  console.log("Latitude:", latitude);
  console.log("Longitude:", longitude);
  console.log(`Location accuracy: ±${Math.round(accuracy)} meters`);

  locationAccuracyElement.textContent = `Location accuracy: ±${Math.round(accuracy)} meters`;
  locationElement.textContent = "Finding your location...";
  conditionElement.textContent = "Finding your location...";

  try {
    // Reverse geocoding
    const locationData = await reverseGeocode(latitude, longitude);

    console.log("Reverse geocoding response:", locationData);

    console.log("Address object:", locationData.address);

    const address = locationData.address;

    const locality =
      address.city ||
      address.town ||
      address.village ||
      address.hamlet ||
      address.municipality ||
      "Unknown location";

    const state = address.state || "";
    const country = address.country || "";

    locationElement.textContent = `${locality}, ${state}, ${country}`;

    // Weather data
    const weatherData = await getWeather(latitude, longitude);
    const hourlyForecast = normalizeHourlyData(weatherData);
    const dailyForecast = normalizeDailyData(weatherData);

    console.log("Weather response:", weatherData);
    console.log("Hourly forecast:", hourlyForecast);
    console.log("Daily forecast:", dailyForecast);
    const next24Hours = getNext24Hours(
      hourlyForecast,
      weatherData.current.time,
    );

    renderDailyForecast(dailyForecast);
    renderHourlyForecast(next24Hours);
    renderDailyForecast(dailyForecast);

    // Normalize weather data
    const weather = normalizeWeatherData(weatherData);

    weatherIconElement.textContent = weather.icon;
    console.log("Normalized weather:", weather);
    applyWeatherTheme(weather);
    temperatureElement.textContent = `${weather.temperature}°C`;

    conditionElement.textContent = weather.condition;

    feelsLikeElement.textContent = `${weather.feelsLike}°C`;

    humidityElement.textContent = `${weather.humidity}%`;

    windSpeedElement.textContent = `${weather.windSpeed} km/h`;
  } catch (error) {
    console.error("Application error:", error);

    showRetryButton();

    locationElement.textContent = "We couldn't load the weather right now.";

    conditionElement.textContent =
      "Please check your connection and try again.";
  }
}

function handleLocationError(error) {
  console.error("Location error:", error);

  showRetryButton();

  switch (error.code) {
    case error.PERMISSION_DENIED:
      locationElement.textContent =
        "Location permission was denied. Please allow location access and try again.";
      break;

    case error.POSITION_UNAVAILABLE:
      locationElement.textContent = "Your location could not be determined.";
      break;

    case error.TIMEOUT:
      locationElement.textContent =
        "Location request timed out. Please try again.";
      break;

    default:
      locationElement.textContent = "Unable to get your location.";
  }
}
retryButton.addEventListener("click", getUserLocation);
function showRetryButton() {
  retryButton.hidden = false;
}

function hideRetryButton() {
  retryButton.hidden = true;
}
function renderDailyForecast(dailyForecast) {
  dailyForecastElement.innerHTML = "";

  dailyForecast.forEach((day) => {
    const dayElement = document.createElement("div");

    dayElement.className = "forecast-day";

    dayElement.innerHTML = `
            <p class="forecast-date">${day.date}</p>

            <div class="forecast-icon">
                ${day.icon}
            </div>

            <p class="forecast-condition">
                ${day.condition}
            </p>

            <div class="forecast-temperatures">
                <strong>${day.high}°C</strong>
                <span>${day.low}°C</span>
            </div>

            <p class="forecast-rain">
                💧 ${day.precipitationProbability}%
            </p>
        `;

    dailyForecastElement.appendChild(dayElement);
  });
}
function getNext24Hours(hourlyForecast, currentTime) {
  const currentHourIndex = hourlyForecast.findIndex(
    (hour) => hour.time >= currentTime,
  );

  if (currentHourIndex === -1) {
    return hourlyForecast.slice(0, 24);
  }

  return hourlyForecast.slice(currentHourIndex, currentHourIndex + 24);
}
function renderHourlyForecast(hourlyForecast) {
  hourlyForecastElement.innerHTML = "";

  hourlyForecast.forEach((hour) => {
    const hourElement = document.createElement("div");

    hourElement.className = "hourly-item";

    const time = new Date(`${hour.time}:00`).toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });

    hourElement.innerHTML = `
            <p class="hourly-time">${time}</p>

            <div class="hourly-icon">
                ${hour.icon}
            </div>

            <strong class="hourly-temperature">
                ${hour.temperature}°C
            </strong>

            <p class="hourly-rain">
                💧 ${hour.precipitationProbability}%
            </p>
        `;

    hourlyForecastElement.appendChild(hourElement);
  });
}
function applyWeatherTheme(weather) {
  const themeName = getWeatherTheme(weather);

  const theme = weatherThemes[themeName];

  if (!theme) {
    console.warn("Unknown weather theme:", themeName);
    return;
  }

  console.log("Applying weather theme:", themeName);

  const root = document.documentElement;

  root.style.setProperty("--color-background", theme.background);

  root.style.setProperty(
    "--color-background-secondary",
    theme.backgroundSecondary,
  );

  root.style.setProperty("--color-surface", theme.surface);

  root.style.setProperty("--color-surface-strong", theme.surfaceStrong);

  root.style.setProperty("--color-text", theme.text);

  root.style.setProperty("--color-text-secondary", theme.textSecondary);

  root.style.setProperty("--color-text-muted", theme.textMuted);

  root.style.setProperty("--color-accent", theme.accent);

  root.style.setProperty("--color-accent-soft", theme.accentSoft);
}
getUserLocation();
