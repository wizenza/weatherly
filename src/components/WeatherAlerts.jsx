
function WeatherAlerts({ alerts = [] }) {
  const severityLabels = {
    moderate: "Moderate",
    high: "High",
    severe: "Severe",
  };

  return (
    <section
      className="weather-alerts-section"
      aria-labelledby="weather-alerts-heading"
    >
      <div className="weather-alerts-header">
        <h2 id="weather-alerts-heading">
          Weather Risk Alerts
        </h2>

        <span className="weather-alerts-count">
          {alerts.length} {alerts.length === 1 ? "Alert" : "Alerts"}
        </span>
      </div>

      {alerts.length === 0 ? (
        <p className="weather-alerts-empty" role="status">
          <span aria-hidden="true">✓</span>
          No active weather risk alerts. Conditions are within
          the configured alert thresholds.
        </p>
      ) : (
        <div className="weather-alerts-list">
          {alerts.map((alert) => (
            <article
              key={alert.id}
              className={`weather-alert ${alert.level}`}
              role="status"
            >
              <div className="weather-alert-icon" aria-hidden="true">
                {alert.level === "severe"
                  ? "🚨"
                  : alert.level === "high"
                    ? "⚠️"
                    : "🌤️"}
              </div>

              <div className="weather-alert-content">
                <div className="weather-alert-title-row">
                  <h3>{alert.title}</h3>

                  <span className={`alert-severity ${alert.level}`}>
                    {severityLabels[alert.level] || "Notice"}
                  </span>
                </div>

                <p>{alert.message}</p>

{alert.expectedAt && (
  <p className="weather-alert-time">
    <span aria-hidden="true">🕒</span>{" "}
    Expected:{" "}
    {alert.id === "extreme-heat"
      ? new Date(`${alert.expectedAt}T12:00:00`).toLocaleDateString(
          [],
          {
            weekday: "short",
            month: "short",
            day: "numeric",
          }
        )
      : new Date(alert.expectedAt).toLocaleString([], {
          weekday: "short",
          hour: "2-digit",
          minute: "2-digit",
        })}
  </p>
)}
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="weather-alerts-disclaimer">
        These are automated weather risk indicators, not official
        emergency warnings. Follow local authorities for safety
        instructions.
      </p>
    </section>
  );
}

export default WeatherAlerts;
