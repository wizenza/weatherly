
import { useEffect, useState } from "react";
import { getHistoricalWeather } from "../services/historicalWeather";
import "./HistoricalWeather.css";

function Sparkline({ values, color = "#2563eb" }) {
  const valid = values.filter(Number.isFinite);

  if (valid.length < 2) {
    return <p className="history-no-chart">Not enough data</p>;
  }

  const min = Math.min(...valid);
  const max = Math.max(...valid);
  const range = max - min || 1;

  const points = valid
    .map((value, index) => {
      const x = (index / (valid.length - 1)) * 300;
      const y = 85 - ((value - min) / range) * 70;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg
      className="history-sparkline"
      viewBox="0 0 300 100"
      preserveAspectRatio="none"
      role="img"
      aria-label="Historical weather trend chart"
    >
      <line
        x1="0"
        y1="90"
        x2="300"
        y2="90"
        stroke="#cbd5e1"
        strokeWidth="1"
      />

      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MetricCard({
  title,
  values,
  unit,
  color,
  description,
}) {
  const valid = values.filter(Number.isFinite);

  if (!valid.length) return null;

  const average =
    valid.reduce((total, value) => total + value, 0) /
    valid.length;

  const maximum = Math.max(...valid);
  const minimum = Math.min(...valid);

  return (
    <article className="history-card">
      <div className="history-card-heading">
        <h3>{title}</h3>
        <span>{description}</span>
      </div>

      <div className="history-average">
        {average.toFixed(1)}
        <small>{unit}</small>
      </div>

      <Sparkline values={values} color={color} />

      <div className="history-statistics">
        <div>
          <span>Highest</span>
          <strong>
            {maximum.toFixed(1)} {unit}
          </strong>
        </div>

        <div>
          <span>Lowest</span>
          <strong>
            {minimum.toFixed(1)} {unit}
          </strong>
        </div>
      </div>
    </article>
  );
}

export default function HistoricalWeather({
  latitude,
  longitude,
}) {
  const [days, setDays] = useState(7);
  const [retryCount, setRetryCount] = useState(0);
  const [history, setHistory] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadHistory() {
      if (
        latitude == null ||
        longitude == null ||
        !Number.isFinite(Number(latitude)) ||
        !Number.isFinite(Number(longitude))
      ) {
        setHistory(null);
        setError("Location coordinates are unavailable.");
        return;
      }

      try {
        setLoading(true);
        setError("");

        const data = await getHistoricalWeather(
          Number(latitude),
          Number(longitude),
          days
        );

        if (active) {
          setHistory(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err.message || "Unable to load historical weather."
          );
          setHistory(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadHistory();

    return () => {
      active = false;
    };
  }, [latitude, longitude, days, retryCount]);

  return (
    <section className="historical-weather">
      <div className="history-header">
        <div>
          <h2>Historical Weather</h2>
          <p>Explore previous weather conditions and trends.</p>
        </div>

        <div className="history-range">
          {[7, 14, 30].map((range) => (
            <button
              key={range}
              type="button"
              className={days === range ? "active" : ""}
              onClick={() => setDays(range)}
            >
              {range} days
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="history-message">
          <div className="history-loader" />
          <p>Loading historical weather data...</p>
        </div>
      )}

{!loading && error && (
  <div className="history-message history-error">
    <p>{error}</p>

    <button
      type="button"
      onClick={() => setRetryCount((count) => count + 1)}
    >
      Retry
    </button>
  </div>
)}

      {!loading && history && (
        <>
          <div className="history-period">
            <span>Historical period</span>
            <strong>
              {history.dates[0]} —{" "}
              {history.dates[history.dates.length - 1]}
            </strong>
          </div>

          <div className="history-grid">
            <MetricCard
              title="Average Temperature"
              values={history.temperature.average}
              unit="°C"
              color="#f59e0b"
              description="Daily average"
            />

            <MetricCard
              title="Rainfall"
              values={history.rainfall}
              unit="mm"
              color="#2563eb"
              description="Daily precipitation"
            />

            <MetricCard
              title="Humidity"
              values={history.humidity}
              unit="%"
              color="#0d9488"
              description="Average humidity"
            />

            <MetricCard
              title="Wind Speed"
              values={history.windSpeed}
              unit="km/h"
              color="#8b5cf6"
              description="Maximum daily speed"
            />
          </div>
        </>
      )}
    </section>
  );
}
