
import { getWeatherInfo } from "../utils/weatherUtils";
import "./HourlyForecast.css";

function HourlyForecast({ weather, formatTemperature }) {
  if (!weather?.hourly || !weather?.current) {
    return null;
  }

  const hourly = weather.hourly;

  if (!Array.isArray(hourly.time) || hourly.time.length === 0) {
    return (
      <section className="forecast-section">
        <h2>Hourly Forecast</h2>
        <p>Hourly forecast is currently unavailable.</p>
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
      <section className="forecast-section">
        <h2>Hourly Forecast</h2>
        <p>Hourly forecast is currently unavailable.</p>
      </section>
    );
  }

  return (
    <section className="forecast-section">
      <h2>Hourly Forecast</h2>

      <div className="hourly-container">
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
            <div className="hourly-card" key={hour.time}>
              <p>{time}</p>

              <span className="hourly-icon">
                {weatherInfo.icon}
              </span>

              <h3>{formatTemperature(hour.temperature)}</h3>

              <p className="rain-probability">
                💧 {Number.isFinite(hour.rain)
                  ? `${hour.rain}%`
                  : "--"}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default HourlyForecast;
