
// --- 1. Configuration & DOM Elements ---


const searchForm = document.getElementById('weather-search-form');
const cityInput = document.getElementById('city-input');
const cityDisplay = document.getElementById('city-display');
const loadingSpinner = document.getElementById('loading-spinner');
const weatherCards = document.getElementById('weather-cards');
const themeToggle = document.getElementById('theme-toggle');
const initialLoader = document.getElementById('initial-loader');

// Weather display elements
const tempBadge = document.getElementById('temp-badge');
const weatherDescText = document.getElementById('weather-desc-text');
const weatherIconDynamic = document.getElementById('weather-icon-dynamic');
const feelsLikeValue = document.getElementById('feels-like-value');
const humidityValue = document.getElementById('humidity-value');
const windSpeedValue = document.getElementById('wind-speed-value');
const cloudValue = document.getElementById('cloud-value');
const sunriseValue = document.getElementById('sunrise-value');
const sunsetValue = document.getElementById('sunset-value');

// State variables
let isCelsius = true;
let currentWeatherData = {};

// --- 2. Helper Functions ---

function celsiusToFahrenheit(celsius) {
    return (celsius * 9 / 5) + 32;
}

function unixToTime(unixTimestamp) {
    if (!unixTimestamp) return '--:--';
    const date = new Date(unixTimestamp * 1000);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// Update Temperature based on Unit Toggle
function updateTemperatureDisplay() {
    if (currentWeatherData.main) {
        const { temp, feels_like } = currentWeatherData.main;

        if (isCelsius) {
            tempBadge.textContent = `${temp.toFixed(1)}°C`;
            feelsLikeValue.textContent = `${feels_like.toFixed(1)}°C`;
        } else {
            tempBadge.textContent = `${celsiusToFahrenheit(temp).toFixed(1)}°F`;
            feelsLikeValue.textContent = `${celsiusToFahrenheit(feels_like).toFixed(1)}°F`;
        }
    }
}

// Update Icon based on Weather Condition
function updateWeatherIcon(data) {
    const condition = data.weather[0].main.toLowerCase();

    if (condition.includes('cloud')) {
        weatherIconDynamic.className = 'fas fa-cloud weather-main-icon';
    } else if (condition.includes('rain')) {
        weatherIconDynamic.className = 'fas fa-cloud-showers-heavy weather-main-icon';
    } else if (condition.includes('clear')) {
        weatherIconDynamic.className = 'fas fa-sun weather-main-icon';
    } else if (condition.includes('snow')) {
        weatherIconDynamic.className = 'fas fa-snowflake weather-main-icon';
    } else if (condition.includes('thunderstorm')) {
        weatherIconDynamic.className = 'fas fa-bolt weather-main-icon';
    } else {
        weatherIconDynamic.className = 'fas fa-smog weather-main-icon';
    }
}

// --- 3. Main Fetch Function ---

async function checkWeather(cityName) {
    try {
        // Show loading state
        loadingSpinner.style.display = 'block';
        weatherCards.style.opacity = '0.5';

        const apiURL = `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${API_KEY}&units=metric`;
        const response = await fetch(apiURL);
        const data = await response.json();

        if (response.ok) {
            currentWeatherData = data; // Store globally for unit conversion

            // Update UI
            cityDisplay.textContent = data.name;
            weatherDescText.textContent = data.weather[0].description;
            updateWeatherIcon(data);
            updateTemperatureDisplay();

            humidityValue.textContent = `${data.main.humidity}%`;
            cloudValue.textContent = `${data.clouds.all}%`;
            windSpeedValue.textContent = `${(data.wind.speed * 3.6).toFixed(1)} km/h`; // m/s to km/h
            sunriseValue.textContent = unixToTime(data.sys.sunrise);
            sunsetValue.textContent = unixToTime(data.sys.sunset);

            loadingSpinner.style.display = 'none';
            weatherCards.style.opacity = '1';

            // Close navbar on mobile after search
            if (window.innerWidth < 768) {
                const navbarCollapse = document.querySelector('.navbar-collapse');
                if (navbarCollapse.classList.contains('show')) {
                    const bsCollapse = new bootstrap.Collapse(navbarCollapse);
                    bsCollapse.hide();
                }
            }
        } else {
            alert("City not found. Please check spelling!");
            loadingSpinner.style.display = 'none';
            weatherCards.style.opacity = '1';
        }
    } catch (error) {
        console.error("Error:", error);
        alert("Network error. Please check your connection.");
        loadingSpinner.style.display = 'none';
        weatherCards.style.opacity = '1';
    }
}

// --- 4. Event Listeners ---

// Search Form
searchForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const city = cityInput.value.trim();
    if (city) {
        checkWeather(city);
        cityInput.value = '';
    }
});

// Theme Toggle
themeToggle.addEventListener('click', function () {
    document.body.classList.toggle('dark-theme');
    const isDark = document.body.classList.contains('dark-theme');
    themeToggle.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';

    // Update theme in localStorage
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
});

// Temperature Unit Toggle
tempBadge.addEventListener('click', function () {
    isCelsius = !isCelsius;
    updateTemperatureDisplay();
});

// Initial Load
window.onload = function () {
    // Load saved theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }

    // Hide loader after delay
    setTimeout(() => {
        initialLoader.style.opacity = '0';
        setTimeout(() => {
            initialLoader.style.display = 'none';
            checkWeather('Karachi'); // Default City
        }, 500);
    }, 2000);
};
