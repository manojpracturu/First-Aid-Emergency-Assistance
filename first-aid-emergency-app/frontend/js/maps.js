
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    databaseURL: "https://YOUR_PROJECT_ID.firebaseio.com",
    projectId: "YOUR_PROJECT_ID"
};

firebase.initializeApp(firebaseConfig);

const database = firebase.database();
const userId = `user_${Math.random().toString(36).slice(2, 8)}`;



const streetLayer = L.tileLayer(
    'https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
    { maxZoom: 20, subdomains: ['mt0', 'mt1', 'mt2', 'mt3'] }
);

const satelliteLayer = L.tileLayer(
    'https://{s}.google.com/vt/lyrs=s,h&x={x}&y={y}&z={z}',
    { maxZoom: 20, subdomains: ['mt0', 'mt1', 'mt2', 'mt3'] }
);

const trafficLayer = L.tileLayer(
    'https://{s}.google.com/vt/lyrs=m,traffic&x={x}&y={y}&z={z}',
    { maxZoom: 20, subdomains: ['mt0', 'mt1', 'mt2', 'mt3'] }
);

const map = L.map('map', {
    layers: [streetLayer],
    zoomControl: false
}).setView([20.5937, 78.9629], 5);

L.control.layers(
    {
        "Street": streetLayer,
        "Satellite": satelliteLayer,
        "Traffic": trafficLayer
    },
    null,
    { position: 'bottomright' }
).addTo(map);



let userLocation = null;
let userMarker = null;
let routeLayer = null;
let nearbyMarkers = [];



if ("geolocation" in navigator) {
    navigator.geolocation.watchPosition(
        position => {
            userLocation = [
                position.coords.latitude,
                position.coords.longitude
            ];

            // Update Firebase
            database.ref(`users/${userId}`).set({
                lat: userLocation[0],
                lng: userLocation[1],
                timestamp: Date.now()
            });

            // Marker handling
            if (!userMarker) {
                userMarker = L.marker(userLocation).addTo(map);
                map.flyTo(userLocation, 16);
            } else {
                userMarker.setLatLng(userLocation);
            }
        },
        () => alert("GPS access failed"),
        { enableHighAccuracy: true }
    );
} else {
    alert("Geolocation not supported");
}



async function getRouteToDest() {
    if (!userLocation) return;

    const query = document.getElementById("destination").value.trim();
    if (!query) return;

    try {
        const geoRes = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${query}`
        );
        const geoData = await geoRes.json();

        if (!geoData.length) return;

        const destination = [
            geoData[0].lat,
            geoData[0].lon
        ];

        drawRoute(userLocation, destination);

    } catch (error) {
        console.error("Geocoding error:", error);
    }
}

async function drawRoute(start, end) {
    if (routeLayer) map.removeLayer(routeLayer);

    const routeURL = `
        https://router.project-osrm.org/route/v1/driving/
        ${start[1]},${start[0]};
        ${end[1]},${end[0]}
        ?overview=full&geometries=geojson
    `;

    try {
        const res = await fetch(routeURL);
        const data = await res.json();

        const route = data.routes[0];

        routeLayer = L.geoJSON(route.geometry, {
            style: { color: "#4285f4", weight: 6 }
        }).addTo(map);

        map.fitBounds(routeLayer.getBounds(), { padding: [80, 80] });

        // ETA info
        document.getElementById("eta-info").style.display = "block";
        document.getElementById("time-val").innerText =
            `${Math.round(route.duration / 60)} mins`;
        document.getElementById("dist-val").innerText =
            `${(route.distance / 1000).toFixed(1)} km`;

    } catch (error) {
        console.error("Routing error:", error);
    }
}


async function triggerSOS() {
    if (!userLocation) {
        alert("Fetching your location...");
        return;
    }

    const query = `
        [out:json];
        node["amenity"="hospital"]
        (around:8000,${userLocation[0]},${userLocation[1]});
        out 1;
    `;

    try {
        const res = await fetch("https://overpass-api.de/api/interpreter", {
            method: "POST",
            body: query
        });
        const data = await res.json();

        if (!data.elements.length) {
            alert("No hospitals found nearby");
            return;
        }

        const hospital = data.elements[0];
        alert(`🚑 Ambulance dispatched from ${hospital.tags.name || "nearest hospital"}`);

        drawRoute(userLocation, [hospital.lat, hospital.lon]);

    } catch (error) {
        console.error("SOS error:", error);
    }
}



async function findNearby(type) {
    if (!userLocation) {
        alert("Fetching your location...");
        return;
    }

    nearbyMarkers.forEach(marker => map.removeLayer(marker));
    nearbyMarkers = [];

    const query = `
        [out:json];
        node["amenity"="${type}"]
        (around:6000,${userLocation[0]},${userLocation[1]});
        out;
    `;

    try {
        const res = await fetch("https://overpass-api.de/api/interpreter", {
            method: "POST",
            body: query
        });
        const data = await res.json();

        if (!data.elements.length) {
            alert("No nearby locations found");
            return;
        }

        data.elements.forEach(place => {
            const marker = L.marker([place.lat, place.lon]).addTo(map);

            marker.bindPopup(`
                <b>${place.tags.name || type.toUpperCase()}</b><br>
                <button onclick="routeTo(${place.lat}, ${place.lon})"
                    style="
                        margin-top:6px;
                        padding:6px 10px;
                        background:#4285f4;
                        color:white;
                        border:none;
                        border-radius:8px;
                        cursor:pointer;
                    ">
                    Get Route
                </button>
            `);

            nearbyMarkers.push(marker);
        });

        map.fitBounds(
            L.featureGroup(nearbyMarkers).getBounds(),
            { padding: [80, 80] }
        );

    } catch (error) {
        console.error("Nearby search error:", error);
    }
}

function routeTo(lat, lon) {
    drawRoute(userLocation, [lat, lon]);
}
