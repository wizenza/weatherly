
import "./SunTimes.css";

function SunTimes({ weather, loading = false }) {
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

  if (loading) {
    return (
      <section
        className="forecast-section"
        aria-labelledby="sun-times-title"
        aria-busy="true"
      >
        <h2 id="sun-times-title">Sunrise & Sunset</h2>

        <div
          className="sun-times-container"
          aria-hidden="true"
        >
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              className="sun-time-card sun-time-skeleton"
              key={index}
            >
              <div className="skeleton-placeholder sun-skeleton-icon" />
              <div className="sun-skeleton-content">
                <div className="skeleton-placeholder sun-skeleton-label" />
                <div className="skeleton-placeholder sun-skeleton-value" />
              </div>
            </div>
          ))}
        </div>

        <p className="visually-hidden" role="status">
          Loading sunrise, sunset, and UV information.
        </p>
      </section>
    );
  }

  if (!weather?.daily) {
    return (
      <section
        className="forecast-section"
        aria-labelledby="sun-times-title"
      >
        <h2 id="sun-times-title">Sunrise & Sunset</h2>

        <div className="empty-forecast" role="status">
          <span aria-hidden="true">🌅</span>
          <h3>Sun information unavailable</h3>
          <p>Sunrise and sunset data could not be loaded.</p>
        </div>
      </section>
    );
  }

  const sunrise = weather.daily.sunrise?.[0];
  const sunset = weather.daily.sunset?.[0];
  const uvIndex = weather.daily.uv_index_max?.[0];

  return (
    <section
      className="forecast-section"
      aria-labelledby="sun-times-title"
    >
      <h2 id="sun-times-title">Sunrise & Sunset</h2>

      <div className="sun-times-container">
        <article
          className="sun-time-card"
          aria-label={`Sunrise at ${formatTime(sunrise)}`}
        >
          <span aria-hidden="true">🌅</span>

          <div>
            <p>Sunrise</p>
            <h3>{formatTime(sunrise)}</h3>
          </div>
        </article>

        <article
          className="sun-time-card"
          aria-label={`Sunset at ${formatTime(sunset)}`}
        >
          <span aria-hidden="true">🌇</span>

          <div>
            <p>Sunset</p>
            <h3>{formatTime(sunset)}</h3>
          </div>
        </article>

        <article
          className="sun-time-card"
          aria-label={`Maximum UV Index: ${Number.isFinite(uvIndex) ? uvIndex : "unavailable"}`}
        >
          <span aria-hidden="true">☀️</span>

          <div>
            <p>Maximum UV Index</p>
            <h3>
              {Number.isFinite(uvIndex) ? uvIndex : "--"}
            </h3>
          </div>
        </article>
      </div>
    </section>
  );
}

export default SunTimes;
