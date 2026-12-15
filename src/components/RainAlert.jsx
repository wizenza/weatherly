
import "./RainAlert.css";

function RainAlert({ weather, loading = false }) {
  if (loading) {
    return (
      <section
        className="rain-alert rain-alert-skeleton"
        aria-busy="true"
        aria-label="Rain forecast"
      >
        <div
          className="skeleton-placeholder rain-skeleton-icon"
          aria-hidden="true"
        />

        <div
          className="rain-skeleton-content"
          aria-hidden="true"
        >
          <div className="skeleton-placeholder rain-skeleton-title" />
          <div className="skeleton-placeholder rain-skeleton-message" />
        </div>

        <p className="visually-hidden" role="status">
          Loading rain forecast.
        </p>
      </section>
    );
  }

  if (!weather?.current || !weather?.hourly) {
    return (
      <section
        className="rain-alert"
        role="status"
        aria-labelledby="rain-alert-title"
      >
        <span className="rain-alert-icon" aria-hidden="true">
          🌧️
        </span>

        <div>
          <h3 id="rain-alert-title">
            Rain Forecast Unavailable
          </h3>

          <p>
            We couldn't retrieve the upcoming rain forecast.
            Please try again later.
          </p>
        </div>
      </section>
    );
  }

  const hourly = weather.hourly;

  if (
    !Array.isArray(hourly.time) ||
    !Array.isArray(hourly.precipitation_probability) ||
    !weather.current.time
  ) {
    return (
      <section
        className="rain-alert"
        role="status"
        aria-labelledby="rain-alert-title"
      >
        <span className="rain-alert-icon" aria-hidden="true">
          🌧️
        </span>

        <div>
          <h3 id="rain-alert-title">
            Rain Forecast Unavailable
          </h3>

          <p>We couldn't retrieve the upcoming rain forecast.</p>
        </div>
      </section>
    );
  }

  const currentTime = new Date(weather.current.time).getTime();

  if (!Number.isFinite(currentTime)) {
    return (
      <section
        className="rain-alert"
        role="status"
        aria-labelledby="rain-alert-title"
      >
        <span className="rain-alert-icon" aria-hidden="true">
          🌧️
        </span>

        <div>
          <h3 id="rain-alert-title">
            Rain Forecast Unavailable
          </h3>

          <p>The current weather time is invalid.</p>
        </div>
      </section>
    );
  }

  const upcomingRain = hourly.time
    .map((time, index) => ({
      time,
      probability: hourly.precipitation_probability[index],
    }))
    .filter((hour) => {
      const timestamp = new Date(hour.time).getTime();

      return (
        Number.isFinite(timestamp) &&
        timestamp >= currentTime &&
        Number.isFinite(hour.probability)
      );
    })
    .find((hour) => hour.probability >= 50);

  function formatTime(time) {
    const date = new Date(time);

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
    <section
      className="rain-alert"
      role="status"
      aria-live="polite"
      aria-atomic="true"
      aria-labelledby="rain-alert-title"
    >
      {upcomingRain ? (
        <>
          <span className="rain-alert-icon" aria-hidden="true">
            🌧️
          </span>

          <div>
            <h3 id="rain-alert-title">Rain Alert</h3>

            <p>
              {upcomingRain.probability}% chance of rain at{" "}
              {formatTime(upcomingRain.time)}.
            </p>
          </div>
        </>
      ) : (
        <>
          <span className="rain-alert-icon" aria-hidden="true">
            ☀️
          </span>

          <div>
            <h3 id="rain-alert-title">
              No High Rain Probability
            </h3>

            <p>
              No available upcoming hourly forecast has a rain
              probability of 50% or higher.
            </p>
          </div>
        </>
      )}
    </section>
  );
}

export default RainAlert;
