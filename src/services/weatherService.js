
const GEOCODING_URL =
  "https://geocoding-api.open-meteo.com/v1/search";

const REVERSE_GEOCODING_URL =
  "https://nominatim.openstreetmap.org/reverse";

const WEATHER_URL =
  "https://api.open-meteo.com/v1/forecast";

const AIR_QUALITY_URL =
  "https://air-quality-api.open-meteo.com/v1/air-quality";

// Reusable API request handler
async function fetchAPI(url, serviceName) {
  let response;

  try {
    response = await fetch(url, {
      signal: AbortSignal.timeout(15000),
    });
  } catch (error) {
    if (error.name === "TimeoutError") {
      throw new Error(
        `${serviceName} request timed out. Please try again.`
      );
    }

    if (!navigator.onLine) {
      throw new Error(
        "No internet connection. Please check your network."
      );
    }

    throw new Error(
      `Unable to connect to ${serviceName}. Please try again.`
    );
  }

  if (!response.ok) {
    throw new Error(
      `${serviceName} is temporarily unavailable. Please try again.`
    );
  }

  try {
    return await response.json();
  } catch {
    throw new Error(
      `Invalid response received from ${serviceName}.`
    );
  }
}

// Find a city
export async function getCoordinates(city) {
  const url = new URL(GEOCODING_URL);

  url.search = new URLSearchParams({
    name: city,
    count: "1",
    language: "en",
    format: "json",
  });

  const data = await fetchAPI(url, "City search");

  if (!data.results || data.results.length === 0) {
    throw new Error(
      "City not found. Try another city."
    );
  }

  return data.results[0];
}

// Get weather information
export async function getWeather(latitude, longitude) {
  const url = new URL(WEATHER_URL);

  url.search = new URLSearchParams({
    latitude: latitude,
    longitude: longitude,

    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "wind_speed_10m",
      "weather_code",
    ].join(","),

    daily: [
      "uv_index_max",
      "sunrise",
      "sunset",
      "temperature_2m_max",
      "temperature_2m_min",
      "weather_code",
    ].join(","),

    hourly: [
      "temperature_2m",
      "relative_humidity_2m",
      "precipitation_probability",
      "weather_code",
    ].join(","),
  });

  const data = await fetchAPI(url, "Weather service");

  if (!data.current || !data.daily || !data.hourly) {
    throw new Error(
      "Incomplete weather information received. Please try again."
    );
  }

  return data;
}

// Get location name from coordinates

export async function getLocationName(latitude, longitude) {
  const url = new URL(REVERSE_GEOCODING_URL);

  url.search = new URLSearchParams({
    latitude: latitude,
    longitude: longitude,
    lat: latitude,
    lon: longitude,
    format: "jsonv2",
    addressdetails: "1",
    zoom: "10",
  });

  // Nominatim expects lat and lon, not latitude and longitude.
  url.searchParams.delete("latitude");
  url.searchParams.delete("longitude");

  const data = await fetchAPI(url, "Location service");

  const address = data.address;

  if (!address) {
    return "Your Current Location";
  }

  const locationName =
    address.city ||
    address.town ||
    address.village ||
    address.municipality ||
    address.suburb ||
    address.county ||
    address.state;

  return [
    locationName,
    address.state,
    address.country,
  ]
    .filter(Boolean)
    .filter(
      (value, index, array) =>
        array.indexOf(value) === index
    )
    .join(", ") || "Your Current Location";
}

// Get air quality information
export async function getAirQuality(latitude, longitude) {
  const url = new URL(AIR_QUALITY_URL);

  url.search = new URLSearchParams({
    latitude: latitude,
    longitude: longitude,

    current: [
      "us_aqi",
      "pm2_5",
      "pm10",
    ].join(","),

    timezone: "auto",
  });

  const data = await fetchAPI(url, "Air quality service");

  if (!data.current) {
    throw new Error(
      "Air quality information is currently unavailable."
    );
  }

  return data;
}
