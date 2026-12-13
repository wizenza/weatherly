
function AirQuality({ airQuality }) {
  if (!airQuality?.current) {
    return (
      <section className="air-quality-section">
        <h2>Air Quality Monitor</h2>
        <p>Air quality information is currently unavailable.</p>
      </section>
    );
  }

  const { us_aqi, pm2_5, pm10 } = airQuality.current;

  function getAirQualityInfo(aqi) {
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
        description: "Air quality is acceptable, but sensitive individuals should take care.",
        color: "moderate",
      };
    }

    if (aqi <= 150) {
      return {
        label: "Unhealthy for Sensitive Groups",
        description: "Sensitive individuals may experience health effects.",
        color: "sensitive",
      };
    }

    if (aqi <= 200) {
      return {
        label: "Unhealthy",
        description: "Everyone may begin to experience health effects.",
        color: "unhealthy",
      };
    }

    if (aqi <= 300) {
      return {
        label: "Very Unhealthy",
        description: "Health alert: everyone may experience more serious effects.",
        color: "very-unhealthy",
      };
    }

    return {
      label: "Hazardous",
      description: "Health warning: everyone may experience serious health effects.",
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

  return (
    <section className="air-quality-section">

      <div className="air-quality-header">
        <div>
          <h2>Air Quality Monitor</h2>
          <p>Current air pollution conditions</p>
        </div>

        <span className="air-quality-icon">🌿</span>
      </div>

      <div className={`aqi-display ${aqiInfo?.color || "unavailable"}`}>

        <div>
          <p>Air Quality Index</p>
          <h3>{hasAQI ? Math.round(us_aqi) : "--"}</h3>
        </div>

        <div className="aqi-status">
          <span>{aqiInfo?.label ?? "Unavailable"}</span>

          <p>
            {aqiInfo?.description ?? "AQI data is unavailable."}
          </p>
        </div>

      </div>

      <div className="aqi-progress-container">

        <div className="aqi-progress-labels">
          <span>Good</span>
          <span>Moderate</span>
          <span>Unhealthy</span>
          <span>Hazardous</span>
        </div>

        <div className="aqi-progress-track">
          <div
            className={`aqi-progress-fill ${aqiInfo?.color || "unavailable"}`}
            style={{ width: `${progress}%` }}
          />
        </div>

        <p>
          {hasAQI
            ? `Current AQI: ${Math.round(us_aqi)}`
            : "Air quality index unavailable"}
        </p>

      </div>

      <div className="pollution-levels">

        <div className="pollution-card">
          <p>PM2.5</p>

          <h3>
            {Number.isFinite(pm2_5) && pm2_5 >= 0
  ? pm2_5.toFixed(1)
  : "--"}
          </h3>

          <small>µg/m³</small>
        </div>

        <div className="pollution-card">
          <p>PM10</p>

          <h3>
            {Number.isFinite(pm10) && pm10 >= 0
  ? pm10.toFixed(1)
  : "--"}
          </h3>

          <small>µg/m³</small>
        </div>

      </div>

    </section>
  );
}

export default AirQuality;
