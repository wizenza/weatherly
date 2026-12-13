
# Weatherly 🌤️

A responsive weather forecasting web application built with React and Vite. Weatherly provides real-time weather information, hourly and 7-day forecasts, air quality monitoring, interactive maps, and location-based weather updates.

## Features

- **Global City Search:** Search for weather information in cities around the world.
- **Current Weather:** View temperature, humidity, wind speed, feels-like temperature, and weather conditions.
- **Geolocation:** Automatically detect your current location and retrieve its weather.
- **Hourly Forecast:** View upcoming hourly temperatures and precipitation probabilities.
- **7-Day Forecast:** Check daily weather conditions and temperature ranges.
- **Air Quality Monitoring:** View US AQI, PM2.5, and PM10 measurements.
- **Weather Map:** Explore locations using an interactive map.
- **Saved Locations:** Save favourite cities and quickly access their weather.
- **Sunrise and Sunset:** View daily sunrise, sunset, and maximum UV index.
- **Rain Alerts:** Receive alerts when upcoming rain probability is high.
- **Temperature Conversion:** Switch between Celsius and Fahrenheit.
- **Responsive Design:** Optimized for desktop, tablet, and mobile devices.

## Technologies Used

- React
- JavaScript
- CSS3
- Vite
- Leaflet
- React-Leaflet
- Open-Meteo APIs
- OpenStreetMap

## Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/wizenza/weatherly.git
   ```

2. Navigate into the project directory:

   ```bash
   cd weather-forecast
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL displayed in your terminal.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run lint` | Run code quality checks |
| `npm run preview` | Preview the production build |

## APIs and Map Data

Weatherly uses Open-Meteo services for weather, geocoding, and air quality information.

Reverse geocoding uses OpenStreetMap Nominatim.

Map tiles are provided by OpenStreetMap.

## Project Structure

```text
weather-forecast/
├── public/
│   ├── images/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── assets/
│   ├── components/
│   ├── services/
│   ├── utils/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## Production Build

To generate an optimized production build:

```bash
npm run build
```

The generated files are stored in the `dist` directory.

## Author

**Wizenza Technologies**

---

Weatherly is a learning and portfolio project.
