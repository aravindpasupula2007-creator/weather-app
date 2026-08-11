console.log("Weather App loaded");

const locationElement = document.getElementById("location");
const temperatureElement = document.getElementById("temperature");
const conditionElement = document.getElementById("condition");
const feelsLikeElement = document.getElementById("feels-like");
const humidityElement = document.getElementById("humidity");
const windSpeedElement = document.getElementById("wind-speed");
const weatherIconElement =
    document.getElementById("weather-icon");

function getUserLocation() {
  if (!navigator.geolocation) {
    locationElement.textContent =
      "Geolocation is not supported by this browser.";
    return;
  }

  navigator.geolocation.getCurrentPosition(
    handleLocationSuccess,
    handleLocationError,
  );
}

async function handleLocationSuccess(position) {
  const latitude = position.coords.latitude;
  const longitude = position.coords.longitude;

  console.log("Latitude:", latitude);
  console.log("Longitude:", longitude);

  locationElement.textContent = "Finding your location...";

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

    console.log("Weather response:", weatherData);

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

    locationElement.textContent =
      "Something went wrong while loading your location and weather.";
  }
}

function handleLocationError(error) {
  console.error("Location error:", error);

  locationElement.textContent = "Unable to get your location.";
}

getUserLocation();
