
const GEOCODING_URL =
  "https://geocoding-api.open-meteo.com/v1/search";

const REVERSE_GEOCODING_URL =
  "https://nominatim.openstreetmap.org/reverse";

const WEATHER_URL =
  "https://api.open-meteo.com/v1/forecast";

const AIR_QUALITY_URL =
  "https://air-quality-api.open-meteo.com/v1/air-quality";

const MAX_RETRIES = 2;
const REQUEST_TIMEOUT = 15000;

// WAIT BEFORE RETRYING
function wait(milliseconds) {
  return new Promise((resolve) =>
    setTimeout(resolve, milliseconds)
  );
}

// REUSABLE API REQUEST HANDLER
async function fetchAPI(url, serviceName) {
  let lastError;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT),
      });

      // HANDLE HTTP ERRORS
      if (!response.ok) {
        if (response.status === 429) {
          throw new Error(
            `${serviceName} is receiving too many requests. Please wait before trying again.`
          );
        }

        if (response.status >= 500 || response.status === 408) {
          throw new Error(
            `${serviceName} is temporarily unavailable.`
          );
        }

        throw new Error(
          `${serviceName} request failed (HTTP ${response.status}).`
        );
      }

      // VALIDATE JSON RESPONSE
      try {
        return await response.json();
      } catch {
        throw new Error(
          `Invalid response received from ${serviceName}.`
        );
      }
    } catch (error) {
      lastError = error;

      // DO NOT RETRY PERMANENT ERRORS
      const retryable =
        error.name === "TimeoutError" ||
        error.name === "TypeError" ||
        error.message?.includes("temporarily unavailable");

      if (!retryable) {
        throw error;
      }

      // STOP IF OFFLINE
      if (
        typeof navigator !== "undefined" &&
        !navigator.onLine
      ) {
        throw new Error(
          "No internet connection. Please check your network."
        );
      }

      // RETRY TEMPORARY FAILURES
      if (attempt < MAX_RETRIES) {
        await wait(800 * (attempt + 1));
        continue;
      }
    }
  }

  // FINAL ERROR MESSAGE
  if (lastError?.name === "TimeoutError") {
    throw new Error(
      `${serviceName} request timed out after multiple attempts. Please try again.`
    );
  }

  if (
    typeof navigator !== "undefined" &&
    !navigator.onLine
  ) {
    throw new Error(
      "No internet connection. Please check your network."
    );
  }

  throw new Error(
    `${serviceName} could not be reached after multiple attempts. Please try again.`
  );
}

// FIND A CITY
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


// GET WEATHER INFORMATION
export async function getWeather(latitude, longitude) {
  const url = new URL(WEATHER_URL);

  url.search = new URLSearchParams({
    latitude: latitude,
    longitude: longitude,

    timezone: "auto",

    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "wind_speed_10m",
      "wind_gusts_10m",
      "precipitation",
      "weather_code",
    ].join(","),

    daily: [
      "uv_index_max",
      "sunrise",
      "sunset",
      "temperature_2m_max",
      "temperature_2m_min",
      "weather_code",
      "precipitation_sum",
      "precipitation_probability_max",
      "wind_speed_10m_max",
      "wind_gusts_10m_max",
    ].join(","),

    hourly: [
      "temperature_2m",
      "relative_humidity_2m",
      "precipitation",
      "precipitation_probability",
      "wind_speed_10m",
      "wind_gusts_10m",
      "weather_code",
      "thunderstorm_probability",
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

// GET LOCATION NAME FROM COORDINATES
export async function getLocationName(latitude, longitude) {
  const url = new URL(REVERSE_GEOCODING_URL);

  url.search = new URLSearchParams({
    lat: latitude,
    lon: longitude,
    format: "jsonv2",
    addressdetails: "1",
    zoom: "10",
  });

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

// GET AIR QUALITY INFORMATION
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
