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
    locationElement.textContent =
    `${locality}, ${state}, ${country}`;
  } catch (error) {
    console.error("Reverse geocoding error:", error);

    locationElement.textContent =
      "We got your coordinates, but couldn't identify your location.";
  }
}

function handleLocationError(error) {
  console.error("Location error:", error);

  locationElement.textContent = "Unable to get your location.";
}

getUserLocation();
