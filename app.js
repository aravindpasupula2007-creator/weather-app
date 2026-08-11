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
getUserLocation();
