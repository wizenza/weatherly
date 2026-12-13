
import "./RainAlert.css";

function RainAlert({ weather }) {
  if (!weather?.current || !weather?.hourly) {
    return null;
  }

  const hourly = weather.hourly;

  if (
    !Array.isArray(hourly.time) ||
    !Array.isArray(hourly.precipitation_probability) ||
    !weather.current.time
  ) {
    return (
      <section className="rain-alert">
        <span className="rain-alert-icon">🌧️</span>
        <div>
          <h3>Rain Forecast Unavailable</h3>
          <p>We couldn't retrieve the upcoming rain forecast.</p>
        </div>
      </section>
    );
  }

  const currentTime = new Date(weather.current.time).getTime();

  if (!Number.isFinite(currentTime)) {
    return null;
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
    <section className="rain-alert">
      {upcomingRain ? (
        <>
          <span className="rain-alert-icon">🌧️</span>

          <div>
            <h3>Rain Alert</h3>

            <p>
              {upcomingRain.probability}% chance of rain at{" "}
              {formatTime(upcomingRain.time)}.
            </p>
          </div>
        </>
      ) : (
        <>
          <span className="rain-alert-icon">☀️</span>

          <div>
            <h3>No High Rain Probability</h3>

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
