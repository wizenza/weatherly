
const THUNDERSTORM_CODES = [95, 96, 99];

export function getWeatherAlerts(weather) {
  if (!weather?.current || !weather?.hourly || !weather?.daily) {
    return [];
  }

  const alerts = [];
  const current = weather.current;
  const hourly = weather.hourly;
  const daily = weather.daily;

  // THUNDERSTORM RISK
  const thunderstormIndex = hourly.weather_code
    ?.slice(0, 24)
    .findIndex((code) => THUNDERSTORM_CODES.includes(code));

  if (thunderstormIndex !== -1 && thunderstormIndex !== undefined) {
    alerts.push({
      id: "thunderstorm",
      level: "severe",
      title: "Thunderstorm Alert",
      message:
        "Thunderstorms are expected within the next 24 hours. Stay alert and avoid exposed outdoor areas.",
      expectedAt: hourly.time?.[thunderstormIndex],
    });
  }

  // HEAVY RAIN RISK
  const rainAmounts = hourly.precipitation?.slice(0, 24) || [];
  const rainProbabilities =
    hourly.precipitation_probability?.slice(0, 24) || [];

  const maxRain = Math.max(0, ...rainAmounts);
  const maxRainProbability = Math.max(0, ...rainProbabilities);

  if (
    maxRain >= 15 ||
    (maxRain >= 7.5 && maxRainProbability >= 70)
  ) {
    const rainIndex = rainAmounts.indexOf(maxRain);

    alerts.push({
      id: "heavy-rain",
      level: "high",
      title: "Heavy Rain Expected",
      message:
        "Heavy rainfall may occur within the next 24 hours. Plan outdoor activities carefully.",
      expectedAt: hourly.time?.[rainIndex],
    });
  }

  // STRONG WIND RISK
  const windGusts = hourly.wind_gusts_10m?.slice(0, 24) || [];
  const maxWindGust = Math.max(0, ...windGusts);
  const windIndex = windGusts.indexOf(maxWindGust);

  if (maxWindGust >= 75) {
    alerts.push({
      id: "strong-wind",
      level: "severe",
      title: "Strong Wind Alert",
      message:
        "Very strong wind gusts are expected. Secure loose outdoor objects and take precautions.",
      expectedAt: hourly.time?.[windIndex],
    });
  } else if (maxWindGust >= 50) {
    alerts.push({
      id: "strong-wind",
      level: "moderate",
      title: "Wind Advisory",
      message:
        "Strong wind gusts are possible within the next 24 hours.",
      expectedAt: hourly.time?.[windIndex],
    });
  }

  // EXTREME HEAT RISK
  const temperatures = daily.temperature_2m_max?.slice(0, 2) || [];
  const maxTemperature = Math.max(0, ...temperatures);
  const heatIndex = temperatures.indexOf(maxTemperature);

  if (maxTemperature >= 40) {
    alerts.push({
      id: "extreme-heat",
      level: "severe",
      title: "Extreme Heat Alert",
      message:
        "Very high temperatures are expected. Stay hydrated and limit prolonged exposure to direct sunlight.",
      expectedAt: daily.time?.[heatIndex],
    });
  } else if (maxTemperature >= 35) {
    alerts.push({
      id: "extreme-heat",
      level: "high",
      title: "High Temperature Alert",
      message:
        "High temperatures are expected. Drink water regularly and avoid excessive outdoor activity.",
      expectedAt: daily.time?.[heatIndex],
    });
  }

  // PRIORITISE ALERTS
  const severityOrder = {
    severe: 3,
    high: 2,
    moderate: 1,
  };

  return alerts.sort(
    (a, b) => severityOrder[b.level] - severityOrder[a.level]
  );
}
