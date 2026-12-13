
import SavedLocations from "./components/SavedLocations";
import WeatherMap from "./components/WeatherMap";
import RainAlert from "./components/RainAlert";
import AirQuality from "./components/AirQuality";
import SunTimes from "./components/SunTimes";
import DailyForecast from "./components/DailyForecast";
import HourlyForecast from "./components/HourlyForecast";
import { getWeatherInfo } from "./utils/weatherUtils";
import { useState, useEffect } from "react";

import {
  getCoordinates,
  getWeather,
  getLocationName,
  getAirQuality,
} from "./services/weatherService";

import "./App.css";

function App() {
  const [city, setCity] = useState("");
  const [activePage, setActivePage] = useState("overview");

  const [savedLocations, setSavedLocations] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("weatherlyLocations")
      ) || [];
    } catch {
      return [];
    }
  });

  const [searchedCity, setSearchedCity] = useState("Lagos, Nigeria");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [unit, setUnit] = useState("C");
  const [airQuality, setAirQuality] = useState(null);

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
    } catch (err) {
      console.error("Air quality error:", err);
      setAirQuality(null);
    }
  }

  // LOAD DEFAULT WEATHER
  useEffect(() => {
    async function loadDefaultWeather() {
      setLoading(true);
      setError("");

      try {
        const location = await getCoordinates("Lagos");

        const weatherData = await getWeather(
          location.latitude,
          location.longitude
        );

        setSearchedCity(
          [location.name, location.admin1, location.country]
            .filter(Boolean)
            .filter(
              (value, index, array) =>
                array.indexOf(value) === index
            )
            .join(", ")
        );

        setWeather(weatherData);

        await loadAirQuality(
          location.latitude,
          location.longitude
        );
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadDefaultWeather();
  }, []);

  // SELECT SAVED LOCATION
  async function handleSelectSavedLocation(location) {
    setLoading(true);
    setError("");

    try {
      const weatherData = await getWeather(
        location.latitude,
        location.longitude
      );

      setWeather(weatherData);

      await loadAirQuality(
        location.latitude,
        location.longitude
      );

      setSearchedCity(location.name);
      setActivePage("overview");
    } catch {
      setError("Unable to load weather for this location.");
    } finally {
      setLoading(false);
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
    [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(
      weatherCode
    )
  ) {
    weatherTheme = "rainy";
  } else if ([71, 73, 75, 77, 85, 86].includes(weatherCode)) {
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

          await loadAirQuality(latitude, longitude);

          try {
            const locationName = await getLocationName(
              latitude,
              longitude
            );

            setSearchedCity(
              locationName || "Your Current Location"
            );
          } catch (locationError) {
            console.error(
              "Location name error:",
              locationError
            );

            setSearchedCity("Your Current Location");
          }
        } catch (err) {
          console.error("Location weather error:", err);

          setError(
            "We detected your location, but couldn't retrieve its weather. Please try again."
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

      if (!weatherData) {
        throw new Error(
          "Unable to retrieve weather information for this city."
        );
      }

      setSearchedCity(
        [location.name, location.admin1, location.country]
          .filter(Boolean)
          .filter(
            (value, index, array) =>
              array.indexOf(value) === index
          )
          .join(", ")
      );

      setWeather(weatherData);

      await loadAirQuality(
        location.latitude,
        location.longitude
      );

      setCity("");
    } catch (err) {
      console.error("Weather search error:", err);

      if (
        err.message?.toLowerCase().includes("not found")
      ) {
        setError(
          "City not found. Please check the spelling and try again."
        );
      } else if (!navigator.onLine) {
        setError(
          "No internet connection. Please check your network and try again."
        );
      } else {
        setError(
          "Something went wrong while retrieving weather information. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="dashboard">

      {!weather && loading && (
        <div className="initial-loading-overlay">
          <div className="initial-loading-content">
            <span className="loading-spinner"></span>
            <h2>Weatherly</h2>
            <p>Getting your weather information...</p>
          </div>
        </div>
      )}

      {/* SIDEBAR */}
      <aside className="sidebar">
        <h2 className="logo">Weatherly</h2>

        <nav>
          <a
            href="#"
            className={activePage === "overview" ? "active" : ""}
            onClick={(event) => {
              event.preventDefault();
              setActivePage("overview");
            }}
          >
            Overview
          </a>

          <a
            href="#"
            className={activePage === "map" ? "active" : ""}
            onClick={(event) => {
              event.preventDefault();
              setActivePage("map");
            }}
          >
            Weather Map
          </a>

          <a
            href="#"
            className={activePage === "locations" ? "active" : ""}
            onClick={(event) => {
              event.preventDefault();
              setActivePage("locations");
            }}
          >
            Saved Locations
          </a>
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* HEADER */}
        <header className="header">
          <div>
            <h1>Weather Dashboard</h1>
            <p>Check the weather anywhere in the world.</p>
          </div>

          <form onSubmit={handleSearch} className="weather-search-form">
            <div className="search-row">
              <input
                type="text"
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
                    <span className="loading-spinner"></span>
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

        {error && (
          <p className="error-message">{error}</p>
        )}

        {/* OVERVIEW PAGE */}
        {activePage === "overview" && (
          <>
            {/* CURRENT WEATHER */}
            <section className={`current-weather ${weatherTheme}`}>

              <div className="temperature-toggle">
                <button
                  type="button"
                  className={unit === "C" ? "selected" : ""}
                  onClick={() => setUnit("C")}
                >
                  °C
                </button>

                <button
                  type="button"
                  className={unit === "F" ? "selected" : ""}
                  onClick={() => setUnit("F")}
                >
                  °F
                </button>
              </div>

              <div>
                <p className="location">{searchedCity}</p>

                <h2>
                  {weather
                    ? formatTemperature(weather.current.temperature_2m)
                    : `--°${unit}`}
                </h2>

                <p className="condition">
                  {weather
                    ? weatherInfo.description
                    : "Search for a city to see its weather"}
                </p>
              </div>

              <div className="weather-icon">
                {weather ? weatherInfo.icon : "🌤️"}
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
            <section className="weather-details">

              <div className="weather-card">
                <p>Humidity</p>
                <h3>
                  {Number.isFinite(weather?.current?.relative_humidity_2m)
                    ? `${weather.current.relative_humidity_2m}%`
                    : "--"}
                </h3>
              </div>

              <div className="weather-card">
                <p>Wind Speed</p>
                <h3>
                  {Number.isFinite(weather?.current?.wind_speed_10m)
                    ? `${weather.current.wind_speed_10m} km/h`
                    : "--"}
                </h3>
              </div>

              <div className="weather-card">
                <p>Feels Like</p>
                <h3>
                  {Number.isFinite(weather?.current?.apparent_temperature)
                    ? formatTemperature(weather.current.apparent_temperature)
                    : "--"}
                </h3>
              </div>

              <div className="weather-card">
                <p>UV Index</p>
                <h3>
                  {Number.isFinite(weather?.daily?.uv_index_max?.[0])
                    ? weather.daily.uv_index_max[0]
                    : "--"}
                </h3>
              </div>

            </section>

            {/* FORECASTS */}
            <HourlyForecast
              weather={weather}
              formatTemperature={formatTemperature}
            />

            <DailyForecast
              weather={weather}
              formatTemperature={formatTemperature}
            />

            {/* ADDITIONAL WEATHER INFORMATION */}
            <SunTimes weather={weather} />

            <RainAlert weather={weather} />

            <AirQuality airQuality={airQuality} />
          </>
        )}

        {/* WEATHER MAP PAGE */}
        {activePage === "map" && (
          <WeatherMap
            latitude={weather?.latitude ?? 6.5244}
            longitude={weather?.longitude ?? 3.3792}
            city={searchedCity}
          />
        )}

        {/* SAVED LOCATIONS PAGE */}
        {activePage === "locations" && (
          <SavedLocations
            savedLocations={savedLocations}
            onRemove={removeLocation}
            onSelect={handleSelectSavedLocation}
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
