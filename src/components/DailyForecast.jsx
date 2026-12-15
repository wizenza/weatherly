
import { getWeatherInfo } from "../utils/weatherUtils";
import "./DailyForecast.css";

function DailyForecast({
  weather,
  formatTemperature,
  loading = false,
}) {
  // LOADING SKELETON
  if (loading) {
    return (
      <section
        className="forecast-section"
        aria-labelledby="daily-forecast-title"
        aria-busy="true"
      >
        <h2 id="daily-forecast-title">7-Day Forecast</h2>

        <div
          className="daily-container"
          aria-hidden="true"
        >
          {Array.from({ length: 7 }).map((_, index) => (
            <div
              className="daily-card daily-skeleton"
              key={index}
            >
              <div className="skeleton-placeholder daily-skeleton-day" />
              <div className="skeleton-placeholder daily-skeleton-icon" />
              <div className="skeleton-placeholder daily-skeleton-condition" />
              <div className="skeleton-placeholder daily-skeleton-temperature" />
            </div>
          ))}
        </div>

        <p className="visually-hidden" role="status">
          Loading seven-day forecast.
        </p>
      </section>
    );
  }

  // EMPTY STATE
  if (!weather?.daily) {
    return (
      <section
        className="forecast-section"
        aria-labelledby="daily-forecast-title"
      >
        <h2 id="daily-forecast-title">7-Day Forecast</h2>

        <div className="empty-forecast" role="status">
          <span aria-hidden="true">🌤️</span>
          <h3>Forecast unavailable</h3>
          <p>Daily forecast data could not be loaded.</p>
        </div>
      </section>
    );
  }

  const daily = weather.daily;

  if (!Array.isArray(daily.time) || daily.time.length === 0) {
    return (
      <section
        className="forecast-section"
        aria-labelledby="daily-forecast-title"
      >
        <h2 id="daily-forecast-title">7-Day Forecast</h2>

        <div className="empty-forecast" role="status">
          <span aria-hidden="true">🌤️</span>
          <h3>No forecast available</h3>
          <p>Daily forecast is currently unavailable.</p>
        </div>
      </section>
    );
  }

  const forecastDays = daily.time
    .map((date, index) => ({
      date,
      code: daily.weather_code?.[index],
      max: daily.temperature_2m_max?.[index],
      min: daily.temperature_2m_min?.[index],
    }))
    .filter(
      (day) =>
        day.date &&
        Number.isFinite(day.max) &&
        Number.isFinite(day.min)
    );

  if (forecastDays.length === 0) {
    return (
      <section
        className="forecast-section"
        aria-labelledby="daily-forecast-title"
      >
        <h2 id="daily-forecast-title">7-Day Forecast</h2>

        <div className="empty-forecast" role="status">
          <span aria-hidden="true">🌤️</span>
          <h3>No forecast available</h3>
          <p>Daily forecast is currently unavailable.</p>
        </div>
      </section>
    );
  }

  return (
    <section
      className="forecast-section"
      aria-labelledby="daily-forecast-title"
    >
      <h2 id="daily-forecast-title">7-Day Forecast</h2>

      <div
        className="daily-container"
        aria-label="Daily weather forecasts for the next seven days"
      >
        {forecastDays.map((dayData) => {
          const weatherInfo = getWeatherInfo(
            Number.isFinite(dayData.code) ? dayData.code : 0
          );

          const day = new Date(
            `${dayData.date}T12:00:00`
          ).toLocaleDateString("en-US", {
            weekday: "long",
          });

          return (
            <article
              className="daily-card"
              key={dayData.date}
              aria-label={`${day} weather forecast`}
            >
              <p className="daily-day">{day}</p>

              <span
                className="daily-icon"
                role="img"
                aria-label={weatherInfo.description || "Weather condition"}
              >
                {weatherInfo.icon}
              </span>

              <p className="daily-condition">
                {weatherInfo.description}
              </p>

              <div className="daily-temperatures">
                <strong aria-label={`Maximum temperature ${formatTemperature(dayData.max)}`}>
                  {formatTemperature(dayData.max)}
                </strong>

                <span aria-label={`Minimum temperature ${formatTemperature(dayData.min)}`}>
                  {formatTemperature(dayData.min)}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default DailyForecast;
