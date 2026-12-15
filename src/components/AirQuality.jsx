
function AirQuality({ airQuality, loading = false }) {
  // LOADING SKELETON
  if (loading) {
    return (
      <section
        className="air-quality-section"
        aria-labelledby="air-quality-title"
        aria-busy="true"
      >
        <div className="air-quality-header">
          <div>
            <h2 id="air-quality-title">Air Quality Monitor</h2>
            <p>Checking current air pollution conditions...</p>
          </div>

          <span className="air-quality-icon" aria-hidden="true">
            🌿
          </span>
        </div>

        <div
          className="aqi-display unavailable"
          aria-hidden="true"
        >
          <div>
            <p>Air Quality Index</p>
            <h3 className="skeleton-placeholder">---</h3>
          </div>

          <div className="aqi-status">
            <span className="skeleton-placeholder">
              Loading...
            </span>
            <p>Please wait while we retrieve air quality data.</p>
          </div>
        </div>

        <div
          className="aqi-progress-container"
          aria-hidden="true"
        >
          <div className="aqi-progress-track">
            <div className="aqi-progress-fill unavailable" />
          </div>
        </div>

        <div
          className="pollution-levels"
          aria-hidden="true"
        >
          <div className="pollution-card">
            <p>PM2.5</p>
            <h3 className="skeleton-placeholder">---</h3>
            <small>µg/m³</small>
          </div>

          <div className="pollution-card">
            <p>PM10</p>
            <h3 className="skeleton-placeholder">---</h3>
            <small>µg/m³</small>
          </div>
        </div>

        <p className="visually-hidden" role="status">
          Loading air quality information.
        </p>
      </section>
    );
  }

  // EMPTY STATE
  if (!airQuality?.current) {
    return (
      <section
        className="air-quality-section"
        aria-labelledby="air-quality-title"
      >
        <div className="air-quality-header">
          <div>
            <h2 id="air-quality-title">Air Quality Monitor</h2>
            <p>Current air pollution conditions</p>
          </div>

          <span className="air-quality-icon" aria-hidden="true">
            🌿
          </span>
        </div>

        <div className="empty-air-quality" role="status">
          <span aria-hidden="true">🌫️</span>
          <h3>Air quality unavailable</h3>
          <p>
            We couldn't retrieve air quality information
            for this location. Please try again later.
          </p>
        </div>
      </section>
    );
  }

  const { us_aqi, pm2_5, pm10 } = airQuality.current;

  function getAirQualityInfo(aqi) {
    if (!Number.isFinite(aqi) || aqi < 0) {
      return null;
    }

    if (aqi <= 50) {
      return {
        label: "Good",
        description: "Air quality is satisfactory.",
        color: "good",
      };
    }

    if (aqi <= 100) {
      return {
        label: "Moderate",
        description:
          "Air quality is acceptable, but sensitive individuals should take care.",
        color: "moderate",
      };
    }

    if (aqi <= 150) {
      return {
        label: "Unhealthy for Sensitive Groups",
        description:
          "Sensitive individuals may experience health effects.",
        color: "sensitive",
      };
    }

    if (aqi <= 200) {
      return {
        label: "Unhealthy",
        description:
          "Everyone may begin to experience health effects.",
        color: "unhealthy",
      };
    }

    if (aqi <= 300) {
      return {
        label: "Very Unhealthy",
        description:
          "Health alert: everyone may experience more serious effects.",
        color: "very-unhealthy",
      };
    }

    return {
      label: "Hazardous",
      description:
        "Health warning: everyone may experience serious health effects.",
      color: "hazardous",
    };
  }

  const hasAQI = Number.isFinite(us_aqi) && us_aqi >= 0;

  const aqiInfo = hasAQI
    ? getAirQualityInfo(us_aqi)
    : null;

  const progress = hasAQI
    ? Math.min((us_aqi / 300) * 100, 100)
    : 0;

  const hasPM25 = Number.isFinite(pm2_5) && pm2_5 >= 0;
  const hasPM10 = Number.isFinite(pm10) && pm10 >= 0;

  return (
    <section
      className="air-quality-section"
      aria-labelledby="air-quality-title"
    >
      <div className="air-quality-header">
        <div>
          <h2 id="air-quality-title">Air Quality Monitor</h2>
          <p>Current air pollution conditions</p>
        </div>

        <span className="air-quality-icon" aria-hidden="true">
          🌿
        </span>
      </div>

      <div
        className={`aqi-display ${aqiInfo?.color || "unavailable"}`}
      >
        <div>
          <p>Air Quality Index</p>

          <h3>
            {hasAQI ? Math.round(us_aqi) : "--"}
          </h3>
        </div>

        <div className="aqi-status">
          <span>{aqiInfo?.label ?? "Unavailable"}</span>

          <p>
            {aqiInfo?.description ?? "AQI data is unavailable."}
          </p>
        </div>
      </div>

      <div
        className="aqi-progress-container"
        aria-label="Air quality index scale"
      >
        <div className="aqi-progress-labels" aria-hidden="true">
          <span>Good</span>
          <span>Moderate</span>
          <span>Unhealthy</span>
          <span>Hazardous</span>
        </div>

        <div
          className="aqi-progress-track"
          role="progressbar"
          aria-label="Air Quality Index"
          aria-valuemin={0}
          aria-valuemax={300}
          aria-valuenow={hasAQI ? Math.min(Math.round(us_aqi), 300) : 0}
          aria-valuetext={
            hasAQI
              ? `AQI ${Math.round(us_aqi)}, ${aqiInfo.label}`
              : "AQI unavailable"
          }
        >
          <div
            className={`aqi-progress-fill ${aqiInfo?.color || "unavailable"}`}
            style={{ width: `${progress}%` }}
          />
        </div>

        <p aria-live="polite">
          {hasAQI
            ? `Current AQI: ${Math.round(us_aqi)}`
            : "Air quality index unavailable"}
        </p>
      </div>

      <div className="pollution-levels">
        <article
          className="pollution-card"
          aria-label={`PM2.5: ${hasPM25 ? `${pm2_5.toFixed(1)} micrograms per cubic meter` : "unavailable"}`}
        >
          <p>PM2.5</p>

          <h3>
            {hasPM25 ? pm2_5.toFixed(1) : "--"}
          </h3>

          <small>µg/m³</small>
        </article>

        <article
          className="pollution-card"
          aria-label={`PM10: ${hasPM10 ? `${pm10.toFixed(1)} micrograms per cubic meter` : "unavailable"}`}
        >
          <p>PM10</p>

          <h3>
            {hasPM10 ? pm10.toFixed(1) : "--"}
          </h3>

          <small>µg/m³</small>
        </article>
      </div>
    </section>
  );
}

export default AirQuality;
