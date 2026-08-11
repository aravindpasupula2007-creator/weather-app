async function reverseGeocode(latitude, longitude) {
  const url =
    `https://nominatim.openstreetmap.org/reverse` +
    `?format=jsonv2` +
    `&lat=${latitude}` +
    `&lon=${longitude}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Reverse geocoding failed: ${response.status}`);
  }

  return response.json();
}

async function getWeather(latitude, longitude) {
  const url =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${latitude}` +
    `&longitude=${longitude}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m` +
    `&hourly=temperature_2m,weather_code,precipitation_probability` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
    `&timezone=auto` +
    `&forecast_days=7`;

  console.log("Weather API URL:", url);

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Weather request failed: ${response.status}`);
  }

  return response.json();
}

function getWeatherCondition(weatherCode) {
  const weatherConditions = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",

    45: "Fog",
    48: "Depositing rime fog",

    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",

    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",

    71: "Slight snow",
    73: "Moderate snow",
    75: "Heavy snow",

    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",

    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail",
  };

  return weatherConditions[weatherCode] || "Unknown weather";
}

function getWeatherIcon(weatherCode) {
  const weatherIcons = {
    0: "☀️",

    1: "🌤️",
    2: "⛅",
    3: "☁️",

    45: "🌫️",
    48: "🌫️",

    51: "🌦️",
    53: "🌦️",
    55: "🌧️",

    61: "🌧️",
    63: "🌧️",
    65: "🌧️",

    71: "🌨️",
    73: "❄️",
    75: "❄️",

    80: "🌦️",
    81: "🌧️",
    82: "🌧️",

    95: "⛈️",
    96: "⛈️",
    99: "⛈️",
  };

  return weatherIcons[weatherCode] || "🌡️";
}

function normalizeWeatherData(weatherData) {
  const current = weatherData.current;

  return {
    temperature: current.temperature_2m,
    feelsLike: current.apparent_temperature,
    humidity: current.relative_humidity_2m,
    windSpeed: current.wind_speed_10m,
    weatherCode: current.weather_code,
    condition: getWeatherCondition(current.weather_code),
    icon: getWeatherIcon(current.weather_code),
    time: current.time,
    timezone: weatherData.timezone,
  };
}
function normalizeHourlyData(weatherData) {
    const hourly = weatherData.hourly;

    return hourly.time.map((time, index) => {
        const weatherCode = hourly.weather_code[index];

        return {
            time: time,
            temperature: hourly.temperature_2m[index],
            weatherCode: weatherCode,
            condition: getWeatherCondition(weatherCode),
            icon: getWeatherIcon(weatherCode),
            precipitationProbability:
                hourly.precipitation_probability[index]
        };
    });
}
function normalizeDailyData(weatherData) {
    const daily = weatherData.daily;

    return daily.time.map((date, index) => {
        const weatherCode = daily.weather_code[index];

        return {
            date: date,
            high: daily.temperature_2m_max[index],
            low: daily.temperature_2m_min[index],
            weatherCode: weatherCode,
            condition: getWeatherCondition(weatherCode),
            icon: getWeatherIcon(weatherCode),
            precipitationProbability:
                daily.precipitation_probability_max[index]
        };
    });
}