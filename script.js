
const weatherForm = document.getElementById("weather-form");
const cityInput = document.getElementById("city-input");
const errorMessage = document.getElementById("error-message");
const weatherResult = document.getElementById("weather-result");
const searchButton = document.getElementById("search-btn");

function getWeatherDescription(code) {
    const descriptions = {
        0: "Clear sky",
        1: "Mainly clear",
        2: "Partly cloudy",
        3: "Overcast",
        45: "Fog",
        48: "Depositing rime fog",
        51: "Light drizzle",
        53: "Moderate drizzle",
        55: "Dense drizzle",
        61: "Slight rain",
        63: "Moderate rain",
        65: "Heavy rain",
        71: "Slight snowfall",
        73: "Moderate snowfall",
        75: "Heavy snowfall",
        80: "Slight rain showers",
        81: "Moderate rain showers",
        82: "Heavy rain showers",
        95: "Thunderstorm"
    };

    return descriptions[code] || "Weather information unavailable";
}


async function getWeather(city) {

    try {
        const geoURL = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to find city information.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please enter a valid city name.");
        }

        const cityData = geoData.results[0];

        const latitude = cityData.latitude;
        const longitude = cityData.longitude;

        const weatherURL = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather information.");
        }

        const weatherData = await weatherResponse.json();

        if (!weatherData.current) {
            throw new Error("Weather information is unavailable.");
        }

        displayWeather(
            cityData.name,
            cityData.country,
            weatherData.current
        );

    } catch (error) {

        if (error instanceof TypeError) {
            throw new Error("Network error. Please check your internet connection and try again.");
        }

        throw error;
    }
}
function getWeatherIcon(code) {
    const icons = {
        0: "☀️",
        1: "🌤️",
        2: "⛅",
        3: "☁️",
        45: "🌫️",
        48: "🌫️",
        51: "🌧️",
        53: "🌧️",
        55: "🌧️",
        61: "🌧️",
        63: "🌧️",
        65: "🌧️",
        71: "❄️",
        73: "❄️",
        75: "❄️",
        80: "🌦️",
        81: "🌦️",
        82: "🌧️",
        95: "⛈️"
    };

    return icons[code] || "🌡️";
}

function displayWeather(city, country, current) {

    document.getElementById("city-name").textContent =
        city + ", " + country;

    document.getElementById("weather-icon").textContent =
        getWeatherIcon(current.weather_code);

    document.getElementById("temperature").textContent =
        Math.round(current.temperature_2m) + "°C";

    document.getElementById("weather-description").textContent =
        getWeatherDescription(current.weather_code);

    document.getElementById("humidity").textContent =
        "Humidity: " + current.relative_humidity_2m + "%";

    document.getElementById("wind-speed").textContent =
        "Wind Speed: " + current.wind_speed_10m + " km/h";

    document.getElementById("last-updated").textContent =
        "Last Updated: " + new Date().toLocaleString();

    weatherResult.style.display = "block";
}


weatherForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const city = cityInput.value.trim();

    errorMessage.textContent = "";
    weatherResult.style.display = "none";

    if (city === "") {
        errorMessage.textContent = "Please enter a city name.";
        return;
    }

    searchButton.disabled = true;
    searchButton.textContent = "Searching...";

    try {
        await getWeather(city);
    } catch (error) {
        errorMessage.textContent = error.message;
    } finally {
        searchButton.disabled = false;
        searchButton.textContent = "Search";
    }
});
