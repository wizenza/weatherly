
import "./SunTimes.css";

function SunTimes({ weather }) {
  if (!weather?.daily) return null;

  const sunrise = weather.daily.sunrise?.[0];
  const sunset = weather.daily.sunset?.[0];
  const uvIndex = weather.daily.uv_index_max?.[0];

  function formatTime(dateTime) {
    if (!dateTime) return "--";

    const date = new Date(dateTime);

    if (Number.isNaN(date.getTime())) {
      return "--";
    }

    return date.toLocaleTimeString("en-NG", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  }

  return (
    <section className="forecast-section">
      <h2>Sunrise & Sunset</h2>

      <div className="sun-times-container">
        <div className="sun-time-card">
          <span>🌅</span>
          <div>
            <p>Sunrise</p>
            <h3>{formatTime(sunrise)}</h3>
          </div>
        </div>

        <div className="sun-time-card">
          <span>🌇</span>
          <div>
            <p>Sunset</p>
            <h3>{formatTime(sunset)}</h3>
          </div>
        </div>

        <div className="sun-time-card">
          <span>☀️</span>
          <div>
            <p>Maximum UV Index</p>
            <h3>
              {Number.isFinite(uvIndex) ? uvIndex : "--"}
            </h3>
          </div>
        </div>
      </div>
    </section>
  );
}

export default SunTimes;
