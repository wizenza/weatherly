
const HISTORICAL_API =
  "https://archive-api.open-meteo.com/v1/archive";

export async function getHistoricalWeather(
  latitude,
  longitude,
  days = 7
) {
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude)
  ) {
    throw new Error("Valid latitude and longitude are required.");
  }

  if (![7, 14, 30].includes(days)) {
    throw new Error("Days must be 7, 14, or 30.");
  }

  // Open-Meteo historical data has a publication delay.
  // End the requested period five days before today.
  const end = new Date();
  end.setDate(end.getDate() - 5);

  const start = new Date(end);
  start.setDate(start.getDate() - (days - 1));

  const formatDate = (date) =>
    date.toISOString().slice(0, 10);

  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    start_date: formatDate(start),
    end_date: formatDate(end),
    daily: [
      "temperature_2m_max",
      "temperature_2m_min",
      "temperature_2m_mean",
      "precipitation_sum",
      "relative_humidity_2m_mean",
      "wind_speed_10m_max",
    ].join(","),
    temperature_unit: "celsius",
    precipitation_unit: "mm",
    wind_speed_unit: "kmh",
    timezone: "auto",
  });

  const response = await fetch(
    `${HISTORICAL_API}?${params}`
  );

  if (!response.ok) {
    throw new Error(
      `Historical weather request failed: ${response.status}`
    );
  }

  const result = await response.json();

  if (!result.daily?.time?.length) {
    throw new Error("No historical weather data available.");
  }

  const daily = result.daily;

  return {
    dates: daily.time,

    temperature: {
      maximum: daily.temperature_2m_max,
      minimum: daily.temperature_2m_min,
      average: daily.temperature_2m_mean,
    },

    rainfall: daily.precipitation_sum,

    humidity: daily.relative_humidity_2m_mean,

    windSpeed: daily.wind_speed_10m_max,

    units: {
      temperature: result.daily_units?.temperature_2m_max,
      rainfall: result.daily_units?.precipitation_sum,
      humidity: result.daily_units?.relative_humidity_2m_mean,
      windSpeed: result.daily_units?.wind_speed_10m_max,
    },
  };
}
