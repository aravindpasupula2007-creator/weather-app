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

function handleLocationSuccess(position) {
    const latitude = position.coords.latitude;
    const longitude = position.coords.longitude;

    console.log("Latitude:", latitude);
    console.log("Longitude:", longitude);

    locationElement.textContent =
        `Coordinates: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
}

function handleLocationError(error) {
    console.error("Location error:", error);

    locationElement.textContent =
        "Unable to get your location.";
}

getUserLocation();