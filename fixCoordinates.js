require("dotenv").config();

const mongoose = require("mongoose");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const Listing = require("./models/listing.js");

const geocodingClient = mbxGeocoding({
    accessToken: process.env.MAP_TOKEN
});

async function fixCoordinates() {
    await mongoose.connect(
        "mongodb://127.0.0.1:27017/residia"
    );

    const listings = await Listing.find({});

    for (const listing of listings) {
        const coords = listing.geometry?.coordinates;

        if (
            Array.isArray(coords) &&
            coords.length === 2 &&
            coords.every(Number.isFinite) &&
            Math.abs(coords[0]) <= 180 &&
            Math.abs(coords[1]) <= 90
        ) {
            continue;
        }

        try {
            const response = await geocodingClient.forwardGeocode({
                query: `${listing.location}, ${listing.country}`,
                limit: 1
            }).send();

            const feature = response.body.features[0];

            if (!feature) {
                console.log("Location not found:", listing.title);
                continue;
            }

            await Listing.updateOne(
                { _id: listing._id },
                { $set: { geometry: feature.geometry } }
            );

            console.log("Fixed:", listing.title);
        } catch (err) {
            console.error("Failed:", listing.title, err.message);
        }
    }

    await mongoose.disconnect();
}

fixCoordinates().catch(console.error);