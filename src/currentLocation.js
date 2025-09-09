import React from "react";
import apiKeys from "./apiKeys";
import Clock from "react-live-clock";
import Forcast from "./forcast";
import loader from "./images/WeatherIcons.gif";
import ReactAnimatedWeather from "react-animated-weather";

const dateBuilder = (d) => {
  const months = [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December"
  ];
  const days = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
};

const defaults = {
  color: "white",
  size: 112,
  animate: true,
};

class Weather extends React.Component {
  state = {
    lat: undefined,
    lon: undefined,
    temperatureC: undefined,
    temperatureF: undefined,
    city: undefined,
    country: undefined,
    humidity: undefined,
    main: undefined,
    icon: "CLEAR_DAY",
    errorMsg: undefined,
    loading: true,
  };

  componentDidMount() {
    if (navigator.geolocation) {
      this.getPosition()
        .then((position) => {
          this.getWeather(position.coords.latitude, position.coords.longitude);
        })
        .catch(() => {
          // Default location if geolocation denied
          this.getWeather(28.67, 77.22);
          alert(
            "Location disabled. Using default location for weather data."
          );
        });
    } else {
      alert("Geolocation not available");
      this.getWeather(28.67, 77.22);
    }

    // Refresh weather every 10 minutes
    this.timerID = setInterval(() => {
      if (this.state.lat && this.state.lon) {
        this.getWeather(this.state.lat, this.state.lon);
      }
    }, 600000);
  }

  componentWillUnmount() {
    clearInterval(this.timerID);
  }

  getPosition = (options) => {
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, options);
    });
  };

  getWeather = async (lat, lon) => {
    try {
     const api_call = await fetch(
  `${apiKeys.base}?lat=${lat}&lon=${lon}&exclude=minutely,hourly,alerts&units=metric&appid=${apiKeys.key}`
);
const data = await api_call.json();


      // Check API response
      if (!data || !data.main || !data.weather) {
        this.setState({ errorMsg: "Unable to fetch weather data", loading: false });
        return;
      }

      // Update state safely
      this.setState(
        {
          lat,
          lon,
          city: data.name,
          country: data.sys?.country,
          temperatureC: Math.round(data.main.temp),
          temperatureF: Math.round(data.main.temp * 1.8 + 32),
          humidity: data.main.humidity,
          main: data.weather[0].main,
          loading: false,
          errorMsg: undefined,
        },
        () => {
          // Set weather icon
          const main = this.state.main;
          const iconMap = {
            Haze: "CLEAR_DAY",
            Clouds: "CLOUDY",
            Rain: "RAIN",
            Snow: "SNOW",
            Dust: "WIND",
            Drizzle: "SLEET",
            Fog: "FOG",
            Smoke: "FOG",
            Tornado: "WIND",
          };
          this.setState({ icon: iconMap[main] || "CLEAR_DAY" });
        }
      );
    } catch (err) {
      console.error(err);
      this.setState({ errorMsg: "Error fetching weather data", loading: false });
    }
  };

  render() {
    const { loading, errorMsg, temperatureC, city, country, main, icon, humidity } = this.state;

    if (loading) {
      return (
        <div className="text-center">
          <img src={loader} style={{ width: "50%", WebkitUserDrag: "none" }} alt="loading"/>
          <h3 style={{ color: "white", fontSize: "22px", fontWeight: "600" }}>Detecting your location...</h3>
        </div>
      );
    }

    if (errorMsg) {
      return <h3 style={{ color: "red", textAlign: "center" }}>{errorMsg}</h3>;
    }

    return (
      <div className="city text-center text-white">
        <div className="title mb-4">
          <h2>{city}</h2>
          <h3>{country}</h3>
        </div>

        <ReactAnimatedWeather icon={icon} color={defaults.color} size={defaults.size} animate={defaults.animate} />
        <p>{main}</p>

        <div className="date-time mt-4">
          <div className="dmy">
            <div className="current-time"><Clock format="HH:mm:ss" interval={1000} ticking={true} /></div>
            <div className="current-date">{dateBuilder(new Date())}</div>
          </div>
          <div className="temperature text-3xl mt-2">
            {temperatureC}° <span>C</span>
          </div>
          <div className="humidity mt-2">Humidity: {humidity}%</div>
        </div>

        <Forcast icon={icon} weather={main} />
      </div>
    );
  }
}

export default Weather;
