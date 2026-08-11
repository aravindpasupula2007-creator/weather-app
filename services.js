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