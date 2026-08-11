
console.log("Weather App loaded");

const locationElement = document.getElementById("location");

function getUserLocation() {
    if (!navigator.geolocation) {
        locationElement.textContent =
            "Geolocation is not supported by this browser.";
        return;
    }

    navigator.geolocation.getCurrentPosition(
        handleLocationSuccess,
        handleLocationError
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

        console.log(
            "Reverse geocoding response:",
            locationData
        );

        console.log(
            "Address object:",
            locationData.address
        );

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

        locationElement.textContent =
            `${locality}, ${state}, ${country}`;

        // Weather data
        const weatherData = await getWeather(
            latitude,
            longitude
        );

        console.log(
            "Weather response:",
            weatherData
        );

        // Normalize weather data
        const weather = normalizeWeatherData(
            weatherData
        );

        console.log(
            "Normalized weather:",
            weather
        );

    } catch (error) {
        console.error(
            "Application error:",
            error
        );

        locationElement.textContent =
            "Something went wrong while loading your location and weather.";
    }
}

function handleLocationError(error) {
    console.error(
        "Location error:",
        error
    );

    locationElement.textContent =
        "Unable to get your location.";
}

getUserLocation();
