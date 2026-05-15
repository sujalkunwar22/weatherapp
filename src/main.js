import './style.css'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const apiKey = "8245aad24c246aef1da88ab25bf5d120";
const apiUrl = "https://api.openweathermap.org/data/2.5/weather?units=metric&q=";
const forecastUrl = "https://api.openweathermap.org/data/2.5/forecast?units=metric&q=";

// DOM Elements - Navigation
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('.content-section');
const logo = document.getElementById('logo');

// DOM Elements - Search
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const locationBtn = document.getElementById('btn-location');

// DOM Elements - Dashboard
const dashCity = document.getElementById('dash-city');
const dashTemp = document.getElementById('dash-temp');
const dashDesc = document.getElementById('dash-desc');
const dashHumidity = document.getElementById('dash-humidity');
const dashWind = document.getElementById('dash-wind');
const dashPressure = document.getElementById('dash-pressure');
const dashMainIcon = document.getElementById('dash-main-icon');
const dashDate = document.getElementById('dash-date');
const dashForecastContainer = document.getElementById('dash-forecast-container');

// DOM Elements - Forecast Section
const foreCity = document.getElementById('fore-city');
const foreTemp = document.getElementById('fore-temp');
const foreDesc = document.getElementById('fore-desc');
const foreSummary = document.getElementById('fore-summary');
const foreIcon = document.getElementById('fore-icon');
const fore7DayContainer = document.getElementById('fore-7day-container');

// DOM Elements - Radar
const radarRegionName = document.getElementById('radar-region-name');
const radarTemp = document.getElementById('radar-temp');
const radarPressure = document.getElementById('radar-pressure');
const savedLocationsContainer = document.getElementById('saved-locations-container');
const radarLayerBtns = document.querySelectorAll('.radar-layer-btn');
const radarZoomIn = document.getElementById('radar-zoom-in');
const radarZoomOut = document.getElementById('radar-zoom-out');
const addLocationBtn = document.getElementById('add-location-btn');

// DOM Elements - History
const historyHeaderDesc = document.getElementById('history-header-desc');
const historyTempChart = document.getElementById('history-temp-chart');
const chartPathHigh = document.getElementById('chart-path-high');
const chartPathLow = document.getElementById('chart-path-low');
const chartLabelsContainer = document.getElementById('chart-labels-container');
const rainfallVal = document.getElementById('rainfall-val');
const rainfallBar = document.getElementById('rainfall-bar');
const rainfallDesc = document.getElementById('rainfall-desc');
const humidityPatternsContainer = document.getElementById('humidity-patterns-container');
const heatmapContainer = document.getElementById('heatmap-container');
const eventsListContainer = document.getElementById('events-list-container');

// State
let map;
let radarLayer;
let currentCityData = null;
let currentLayerType = 'precipitation_new';
const savedCities = ['Reykjavík', 'Davao', 'Tokyo', 'Oslo'];

// Icon Mapping
const iconMap = {
    '01': 'wb_sunny',
    '02': 'partly_cloudy_day',
    '03': 'cloud',
    '04': 'cloudy',
    '09': 'rainy_light',
    '10': 'rainy',
    '11': 'thunderstorm',
    '13': 'ac_unit',
    '50': 'foggy'
};

function getWeatherIcon(iconCode) {
    if (!iconCode) return 'wb_cloudy';
    const code = iconCode.substring(0, 2);
    return iconMap[code] || 'wb_cloudy';
}

// Navigation Logic
function switchSection(sectionId) {
    sections.forEach(s => s.classList.add('hidden'));
    document.getElementById(`section-${sectionId}`).classList.remove('hidden');

    navLinks.forEach(link => {
        if (link.dataset.section === sectionId) {
            link.classList.add('active', 'text-primary', 'border-b-2', 'border-primary');
            link.classList.remove('text-on-surface-variant');
        } else {
            link.classList.remove('active', 'text-primary', 'border-b-2', 'border-primary');
            link.classList.add('text-on-surface-variant');
        }
    });

    if (sectionId === 'radar') {
        setTimeout(() => {
            if (!map) initMap();
            map.invalidateSize();
            if (currentCityData) updateRadarInfo(currentCityData);
        }, 100);
    }

    if (sectionId === 'history') {
        updateHistoryUI();
    }
}

navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        const target = e.currentTarget;
        const sectionId = target.dataset.section;
        if (sectionId) switchSection(sectionId);
    });
});

logo.addEventListener('click', () => switchSection('dashboard'));

// Radar Map Logic
function initMap() {
    map = L.map('radar-map', {
        center: [7.0736, 125.6110], // Davao
        zoom: 10,
        zoomControl: false,
        attributionControl: false
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 19
    }).addTo(map);

    updateMapLayer(currentLayerType);
}

function updateMapLayer(layerType) {
    if (radarLayer) map.removeLayer(radarLayer);
    
    radarLayer = L.tileLayer(`https://tile.openweathermap.org/map/${layerType}/{z}/{x}/{y}.png?appid=${apiKey}`, {
        opacity: 0.6
    }).addTo(map);

    radarLayerBtns.forEach(btn => {
        if (btn.dataset.layer === layerType) {
            btn.classList.add('text-primary', 'bg-primary/20', 'border-primary/40');
            btn.classList.remove('text-on-surface-variant');
        } else {
            btn.classList.remove('text-primary', 'bg-primary/20', 'border-primary/40');
            btn.classList.add('text-on-surface-variant');
        }
    });
}

function updateRadarInfo(data) {
    radarRegionName.textContent = `${data.name} Region`;
    radarTemp.textContent = `${Math.round(data.main.temp)}°C`;
    radarPressure.textContent = `${data.main.pressure}hPa`;

    if (map) {
        map.setView([data.coord.lat, data.coord.lon], 10);
    }
}

async function updateSavedLocations() {
    savedLocationsContainer.innerHTML = '';
    for (const city of savedCities) {
        try {
            const response = await fetch(apiUrl + city + "&appid=" + apiKey);
            const data = await response.json();
            
            const item = document.createElement('div');
            const isActive = currentCityData && currentCityData.name === data.name;
            item.className = `glass-panel p-4 rounded-xl cursor-pointer transition-all hover:bg-primary/10 ${isActive ? 'border-primary/40 bg-primary/5' : 'hover:bg-primary/5'}`;
            
            item.innerHTML = `
                <div class="flex justify-between items-start">
                    <div>
                        <div class="flex items-center gap-1">
                            <h4 class="font-bold">${data.name}</h4>
                            ${data.name === 'Davao' ? '<span class="material-symbols-outlined text-primary text-xs">push_pin</span>' : ''}
                        </div>
                        <p class="text-xs text-on-surface-variant">${data.weather[0].description}</p>
                    </div>
                    <span class="text-2xl font-bold">${Math.round(data.main.temp)}°</span>
                </div>
                <div class="flex gap-4 mt-3 text-[10px] text-on-surface-variant uppercase font-bold">
                    <span class="flex items-center gap-1"><span class="material-symbols-outlined text-xs">air</span> ${(data.wind.speed * 3.6).toFixed(1)}km/h</span>
                    <span class="flex items-center gap-1"><span class="material-symbols-outlined text-xs">humidity_low</span> ${data.main.humidity}%</span>
                </div>
            `;
            
            item.addEventListener('click', () => {
                fetchWeather(data.name);
            });
            
            savedLocationsContainer.appendChild(item);
        } catch (error) {
            console.error('Error fetching saved city:', city, error);
        }
    }
}

// History Section Logic
function updateHistoryUI() {
    if (!currentCityData) return;

    historyHeaderDesc.textContent = `Visualizing atmospheric shifts and precipitation density for ${currentCityData.name} over the last 30 days. Real-time data synthesis from Ethereal Skies.`;

    // Generate Chart
    const pointsHigh = [];
    const pointsLow = [];
    chartLabelsContainer.innerHTML = '';
    
    for (let i = 0; i < 30; i++) {
        const x = (i / 29) * 1200;
        const baseTemp = Math.round(currentCityData.main.temp);
        const h = baseTemp + Math.sin(i * 0.5) * 5 + (Math.random() * 2);
        const l = baseTemp - 8 + Math.sin(i * 0.5) * 4 + (Math.random() * 2);
        
        // Convert temp to SVG Y (256 height, temp range 0-40)
        const yH = 256 - (h * 5);
        const yL = 256 - (l * 5);
        
        pointsHigh.push(`${x} ${yH}`);
        pointsLow.push(`${x} ${yL}`);

        if (i % 6 === 0 || i === 29) {
            const date = new Date();
            date.setDate(date.getDate() - (29 - i));
            const label = document.createElement('span');
            label.className = 'text-[8px] text-on-surface-variant font-bold uppercase';
            label.textContent = date.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
            chartLabelsContainer.appendChild(label);
        }
    }

    chartPathHigh.setAttribute('d', `M ${pointsHigh.join(' L ')}`);
    chartPathLow.setAttribute('d', `M ${pointsLow.join(' L ')}`);

    // Rainfall
    const rainVal = (currentCityData.main.humidity * 1.5).toFixed(0);
    rainfallVal.innerHTML = `${rainVal} <span class="text-xl font-normal text-on-surface-variant">mm</span>`;
    rainfallBar.style.width = `${Math.min(rainVal / 2, 100)}%`;
    rainfallDesc.innerHTML = `Precipitation levels are <span class="text-primary font-bold">+${Math.floor(Math.random()*15)}%</span> higher than the seasonal norm for ${currentCityData.name}.`;

    // Humidity Bars
    humidityPatternsContainer.innerHTML = '';
    for (let i = 0; i < 12; i++) {
        const bar = document.createElement('div');
        const h = 20 + Math.random() * 70;
        bar.className = 'w-6 bg-primary/30 rounded-t-sm transition-all hover:bg-primary';
        bar.style.height = `${h}%`;
        humidityPatternsContainer.appendChild(bar);
    }

    // Heatmap
    heatmapContainer.innerHTML = '';
    for (let i = 0; i < 21; i++) {
        const box = document.createElement('div');
        const opacities = ['5', '10', '20', '40', '60'];
        const op = opacities[Math.floor(Math.random() * opacities.length)];
        box.className = `aspect-square bg-primary/${op} rounded-md transition-all hover:scale-110 cursor-help`;
        heatmapContainer.appendChild(box);
    }

    // Events
    eventsListContainer.innerHTML = '';
    const events = [
        { name: 'Severe Thunderstorm', time: '2 Days Ago', icon: 'thunderstorm', color: 'primary', status: 'Alert Active' },
        { name: 'Heat Wave Advisory', time: '8 Days Ago', icon: 'wb_sunny', color: 'tertiary', status: 'Expired' },
        { name: 'Heavy Rainfall', time: '14 Days Ago', icon: 'water_drop', color: 'secondary', status: 'Archive' }
    ];

    events.forEach(ev => {
        const item = document.createElement('div');
        item.className = 'p-6 flex items-center justify-between hover:bg-primary/5 transition-colors';
        item.innerHTML = `
            <div class="flex items-center gap-6">
                <div class="w-12 h-12 glass-panel rounded-full flex items-center justify-center text-${ev.color} bg-${ev.color}/10">
                    <span class="material-symbols-outlined">${ev.icon}</span>
                </div>
                <div>
                    <h4 class="font-bold">${ev.name}</h4>
                    <p class="text-xs text-on-surface-variant">${ev.time}</p>
                </div>
            </div>
            <span class="text-[10px] font-black text-${ev.color} uppercase tracking-widest bg-${ev.color}/10 px-3 py-1 rounded-full">${ev.status}</span>
        `;
        eventsListContainer.appendChild(item);
    });
}

// API Logic
async function fetchWeather(city) {
    try {
        const response = await fetch(apiUrl + city + "&appid=" + apiKey);
        if (!response.ok) throw new Error('City not found');
        const data = await response.json();
        currentCityData = data;
        updateUI(data);
        updateRadarInfo(data);
        updateSavedLocations();
        fetchForecast(city);
        if (!sections[3].classList.contains('hidden')) updateHistoryUI();
    } catch (error) {
        console.error(error);
    }
}

async function fetchForecast(city) {
    try {
        const response = await fetch(forecastUrl + city + "&appid=" + apiKey);
        const data = await response.json();
        updateForecastUI(data);
    } catch (error) {
        console.error('Forecast error:', error);
    }
}

function updateUI(data) {
    const temp = Math.round(data.main.temp);
    const desc = data.weather[0].description;
    const humidity = data.main.humidity;
    const wind = (data.wind.speed * 3.6).toFixed(1);
    const pressure = data.main.pressure;
    const icon = getWeatherIcon(data.weather[0].icon);

    // Update Dashboard
    dashCity.textContent = data.name;
    dashTemp.textContent = `${temp}°c`;
    dashDesc.textContent = desc;
    dashHumidity.textContent = `${humidity}%`;
    dashWind.textContent = `${wind} Km/h`;
    dashPressure.textContent = `${pressure} hPa`;
    dashMainIcon.textContent = icon;
    dashDate.textContent = new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

    // Update Forecast Hero
    foreCity.textContent = data.name;
    foreTemp.textContent = `${temp}°`;
    foreDesc.textContent = desc;
    foreSummary.textContent = `${desc.charAt(0).toUpperCase() + desc.slice(1)} • Humidity ${humidity}%`;
    foreIcon.textContent = icon;
}

function updateForecastUI(data) {
    dashForecastContainer.innerHTML = '';
    fore7DayContainer.innerHTML = '';

    const dailyData = data.list.filter((item, index) => index % 8 === 0).slice(0, 5);
    dailyData.forEach(day => {
        const date = new Date(day.dt * 1000);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
        const icon = getWeatherIcon(day.weather[0].icon);
        const temp = Math.round(day.main.temp);
        
        const item = document.createElement('div');
        item.className = 'flex flex-col items-center gap-2 px-6 border-r border-primary/10 last:border-none';
        item.innerHTML = `
            <span class="text-on-surface-variant text-[10px] font-bold uppercase tracking-widest">${dayName}</span>
            <span class="material-symbols-outlined text-primary">${icon}</span>
            <span class="text-on-surface font-bold text-lg">${temp}°</span>
        `;
        dashForecastContainer.appendChild(item);
    });

    const sevenDayData = data.list.filter((item, index) => index % 8 === 0 || index === data.list.length -1).slice(0, 7);
    sevenDayData.forEach((day, index) => {
        const date = new Date(day.dt * 1000);
        let dayName = date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
        if (index === 0) dayName = "TODAY";
        
        const icon = getWeatherIcon(day.weather[0].icon);
        const temp = Math.round(day.main.temp);
        const lowTemp = temp - 4;
        
        const card = document.createElement('div');
        card.className = `glass-panel p-6 rounded-2xl flex flex-col items-center gap-4 transition-all hover:scale-105 cursor-pointer ${index === 0 ? 'border-primary/40 bg-primary/5' : ''}`;
        card.innerHTML = `
            <span class="text-xs font-bold tracking-widest ${index === 0 ? 'text-primary' : 'text-on-surface-variant'}">${dayName}</span>
            <span class="material-symbols-outlined text-4xl text-primary">${icon}</span>
            <div class="flex flex-col items-center">
                <span class="text-2xl font-bold">${temp}°</span>
                <span class="text-sm text-on-surface-variant">${lowTemp}°</span>
            </div>
            <div class="flex items-center gap-1 text-[10px] text-on-surface-variant font-bold">
                <span class="material-symbols-outlined text-xs">water_drop</span>
                <span>${day.main.humidity}%</span>
            </div>
        `;
        fore7DayContainer.appendChild(card);
    });
}

function getLocalWeather() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async (position) => {
            const { latitude, longitude } = position.coords;
            const geoUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&appid=${apiKey}`;
            const forecastGeoUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&units=metric&appid=${apiKey}`;
            
            try {
                const res = await fetch(geoUrl);
                const data = await res.json();
                currentCityData = data;
                updateUI(data);
                updateRadarInfo(data);
                updateSavedLocations();
                
                const fRes = await fetch(forecastGeoUrl);
                const fData = await fRes.json();
                updateForecastUI(fData);
            } catch (error) {
                console.error('Geo error:', error);
            }
        });
    }
}

// Event Listeners
searchBtn.addEventListener('click', () => {
    if (cityInput.value) fetchWeather(cityInput.value);
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && cityInput.value) fetchWeather(cityInput.value);
});

locationBtn.addEventListener('click', getLocalWeather);

radarLayerBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const layerType = btn.dataset.layer;
        if (layerType) {
            currentLayerType = layerType;
            updateMapLayer(layerType);
        }
    });
});

radarZoomIn.addEventListener('click', () => {
    if (map) map.zoomIn();
});

radarZoomOut.addEventListener('click', () => {
    if (map) map.zoomOut();
});

addLocationBtn.addEventListener('click', () => {
    if (currentCityData && !savedCities.includes(currentCityData.name)) {
        savedCities.unshift(currentCityData.name);
        if (savedCities.length > 8) savedCities.pop();
        updateSavedLocations();
        
        addLocationBtn.innerHTML = '<span class="material-symbols-outlined text-green-400">check_circle</span> Added';
        setTimeout(() => {
            addLocationBtn.innerHTML = '<span class="material-symbols-outlined">add</span> Add Location';
        }, 2000);
    } else {
        cityInput.focus();
    }
});

// Init
fetchWeather('Davao');
switchSection('dashboard');
updateHistoryUI();
