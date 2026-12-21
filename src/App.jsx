
import SavedLocations from "./components/SavedLocations";
import WeatherMap from "./components/WeatherMap";
import RainAlert from "./components/RainAlert";
import AirQuality from "./components/AirQuality";
import SunTimes from "./components/SunTimes";
import DailyForecast from "./components/DailyForecast";
import HourlyForecast from "./components/HourlyForecast";
import CityComparison from "./components/CityComparison";
import HistoricalWeather from "./components/HistoricalWeather";

import { getWeatherInfo } from "./utils/weatherUtils";
import { getWeatherAlerts } from "./utils/weatherAlerts";
import WeatherAlerts from "./components/WeatherAlerts";
import { useState, useEffect } from "react";

import {
  getCoordinates,
  getWeather,
  getLocationName,
  getAirQuality,
} from "./services/weatherService";

import "./App.css";

// FORMAT USER-FRIENDLY API ERRORS
function getFriendlyError(error, fallback) {
  const message = String(error?.message || error || "").toLowerCase();

  if (message.includes("city not found")) {
    return "City not found. Please check the spelling and try again.";
  }

  if (message.includes("http 429")) {
    return "Too many requests. Please wait a moment before trying again.";
  }

  if (
    message.includes("no internet") ||
    (typeof navigator !== "undefined" && !navigator.onLine)
  ) {
    return "No internet connection. Please check your network.";
  }

  if (message.includes("timed out")) {
    return "The request took too long. Please try again.";
  }

  if (
    message.includes("temporarily unavailable") ||
    message.includes("could not be reached")
  ) {
    return "The weather service is temporarily unavailable. Please try again later.";
  }

  if (
    message.includes("invalid response") ||
    message.includes("incomplete")
  ) {
    return "The weather service returned incomplete information. Please try again.";
  }

  return fallback;
}

function App() {
  const [city, setCity] = useState("");
  const [activePage, setActivePage] = useState("overview");
  const [loadingLocation, setLoadingLocation] = useState(null);

  const [savedLocations, setSavedLocations] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("weatherlyLocations")) || [];
    } catch {
      return [];
    }
  });

  // LOAD PREVIOUSLY CACHED WEATHER
  const [initialCache] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("weatherlyCache")) || {};
    } catch {
      return {};
    }
  });

  const [searchedCity, setSearchedCity] = useState(
    initialCache.city || "Lagos, Nigeria"
  );

  const [weather, setWeather] = useState(
    initialCache.weather || null
  );

  const [airQuality, setAirQuality] = useState(
    initialCache.airQuality || null
  );

  // WEATHER DATA STATUS
  const [weatherSource, setWeatherSource] = useState(
    initialCache.weather ? "cached" : "none"
  );

  const [lastUpdated, setLastUpdated] = useState(
    initialCache.savedAt || null
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [unit, setUnit] = useState("C");

  // ONLINE / OFFLINE DETECTION
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
    }

    function handleOffline() {
      setIsOnline(false);
    }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // SAVE WEATHER CACHE
  function saveWeatherCache(weatherData, cityName, airQualityData) {
    const savedAt = new Date().toISOString();

    const cache = {
      city: cityName,
      weather: weatherData,
      airQuality: airQualityData,
      savedAt,
    };

    setWeatherSource("live");
    setLastUpdated(savedAt);

    try {
      localStorage.setItem("weatherlyCache", JSON.stringify(cache));
    } catch (err) {
      console.error("Weather cache error:", err);
    }
  }

  // SAVE LOCATION
  function saveLocation() {
    if (!weather) return;

    const location = {
      name: searchedCity,
      latitude: weather.latitude,
      longitude: weather.longitude,
    };

    const alreadySaved = savedLocations.some(
      (item) => item.name === location.name
    );

    if (alreadySaved) return;

    const updatedLocations = [...savedLocations, location];

    setSavedLocations(updatedLocations);

    localStorage.setItem(
      "weatherlyLocations",
      JSON.stringify(updatedLocations)
    );
  }

  // REMOVE LOCATION
  function removeLocation(locationName) {
    const updatedLocations = savedLocations.filter(
      (item) => item.name !== locationName
    );

    setSavedLocations(updatedLocations);

    localStorage.setItem(
      "weatherlyLocations",
      JSON.stringify(updatedLocations)
    );
  }

  // LOAD AIR QUALITY
  async function loadAirQuality(latitude, longitude) {
    try {
      const data = await getAirQuality(latitude, longitude);

      setAirQuality(data);

      return data;
    } catch (err) {
      console.error("Air quality error:", err);
      setAirQuality(null);

      return null;
    }
  }

  
  // LOAD DEFAULT WEATHER AND AUTO-DETECT USER LOCATION
  useEffect(() => {
    async function getDeviceCoordinates() {
      return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
          reject(new Error("Geolocation is not supported."));
          return;
        }

        navigator.geolocation.getCurrentPosition(
          (position) => {
            resolve({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            });
          },
          (error) => reject(error),
          {
            enableHighAccuracy: false,
            timeout: 10000,
            maximumAge: 300000,
          }
        );
      });
    }

    async function loadDefaultWeather() {
      if (!navigator.onLine) return;

      setLoading(true);
      setError("");

      try {
        let latitude;
        let longitude;
        let locationName;

        // FIRST: TRY TO DETECT THE USER'S CURRENT LOCATION
        try {
          const location = await getDeviceCoordinates();

          latitude = location.latitude;
          longitude = location.longitude;

          locationName = "Your Current Location";

          try {
            locationName =
              (await getLocationName(latitude, longitude)) ||
              locationName;
          } catch (locationError) {
            console.error(
              "Reverse geocoding error:",
              locationError
            );
          }
        } catch (locationError) {
          console.warn(
            "Automatic location detection unavailable. Using fallback.",
            locationError
          );

          // SECOND: USE PREVIOUSLY CACHED COORDINATES
          if (
            initialCache.weather?.latitude != null &&
            initialCache.weather?.longitude != null
          ) {
            latitude = initialCache.weather.latitude;
            longitude = initialCache.weather.longitude;
            locationName = initialCache.city || "Saved Location";
          } else {
            // THIRD: FALL BACK TO LAGOS
            const location = await getCoordinates("Lagos");

            latitude = location.latitude;
            longitude = location.longitude;

            locationName = [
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
          }
        }

        // LOAD WEATHER
        const weatherData = await getWeather(
          latitude,
          longitude
        );

        if (!weatherData?.current) {
          throw new Error("Weather data unavailable.");
        }

        setWeather(weatherData);
        setSearchedCity(locationName);

        // LOAD AIR QUALITY
        const airQualityData = await loadAirQuality(
          latitude,
          longitude
        );

        // SAVE WEATHER CACHE
        saveWeatherCache(
          weatherData,
          locationName,
          airQualityData
        );
      } catch (err) {
        console.error("Default weather error:", err);

        const friendlyError = getFriendlyError(
          err,
          "Unable to load weather information."
        );

        if (initialCache.weather) {
          setError(
            `${friendlyError} Showing your last saved weather.`
          );
        } else {
          setError(friendlyError);
        }
      } finally {
        setLoading(false);
      }
    }

    loadDefaultWeather();
  }, []);


  // SELECT SAVED LOCATION
  async function handleSelectSavedLocation(location) {
    if (!navigator.onLine) {
      setError(
        "You're offline. Connect to the internet to load another location."
      );
      return;
    }

    setLoading(true);
    setLoadingLocation(location.name);
    setError("");

    try {
      const weatherData = await getWeather(
        location.latitude,
        location.longitude
      );

      if (!weatherData?.current) {
        throw new Error("Weather data unavailable.");
      }

      setWeather(weatherData);
      setSearchedCity(location.name);

      const airQualityData = await loadAirQuality(
        location.latitude,
        location.longitude
      );

      saveWeatherCache(
        weatherData,
        location.name,
        airQualityData
      );

      setActivePage("overview");
    } catch (err) {
      console.error("Saved location error:", err);

      setError(
        getFriendlyError(
          err,
          "Unable to load weather for this location."
        )
      );
    } finally {
      setLoading(false);
      setLoadingLocation(null);
    }
  }

  // FORMAT TEMPERATURE
  function formatTemperature(temperature) {
    const converted =
      unit === "C"
        ? temperature
        : (temperature * 9) / 5 + 32;

    return `${Math.round(converted)}°${unit}`;
  }

  const weatherInfo = weather
    ? getWeatherInfo(weather.current.weather_code)
    : null;

    const weatherAlerts = weather
  ? getWeatherAlerts(weather)
  : [];

  // WEATHER THEME
  const weatherCode = weather?.current.weather_code;

  let weatherTheme = "default";

  if (weatherCode === 0 || weatherCode === 1) {
    weatherTheme = "sunny";
  } else if (weatherCode === 2 || weatherCode === 3) {
    weatherTheme = "cloudy";
  } else if ([45, 48].includes(weatherCode)) {
    weatherTheme = "foggy";
  } else if ([95, 96, 99].includes(weatherCode)) {
    weatherTheme = "stormy";
  } else if (
    [
      51, 53, 55, 56, 57, 61, 63, 65,
      66, 67, 80, 81, 82,
    ].includes(weatherCode)
  ) {
    weatherTheme = "rainy";
  } else if (
    [71, 73, 75, 77, 85, 86].includes(weatherCode)
  ) {
    weatherTheme = "snowy";
  }

  // USE MY LOCATION
  async function handleUseLocation() {
    if (!navigator.geolocation) {
      setError(
        "Your browser does not support location detection."
      );
      return;
    }

    if (!navigator.onLine) {
      setError(
        "You're offline. Connect to the internet to retrieve your location's weather."
      );
      return;
    }

    setLoading(true);
    setError("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          const weatherData = await getWeather(
            latitude,
            longitude
          );

          if (!weatherData?.current) {
            throw new Error("Weather data unavailable.");
          }

          setWeather(weatherData);

          const airQualityData = await loadAirQuality(
            latitude,
            longitude
          );

          let locationName = "Your Current Location";

          try {
            locationName =
              (await getLocationName(latitude, longitude)) ||
              locationName;
          } catch (locationError) {
            console.error(
              "Location name error:",
              locationError
            );
          }

          setSearchedCity(locationName);

          saveWeatherCache(
            weatherData,
            locationName,
            airQualityData
          );
        } catch (err) {
          console.error("Location weather error:", err);

          setError(
            getFriendlyError(
              err,
              "We detected your location, but couldn't retrieve its weather."
            )
          );
        } finally {
          setLoading(false);
        }
      },

      (error) => {
        console.error("Geolocation error:", error);

        switch (error.code) {
          case 1:
            setError(
              "Location permission denied. Please allow location access in your browser settings."
            );
            break;

          case 2:
            setError(
              "Your location is currently unavailable. Check your device's location settings."
            );
            break;

          case 3:
            setError(
              "Location request timed out. Please try again."
            );
            break;

          default:
            setError(
              "Something went wrong while detecting your location."
            );
        }

        setLoading(false);
      },

      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000,
      }
    );
  }

  // SEARCH CITY
  async function handleSearch(event) {
    event.preventDefault();

    if (!city.trim()) return;

    if (!navigator.onLine) {
      setError(
        "No internet connection. Please check your network and try again."
      );
      return;
    }

    setLoading(true);
    setError("");

    try {
      const location = await getCoordinates(city.trim());

      if (!location) {
        throw new Error(
          "City not found. Please check the spelling and try again."
        );
      }

      const weatherData = await getWeather(
        location.latitude,
        location.longitude
      );

      if (!weatherData?.current) {
        throw new Error(
          "Unable to retrieve weather information for this city."
        );
      }

      const locationName = [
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

      setSearchedCity(locationName);
      setWeather(weatherData);

      const airQualityData = await loadAirQuality(
        location.latitude,
        location.longitude
      );

      saveWeatherCache(
        weatherData,
        locationName,
        airQualityData
      );

      setCity("");
    } catch (err) {
      console.error("Weather search error:", err);

      setError(
        getFriendlyError(
          err,
          "Something went wrong while retrieving weather information."
        )
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="dashboard">

      {/* INITIAL LOADING */}
      {!weather && loading && (
        <div
          className="initial-loading-overlay"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          <div className="initial-loading-content">
            <span
              className="loading-spinner"
              aria-hidden="true"
            ></span>
            <h2>Weatherly</h2>
            <p>Getting your weather information...</p>
          </div>
        </div>
      )}

      {/* SIDEBAR */}
      <aside className="sidebar">
        <h2 className="logo">Weatherly</h2>

        <nav aria-label="Main navigation">
          <button
            type="button"
            className={activePage === "overview" ? "active" : ""}
            aria-current={
              activePage === "overview" ? "page" : undefined
            }
            onClick={() => setActivePage("overview")}
          >
            Overview
          </button>

          <button
            type="button"
            className={activePage === "map" ? "active" : ""}
            aria-current={
              activePage === "map" ? "page" : undefined
            }
            onClick={() => setActivePage("map")}
          >
            Weather Map
          </button>

          <button
            type="button"
            className={activePage === "locations" ? "active" : ""}
            aria-current={
              activePage === "locations" ? "page" : undefined
            }
            onClick={() => setActivePage("locations")}
          >
            Saved Locations
          </button>

          <button
  type="button"
  className={activePage === "comparison" ? "active" : ""}
  aria-current={
    activePage === "comparison" ? "page" : undefined
  }
  onClick={() => setActivePage("comparison")}
>
  City Comparison
</button>

<button
  type="button"
  className={activePage === "history" ? "active" : ""}
  aria-current={activePage === "history" ? "page" : undefined}
  onClick={() => setActivePage("history")}
>
  Historical Weather
</button>
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* OFFLINE NOTIFICATION */}
        {!isOnline && (
          <div
            className="offline-banner"
            role="status"
            aria-live="polite"
          >
            <span aria-hidden="true">⚠️</span>

            <p>
              {weather
                ? weatherSource === "cached"
                  ? "You're offline. Showing previously cached weather information."
                  : "You're offline. Showing the latest weather data available in this session."
                : "You're offline and no saved weather information is available. Connect to the internet to load weather data."}
            </p>
          </div>
        )}

        {/* HEADER */}
        <header className="header">
          <div>
            <h1>Weather Dashboard</h1>
            <p>Check the weather anywhere in the world.</p>
          </div>

          <form
            onSubmit={handleSearch}
            className="weather-search-form"
            role="search"
            aria-label="Search weather by city"
          >
            <div className="search-row">
              <input
                type="text"
                aria-label="City name"
                placeholder="Search for a city..."
                value={city}
                onChange={(event) => setCity(event.target.value)}
                disabled={loading}
              />

              <button
                type="submit"
                disabled={loading || !city.trim()}
              >
                {loading ? (
                  <span className="loading-content">
                    <span
                      className="loading-spinner"
                      aria-hidden="true"
                    ></span>
                    Searching...
                  </span>
                ) : (
                  "Search"
                )}
              </button>
            </div>

            <button
              type="button"
              className="location-button"
              onClick={handleUseLocation}
              disabled={loading}
            >
              📍 {loading ? "Loading..." : "Use My Location"}
            </button>
          </form>
        </header>

        {/* ERROR MESSAGE */}
        {error && (
          <p
            className="error-message"
            role="alert"
            aria-live="assertive"
          >
            {error}
          </p>
        )}

        {/* OVERVIEW PAGE */}
        {activePage === "overview" && (
          <>
            {/* CURRENT WEATHER */}
            <section
              className={`current-weather ${weatherTheme}`}
            >
              <div className="temperature-toggle">
                <button
                  type="button"
                  className={unit === "C" ? "selected" : ""}
                  aria-pressed={unit === "C"}
                  onClick={() => setUnit("C")}
                >
                  °C
                </button>

                <button
                  type="button"
                  className={unit === "F" ? "selected" : ""}
                  aria-pressed={unit === "F"}
                  onClick={() => setUnit("F")}
                >
                  °F
                </button>
              </div>

              <div>
                <p className="location">{searchedCity}</p>

                <div className="weather-data-status">
                  {weather && (
                    <>
                      <span
                        className={`weather-status-dot ${weatherSource}`}
                        aria-hidden="true"
                      ></span>

                      <span>
                        {weatherSource === "live"
                          ? "Live Weather"
                          : "Cached Weather"}
                      </span>

                      {lastUpdated && (
                        <span className="weather-last-updated">
                          · Updated{" "}
                          {new Date(lastUpdated).toLocaleString()}
                        </span>
                      )}
                    </>
                  )}
                </div>

                <h2>
                  {weather
                    ? formatTemperature(
                        weather.current.temperature_2m
                      )
                    : `--°${unit}`}
                </h2>

                <p className="condition">
                  {weather
                    ? weatherInfo?.description ||
                      "Weather information unavailable"
                    : "Search for a city to see its weather"}
                </p>
              </div>

              <div className="weather-icon" aria-hidden="true">
                {weather ? weatherInfo?.icon || "🌤️" : "🌤️"}
              </div>

              {/* SAVE LOCATION BUTTON */}
              {weather && (
                <button
                  type="button"
                  className="save-location-button"
                  onClick={saveLocation}
                  disabled={savedLocations.some(
                    (item) => item.name === searchedCity
                  )}
                >
                  {savedLocations.some(
                    (item) => item.name === searchedCity
                  )
                    ? "✓ Saved"
                    : "＋ Save Location"}
                </button>
              )}
            </section>

            {/* WEATHER DETAILS */}
            <section
              className="weather-details"
              aria-label="Current weather details"
            >
              <div className="weather-card">
                <p>Humidity</p>
                <h3>
                  {Number.isFinite(
                    weather?.current?.relative_humidity_2m
                  )
                    ? `${weather.current.relative_humidity_2m}%`
                    : "--"}
                </h3>
              </div>

              <div className="weather-card">
                <p>Wind Speed</p>
                <h3>
                  {Number.isFinite(
                    weather?.current?.wind_speed_10m
                  )
                    ? `${weather.current.wind_speed_10m} km/h`
                    : "--"}
                </h3>
              </div>

              <div className="weather-card">
                <p>Feels Like</p>
                <h3>
                  {Number.isFinite(
                    weather?.current?.apparent_temperature
                  )
                    ? formatTemperature(
                        weather.current.apparent_temperature
                      )
                    : "--"}
                </h3>
              </div>

              <div className="weather-card">
                <p>UV Index</p>
                <h3>
                  {Number.isFinite(
                    weather?.daily?.uv_index_max?.[0]
                  )
                    ? weather.daily.uv_index_max[0]
                    : "--"}
                </h3>
              </div>
            </section>

            {/* SEVERE WEATHER RISK ALERTS */}
<WeatherAlerts alerts={weatherAlerts} />

            {/* FORECASTS */}
            <HourlyForecast
              weather={weather}
              formatTemperature={formatTemperature}
              loading={loading}
            />

            <DailyForecast
              weather={weather}
              formatTemperature={formatTemperature}
              loading={loading}
            />

            {/* ADDITIONAL WEATHER INFORMATION */}
            <SunTimes weather={weather} loading={loading} />

            <RainAlert weather={weather} loading={loading} />

            <AirQuality
              airQuality={airQuality}
              loading={loading}
            />
          </>
        )}

        {/* WEATHER MAP PAGE */}
        {activePage === "map" && (
          <WeatherMap
            latitude={weather?.latitude ?? 6.5244}
            longitude={weather?.longitude ?? 3.3792}
            city={searchedCity}
            loading={loading}
          />
        )}

        {/* SAVED LOCATIONS PAGE */}
        {activePage === "locations" && (
          <SavedLocations
            savedLocations={savedLocations}
            onRemove={removeLocation}
            onSelect={handleSelectSavedLocation}
            loadingLocation={loadingLocation}
          />
        )}

        {/* CITY COMPARISON PAGE */}
{activePage === "comparison" && (
  <CityComparison unit={unit} />
)}

{/* HISTORICAL WEATHER PAGE */}
{activePage === "history" && (
  <HistoricalWeather
    latitude={weather?.latitude}
    longitude={weather?.longitude}
  />
)}

      </main>

      {/* WEBSITE FOOTER */}
      <footer className="site-footer">
        <p>Weather Forecast App</p>
        <p>© 2026 Weatherly</p>
        <p>Developed with ❤️ by</p>
        <strong>Wizenza Technologies</strong>
        <small>Powered by Open-Meteo</small>
      </footer>

    </div>
  );
}

export default App;
