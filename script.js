let currentTempC = 0;
let currentFeelsC = 0;

function toggleTheme(){
    document.body.classList.toggle('dark');
}

setInterval(() => {
    document.getElementById('time').innerHTML =
    '🕒 ' + new Date().toLocaleString();
}, 1000);

async function fetchWeather(query){

    let result = document.getElementById('result');
    let forecastDiv = document.getElementById('forecast');

    result.innerHTML = '⏳ Loading...';

    try{

        let response = await fetch(
            `https://wttr.in/${query}?format=j1`
        );

        let data = await response.json();

        let current = data.current_condition[0];

        currentTempC = parseFloat(current.temp_C);
        currentFeelsC = parseFloat(current.FeelsLikeC);

        let area =
        data.nearest_area[0].areaName[0].value;

        let country =
        data.nearest_area[0].country[0].value;

        let astro =
        data.weather[0].astronomy[0];

        result.innerHTML =
        `
        <h2>${area}, ${country}</h2>

        <img src="${current.weatherIconUrl[0].value}">

        <h3>${current.weatherDesc[0].value}</h3>

        <div class="weather-grid">

            <div class="box">
                🌡<br>
                <span id="tempValue">${current.temp_C}°C</span><br>
                Temp
            </div>

            <div class="box">
                🥵<br>
                <span id="feelsValue">${current.FeelsLikeC}°C</span><br>
                Feels
            </div>

            <div class="box">
                💧<br>${current.humidity}%<br>Humidity
            </div>

            <div class="box">
                🌬<br>${current.windspeedKmph}<br>Wind
            </div>

            <div class="box">
                ⚙<br>${current.pressure}<br>Pressure
            </div>

            <div class="box">
                ☀<br>${current.uvIndex}<br>UV
            </div>

            <div class="box">
                🌅<br>${astro.sunrise}<br>Sunrise
            </div>

            <div class="box">
                🌇<br>${astro.sunset}<br>Sunset
            </div>

            <div class="box">
                👀<br>${current.visibility} km<br>Visibility
            </div>

        </div>
        `;

        forecastDiv.innerHTML =
        '<h3>📅 3-Day Forecast</h3>' +
        '<div class="forecast-grid">' +

        data.weather.slice(0,3).map(day => `
            <div class="forecast-box">
                <b>${day.date}</b><br>
                🌡 ${day.avgtempC}°C<br>
                ☁ ${day.hourly[0].weatherDesc[0].value}
            </div>
        `).join('')

        + '</div>';

    }
    catch(error){

        result.innerHTML =
        '❌ Failed to load weather data';

        console.log(error);
    }
}

function getWeather(){

    let city =
    document.getElementById('city').value.trim();

    if(city){
        fetchWeather(city);
    }
}

function getLocationWeather(){

    navigator.geolocation.getCurrentPosition(pos => {

        fetchWeather(
            pos.coords.latitude +
            ',' +
            pos.coords.longitude
        );

    });
}

function voiceSearch(){

    const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

    if(!SpeechRecognition){
        alert('Voice search not supported');
        return;
    }

    const recog =
    new SpeechRecognition();

    recog.start();

    recog.onresult = (e) => {

        document.getElementById('city').value =
        e.results[0][0].transcript;

        getWeather();
    };
}

document.getElementById('city')
.addEventListener('keypress', e => {

    if(e.key === 'Enter'){
        getWeather();
    }

});

/* ==========================
   WEATHER MAP
========================== */

let map;
let weatherLayer;

function initMap(){

    const mapDiv =
    document.getElementById('map');

    if(!mapDiv) return;

    map =
    L.map('map').setView([20.59,78.96],5);

    L.tileLayer(
        'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        {
            attribution:'© OpenStreetMap'
        }
    ).addTo(map);

    changeLayer();
}

function changeLayer(){

    if(!map) return;

    let layer =
    document.getElementById("layerSelect").value;

    if(weatherLayer){
        map.removeLayer(weatherLayer);
    }

    weatherLayer =
    L.tileLayer(
        `https://tile.openweathermap.org/map/${layer}/{z}/{x}/{y}.png?appid=679de373d0b60ad37acb7ba445671234`,
        {
            opacity:0.7
        }
    ).addTo(map);
}

window.addEventListener(
'load',
initMap
);

/* ==========================
   SCREENSHOT
========================== */

function saveWeatherCard(){

    html2canvas(
        document.querySelector(".card")
    ).then(canvas => {

        let link =
        document.createElement("a");

        link.download =
        "weather-report.png";

        link.href =
        canvas.toDataURL();

        link.click();

    });
}

/* ==========================
   CELSIUS / FAHRENHEIT
========================== */

const toggle =
document.getElementById("unitToggle");

if(toggle){

toggle.addEventListener(
"change",
function(){

    let temp =
    document.getElementById("tempValue");

    let feels =
    document.getElementById("feelsValue");

    if(!temp || !feels){
        return;
    }

    if(this.checked){

        let tempF =
        (currentTempC * 9/5) + 32;

        let feelsF =
        (currentFeelsC * 9/5) + 32;

        temp.innerHTML =
        tempF.toFixed(1) + "°F";

        feels.innerHTML =
        feelsF.toFixed(1) + "°F";
    }
    else{

        temp.innerHTML =
        currentTempC + "°C";

        feels.innerHTML =
        currentFeelsC + "°C";
    }

});
}