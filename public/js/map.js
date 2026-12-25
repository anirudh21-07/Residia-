mapboxgl.accessToken = mapToken;

const coordinates = listing.geometry?.coordinates;

if (
    Array.isArray(coordinates) &&
    coordinates.length === 2 &&
    coordinates.every(Number.isFinite) &&
    Math.abs(coordinates[0]) <= 180 &&
    Math.abs(coordinates[1]) <= 90
) {
    const map = new mapboxgl.Map({
        container: "map",
        style: "mapbox://styles/mapbox/streets-v12",
        center: coordinates,
        zoom: 9
    });

    new mapboxgl.Marker({ color: "red" })
        .setLngLat(coordinates)
        .setPopup(
            new mapboxgl.Popup({ offset: 25 })
                .setText(listing.title)
        )
        .addTo(map);
} else {
    document.getElementById("map").textContent =
        "Map unavailable. Please update this listing's location.";
    console.error("Invalid listing coordinates:", listing);
}