
import { getWeatherInfo } from "../utils/weatherUtils";
import "./DailyForecast.css";

function DailyForecast({ weather, formatTemperature }) {
  if (!weather?.daily) return null;

  const daily = weather.daily;

  if (!Array.isArray(daily.time) || daily.time.length === 0) {
    return (
      <section className="forecast-section">
        <h2>7-Day Forecast</h2>
        <p>Daily forecast is currently unavailable.</p>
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
      <section className="forecast-section">
        <h2>7-Day Forecast</h2>
        <p>Daily forecast is currently unavailable.</p>
      </section>
    );
  }

  return (
    <section className="forecast-section">
      <h2>7-Day Forecast</h2>

      <div className="daily-container">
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
            <div className="daily-card" key={dayData.date}>
              <p className="daily-day">{day}</p>

              <span className="daily-icon">
                {weatherInfo.icon}
              </span>

              <p className="daily-condition">
                {weatherInfo.description}
              </p>

              <div className="daily-temperatures">
                <strong>
                  {formatTemperature(dayData.max)}
                </strong>

                <span>
                  {formatTemperature(dayData.min)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default DailyForecast;
