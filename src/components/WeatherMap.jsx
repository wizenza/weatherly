
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";

import { useEffect, useState } from "react";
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
  const [radarFrames, setRadarFrames] = useState([]);
  const [radarHost, setRadarHost] = useState("");
  const [radarEnabled, setRadarEnabled] = useState(false);
  const [radarLoading, setRadarLoading] = useState(true);
  const [radarError, setRadarError] = useState("");

  const [selectedFrameIndex, setSelectedFrameIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Load radar data
  useEffect(() => {
    let cancelled = false;

    async function loadRadarData() {
      try {
        setRadarLoading(true);
        setRadarError("");

        const response = await fetch(
          "https://api.rainviewer.com/public/weather-maps.json"
        );

        if (!response.ok) {
          throw new Error("Unable to load radar data.");
        }

        const data = await response.json();

        if (
          !data.host ||
          !Array.isArray(data.radar?.past) ||
          data.radar.past.length === 0
        ) {
          throw new Error("No radar frames are currently available.");
        }

        if (!cancelled) {
          setRadarHost(data.host);
          setRadarFrames(data.radar.past);
          setSelectedFrameIndex(data.radar.past.length - 1);
        }
      } catch (error) {
        if (!cancelled) {
          setRadarError(
            error.message || "Radar data is temporarily unavailable."
          );
        }
      } finally {
        if (!cancelled) {
          setRadarLoading(false);
        }
      }
    }

    loadRadarData();

    return () => {
      cancelled = true;
    };
  }, []);

  // Radar animation
  useEffect(() => {
    if (!isPlaying || !radarEnabled || radarFrames.length < 2) {
      return;
    }

    const interval = setInterval(() => {
      setSelectedFrameIndex((previous) =>
        previous >= radarFrames.length - 1 ? 0 : previous + 1
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [isPlaying, radarEnabled, radarFrames.length]);

  const validCoordinates =
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180;

  const selectedFrame = radarFrames[selectedFrameIndex];

  function toggleRadar() {
    setRadarEnabled((previous) => !previous);
    setIsPlaying(false);
  }

  function playRadar() {
    if (radarFrames.length > 1) {
      setIsPlaying((previous) => !previous);
    }
  }

  function showPreviousFrame() {
    setIsPlaying(false);

    setSelectedFrameIndex((previous) =>
      previous <= 0 ? radarFrames.length - 1 : previous - 1
    );
  }

  function showNextFrame() {
    setIsPlaying(false);

    setSelectedFrameIndex((previous) =>
      previous >= radarFrames.length - 1 ? 0 : previous + 1
    );
  }

  const formattedFrameTime = selectedFrame
    ? new Date(selectedFrame.time * 1000).toLocaleTimeString(
        [],
        {
          hour: "2-digit",
          minute: "2-digit",
        }
      )
    : "";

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

      <div className="radar-controls">
        <button
          type="button"
          className="radar-toggle-button"
          onClick={toggleRadar}
          disabled={radarLoading || !radarFrames.length}
          aria-pressed={radarEnabled}
        >
          {radarLoading
            ? "Loading Radar..."
            : radarEnabled
              ? "Hide Rain Radar"
              : "Show Rain Radar"}
        </button>

        {radarEnabled && (
          <span className="radar-status" role="status">
            Rain radar enabled
          </span>
        )}

        {radarError && (
          <p className="radar-error" role="status">
            {radarError}
          </p>
        )}
      </div>

      {radarEnabled && selectedFrame && (
        <div
          className="radar-player"
          aria-label="Radar animation controls"
        >
          <div className="radar-player-header">
            <h3>Rain Radar Timeline</h3>

            <span className="radar-frame-time">
              {formattedFrameTime}
            </span>
          </div>

          <div className="radar-player-buttons">
            <button
              type="button"
              onClick={showPreviousFrame}
              aria-label="Previous radar frame"
              title="Previous frame"
            >
              ⏮
            </button>

            <button
              type="button"
              onClick={playRadar}
              aria-label={isPlaying ? "Pause radar animation" : "Play radar animation"}
              title={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? "⏸" : "▶"}
            </button>

            <button
              type="button"
              onClick={showNextFrame}
              aria-label="Next radar frame"
              title="Next frame"
            >
              ⏭
            </button>
          </div>

          <input
            type="range"
            className="radar-timeline"
            min="0"
            max={radarFrames.length - 1}
            step="1"
            value={selectedFrameIndex}
            onChange={(event) => {
              setIsPlaying(false);
              setSelectedFrameIndex(Number(event.target.value));
            }}
            aria-label="Select radar timeline frame"
          />

          <div className="radar-timeline-labels">
            <span>
              {radarFrames.length > 0
                ? new Date(
                    radarFrames[0].time * 1000
                  ).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : ""}
            </span>

            <span>
              Frame {selectedFrameIndex + 1} of {radarFrames.length}
            </span>

            <span>{formattedFrameTime}</span>
          </div>
        </div>
      )}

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

          {radarEnabled && selectedFrame && (
            <TileLayer
              key={selectedFrame.path}
              url={`${radarHost}${selectedFrame.path}/256/{z}/{x}/{y}/2/1_1.png`}
              opacity={0.65}
              maxNativeZoom={7}
              attribution='Weather radar &copy; <a href="https://www.rainviewer.com/">RainViewer</a>'
            />
          )}

          <Marker position={[latitude, longitude]}>
            <Popup>
              Current weather location:{" "}
              {city || "Selected Location"}
            </Popup>
          </Marker>
        </MapContainer>
      </div>

      {radarEnabled && (
        <p className="radar-disclaimer">
          Historical radar imagery only. Radar coverage varies by
          location and does not provide a future rain forecast.
        </p>
      )}
    </section>
  );
}

export default WeatherMap;
