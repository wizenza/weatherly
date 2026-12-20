
import { useState } from "react";
import {
  getCoordinates,
  getWeather,
} from "../services/weatherService";
import { getWeatherInfo } from "../utils/weatherUtils";
import "./CityComparison.css";

function CityComparison({ unit = "C" }) {
  const [cityOne, setCityOne] = useState("");
  const [cityTwo, setCityTwo] = useState("");
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function formatTemperature(value) {
    if (!Number.isFinite(value)) return "--";

    const converted =
      unit === "F" ? (value * 9) / 5 + 32 : value;

    return `${Math.round(converted)}°${unit}`;
  }

  async function handleCompare(event) {
    event.preventDefault();

    if (!cityOne.trim() || !cityTwo.trim()) {
      setError("Please enter both city names.");
      return;
    }

    if (cityOne.trim().toLowerCase() === cityTwo.trim().toLowerCase()) {
      setError("Please enter two different cities.");
      return;
    }

    if (!navigator.onLine) {
      setError("You need an internet connection to compare cities.");
      return;
    }

    setLoading(true);
    setError("");
    setComparison(null);

    try {
      const [locationOne, locationTwo] = await Promise.all([
        getCoordinates(cityOne.trim()),
        getCoordinates(cityTwo.trim()),
      ]);

      const [weatherOne, weatherTwo] = await Promise.all([
        getWeather(locationOne.latitude, locationOne.longitude),
        getWeather(locationTwo.latitude, locationTwo.longitude),
      ]);

      if (!weatherOne?.current || !weatherTwo?.current) {
        throw new Error("Incomplete weather information received.");
      }

      const getCityName = (location) =>
        [
          location.name,
          location.admin1,
          location.country,
        ]
          .filter(Boolean)
          .filter(
            (value, index, array) =>
              array.indexOf(value) === index
          )
          .join(", ");

      setComparison([
        {
          name: getCityName(locationOne),
          weather: weatherOne,
        },
        {
          name: getCityName(locationTwo),
          weather: weatherTwo,
        },
      ]);
    } catch (err) {
      console.error("City comparison error:", err);

      setError(
        err.message ||
          "Unable to compare these cities. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function getMetrics(weather) {
    const current = weather.current;
    const daily = weather.daily;

    return [
      {
        label: "Temperature",
        value: formatTemperature(current.temperature_2m),
      },
      {
        label: "Feels Like",
        value: formatTemperature(current.apparent_temperature),
      },
      {
        label: "Humidity",
        value: `${current.relative_humidity_2m ?? "--"}%`,
      },
      {
        label: "Wind Speed",
        value: `${current.wind_speed_10m ?? "--"} km/h`,
      },
      {
        label: "UV Index",
        value: daily.uv_index_max?.[0] ?? "--",
      },
      {
        label: "Rain Probability",
        value: `${daily.precipitation_probability_max?.[0] ?? "--"}%`,
      },
    ];
  }

  return (
    <section
      className="city-comparison-section"
      aria-labelledby="city-comparison-heading"
    >
      <div className="city-comparison-header">
        <h2 id="city-comparison-heading">City Comparison</h2>
        <p>Compare weather conditions between two cities.</p>
      </div>

      <form
        className="city-comparison-form"
        onSubmit={handleCompare}
      >
        <div className="comparison-input-group">
          <label htmlFor="comparison-city-one">First City</label>
          <input
            id="comparison-city-one"
            type="text"
            placeholder="e.g. Lagos"
            value={cityOne}
            onChange={(event) => setCityOne(event.target.value)}
            disabled={loading}
          />
        </div>

        <div className="comparison-input-group">
          <label htmlFor="comparison-city-two">Second City</label>
          <input
            id="comparison-city-two"
            type="text"
            placeholder="e.g. London"
            value={cityTwo}
            onChange={(event) => setCityTwo(event.target.value)}
            disabled={loading}
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? "Comparing..." : "Compare Cities"}
        </button>
      </form>

      {error && (
        <p className="comparison-error" role="alert">
          {error}
        </p>
      )}

      {comparison && (
        <div className="comparison-results">
          <div className="comparison-city-cards">
            {comparison.map((city) => {
              const info = getWeatherInfo(
                city.weather.current.weather_code
              );

              return (
                <article
                  className="comparison-city-card"
                  key={city.name}
                >
                  <h3>{city.name}</h3>

                  <div className="comparison-weather">
                    <span aria-hidden="true">
                      {info?.icon || "🌤️"}
                    </span>

                    <strong>
                      {formatTemperature(
                        city.weather.current.temperature_2m
                      )}
                    </strong>
                  </div>

                  <p>{info?.description || "Weather unavailable"}</p>
                </article>
              );
            })}
          </div>

          <div className="comparison-metrics">
            <h3>Weather Details</h3>

            <div className="comparison-table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Weather Metric</th>
                    <th scope="col">{comparison[0].name}</th>
                    <th scope="col">{comparison[1].name}</th>
                  </tr>
                </thead>

                <tbody>
                  {getMetrics(comparison[0].weather).map(
                    (metric, index) => (
                      <tr key={metric.label}>
                        <th scope="row">{metric.label}</th>
                        <td>{metric.value}</td>
                        <td>
                          {getMetrics(comparison[1].weather)[index].value}
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default CityComparison;
