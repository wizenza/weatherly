
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";

import { useEffect } from "react";
import L from "leaflet";

// Fix default Leaflet marker icons in Vite
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

function MapUpdater({ latitude, longitude }) {
  const map = useMap();

  useEffect(() => {
    if (
      Number.isFinite(latitude) &&
      Number.isFinite(longitude)
    ) {
      map.setView([latitude, longitude], 10);
    }
  }, [latitude, longitude, map]);

  return null;
}

function WeatherMap({
  latitude,
  longitude,
  city,
  loading = false,
}) {
  const validCoordinates =
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180;

  // LOADING STATE
  if (loading) {
    return (
      <section
        className="weather-map-section"
        aria-labelledby="weather-map-title"
        aria-busy="true"
      >
        <div className="weather-map-header">
          <div>
            <h2 id="weather-map-title">Weather Map</h2>
            <p>Preparing your weather map...</p>
          </div>

          <span aria-hidden="true">📍</span>
        </div>

        <div
          className="weather-map-loading"
          role="status"
          aria-live="polite"
        >
          <div className="map-loading-icon" aria-hidden="true">
            🌍
          </div>

          <h3>Loading Map</h3>

          <p>Please wait while we update your location.</p>

          <div className="map-loading-bar" aria-hidden="true" />
        </div>
      </section>
    );
  }

  // EMPTY STATE
  if (!validCoordinates) {
    return (
      <section
        className="weather-map-section"
        aria-labelledby="weather-map-title"
      >
        <div className="weather-map-header">
          <div>
            <h2 id="weather-map-title">Weather Map</h2>
            <p>Explore your current location on the map</p>
          </div>

          <span aria-hidden="true">📍</span>
        </div>

        <div className="weather-map-empty" role="status">
          <span aria-hidden="true">🗺️</span>

          <h3>Map location unavailable</h3>

          <p>
            We couldn't find valid coordinates for this location.
            Please search for a valid city.
          </p>
        </div>
      </section>
    );
  }

  // MAP DISPLAY
  return (
    <section
      className="weather-map-section"
      aria-labelledby="weather-map-title"
    >
      <div className="weather-map-header">
        <div>
          <h2 id="weather-map-title">Weather Map</h2>

          <p>
            Explore the weather location for{" "}
            {city || "your selected location"}.
          </p>
        </div>

        <span aria-hidden="true">📍</span>
      </div>

      <div
        className="weather-map-container"
        role="region"
        aria-label={`Interactive weather map showing ${city || "your selected location"}`}
      >
        <MapContainer
          center={[latitude, longitude]}
          zoom={10}
          scrollWheelZoom={true}
          className="weather-map"
        >
          <MapUpdater
            latitude={latitude}
            longitude={longitude}
          />

          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <Marker position={[latitude, longitude]}>
            <Popup>
              Current weather location:{" "}
              {city || "Selected Location"}
            </Popup>
          </Marker>
        </MapContainer>
      </div>
    </section>
  );
}

export default WeatherMap;
