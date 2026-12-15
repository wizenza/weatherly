
import { getWeatherInfo } from "../utils/weatherUtils";
import "./HourlyForecast.css";

function HourlyForecast({
  weather,
  formatTemperature,
  loading = false,
}) {
  // LOADING SKELETON
  if (loading) {
    return (
      <section
        className="forecast-section"
        aria-labelledby="hourly-forecast-title"
        aria-busy="true"
      >
        <h2 id="hourly-forecast-title">Hourly Forecast</h2>

        <div
          className="hourly-container"
          aria-hidden="true"
        >
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              className="hourly-card hourly-skeleton"
              key={index}
            >
              <div className="skeleton-placeholder skeleton-time" />
              <div className="skeleton-placeholder skeleton-icon" />
              <div className="skeleton-placeholder skeleton-temperature" />
              <div className="skeleton-placeholder skeleton-rain" />
            </div>
          ))}
        </div>

        <p className="visually-hidden" role="status">
          Loading hourly forecast.
        </p>
      </section>
    );
  }

  // EMPTY STATE
  if (!weather?.hourly || !weather?.current) {
    return (
      <section
        className="forecast-section"
        aria-labelledby="hourly-forecast-title"
      >
        <h2 id="hourly-forecast-title">Hourly Forecast</h2>

        <div className="empty-forecast" role="status">
          <span aria-hidden="true">🕒</span>
          <h3>Hourly forecast unavailable</h3>
          <p>Weather information is not currently available.</p>
        </div>
      </section>
    );
  }

  const hourly = weather.hourly;

  if (!Array.isArray(hourly.time) || hourly.time.length === 0) {
    return (
      <section
        className="forecast-section"
        aria-labelledby="hourly-forecast-title"
      >
        <h2 id="hourly-forecast-title">Hourly Forecast</h2>

        <div className="empty-forecast" role="status">
          <span aria-hidden="true">🕒</span>
          <h3>No hourly forecast available</h3>
          <p>Please try again later.</p>
        </div>
      </section>
    );
  }

  const currentHour = new Date(weather.current.time).getTime();

  const forecastHours = hourly.time
    .map((time, index) => ({
      time,
      temperature: hourly.temperature_2m?.[index],
      rain: hourly.precipitation_probability?.[index],
      code: hourly.weather_code?.[index],
    }))
    .filter((item) => {
      const timestamp = new Date(item.time).getTime();

      return (
        Number.isFinite(timestamp) &&
        timestamp >= currentHour &&
        Number.isFinite(item.temperature)
      );
    })
    .slice(0, 8);

  if (forecastHours.length === 0) {
    return (
      <section
        className="forecast-section"
        aria-labelledby="hourly-forecast-title"
      >
        <h2 id="hourly-forecast-title">Hourly Forecast</h2>

        <div className="empty-forecast" role="status">
          <span aria-hidden="true">🕒</span>
          <h3>Hourly forecast unavailable</h3>
          <p>
            There are no forecast hours available for this location.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      className="forecast-section"
      aria-labelledby="hourly-forecast-title"
    >
      <h2 id="hourly-forecast-title">Hourly Forecast</h2>

      <div
        className="hourly-container"
        aria-label="Next eight hours of weather forecasts"
      >
        {forecastHours.map((hour) => {
          const weatherInfo = getWeatherInfo(
            Number.isFinite(hour.code) ? hour.code : 0
          );

          const time = new Date(hour.time).toLocaleTimeString(
            "en-NG",
            {
              hour: "numeric",
              minute: "2-digit",
            }
          );

          return (
            <article
              className="hourly-card"
              key={hour.time}
              aria-label={`Forecast for ${time}`}
            >
              <p>{time}</p>

              <span
                className="hourly-icon"
                role="img"
                aria-label={weatherInfo.description || "Weather condition"}
              >
                {weatherInfo.icon}
              </span>

              <h3>{formatTemperature(hour.temperature)}</h3>

              <p className="rain-probability">
                <span aria-hidden="true">💧</span>{" "}
                <span className="visually-hidden">
                  Chance of rain:
                </span>
                {Number.isFinite(hour.rain)
                  ? `${hour.rain}%`
                  : "Unavailable"}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default HourlyForecast;
