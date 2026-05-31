"use client";

import { useEffect, useState } from "react";

export default function Home() {
  const [weather, setWeather] = useState(null);
  const [daily, setDaily] = useState(null);
  const [loading, setLoading] = useState(true);

  const [bg, setBg] = useState("");
  const [prevBg, setPrevBg] = useState("");
  const [fade, setFade] = useState(true);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    async function fetchWeather() {
      const lat = 44.4056;
      const lon = 8.9463;

      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto&windspeed_unit=kmh&temperature_unit=celsius`
      );

      const data = await res.json();

      setWeather(data.current_weather);
      setDaily(data.daily);

      const newBg = getWeatherScene(data.current_weather);

      setPrevBg(bg);
      setBg(newBg);

      setFade(false);
      setTimeout(() => setFade(true), 50);

      setLoading(false);
    }

    fetchWeather();
  }, []);
  useEffect(() => {
  const handler = (e) => {
    e.preventDefault();
    setDeferredPrompt(e);
  };

  window.addEventListener("beforeinstallprompt", handler);

  if (window.matchMedia("(display-mode: standalone)").matches) {
    setIsInstalled(true);
  }

  return () => {
    window.removeEventListener("beforeinstallprompt", handler);
  };
}, []);

  const isNight = () => {
    const hour = new Date().getHours();
    return hour >= 21 || hour < 6;
  };

  const whiteText = "#ffffff";

  function headerColor() {
    return isNight() ? "#A9D6FF" : "#0B2A5B"; // light blue night / deep blue day
  }

  function getWeatherText(code) {
    if (code === 0) return "Clear sky";
    if (code <= 2) return "Partly clear";
    if (code === 3) return "Cloudy";
    if (code >= 45 && code <= 48) return "Fog";
    if (code >= 51 && code <= 67) return "Rain";
    if (code >= 71 && code <= 77) return "Snow";
    return "Unknown";
  }

  function getWeatherIcon(code) {
    if (code === 0) return "☀️";
    if (code <= 2) return "🌤";
    if (code === 3) return "☁️";
    if (code >= 45 && code <= 48) return "🌫";
    if (code >= 51 && code <= 67) return "🌧";
    if (code >= 71 && code <= 77) return "❄️";
    return "❓";
  }

  function getWeatherScene(w) {
    const night = isNight();
    const code = w.weathercode;
    const wind = w.windspeed;

    if (code >= 71 && code <= 77) {
      return night
        ? "/weather_scenes/snow_night.png"
        : "/weather_scenes/snow_day.png";
    }

    if ((code >= 51 && code <= 67) || wind >= 18) {
      return night
        ? "/weather_scenes/windy_night.png"
        : "/weather_scenes/windy_day.png";
    }

    if (code === 3 || code === 2) {
      return night
        ? "/weather_scenes/cloudy_night.png"
        : "/weather_scenes/cloudy_day.png";
    }

    return night
      ? "/weather_scenes/sunny_night.png"
      : "/weather_scenes/sunny_day.png";
  }

  const words = [
    { pl: "dom", tr: "ev" },
    { pl: "woda", tr: "su" },
    { pl: "morze", tr: "deniz" },
    { pl: "wiatr", tr: "rüzgar" },
    { pl: "słońce", tr: "güneş" },
  ];

  const todayWord =
    words[(new Date().getFullYear() + new Date().getDate()) % words.length];

  const todayDate = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

function installApp() {
  if (!deferredPrompt) return;

  deferredPrompt.prompt();

  deferredPrompt.userChoice.then(() => {
    setDeferredPrompt(null);
  });
}

  if (loading) return <p style={{ color: "#fff" }}>Loading...</p>;

  return (
    <div style={styles.wrapper}>

      {/* BACKGROUND */}
      <div
        style={{
          ...styles.bgLayer,
          backgroundImage: `url(${prevBg})`,
          opacity: fade ? 0 : 1,
        }}
      />
      <div
        style={{
          ...styles.bgLayer,
          backgroundImage: `url(${bg})`,
          opacity: fade ? 1 : 0,
        }}
      />

      {/* HERO */}
      <div style={styles.hero}>
        <div style={styles.topLeft}>
          <div style={styles.glassCard}>

            <div style={{ fontSize: 12, color: headerColor() }}>
              Beaver Weather · Genova
            </div>

            <div style={{ fontSize: 11, opacity: 0.8, color: headerColor() }}>
              {todayDate}
            </div>

            <div style={{ fontSize: 44, marginTop: 6, color: headerColor() }}>
              {Math.round(weather.temperature)}°
            </div>

            <div style={{ color: headerColor() }}>
              {getWeatherIcon(weather.weathercode)}{" "}
              {getWeatherText(weather.weathercode)}
            </div>

            <div style={{ color: headerColor() }}>
              💨 {weather.windspeed} km/h
            </div>

{!isInstalled && (
  <button
    onClick={installApp}
    style={{
      marginTop: 12,
      width: "100%",
      padding: "8px",
      border: "none",
      borderRadius: 10,
      cursor: "pointer",
      background: "rgba(255,255,255,0.18)",
      color: headerColor(),
      fontWeight: "bold",
      backdropFilter: "blur(8px)",
    }}
  >
    Add Me to Home Screen 
  </button>
)}
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div style={styles.content}>

        <div style={styles.wordFrame}>
          <div>🍀</div>

          <div style={{ textAlign: "center", flex: 1, color: whiteText }}>
            <h3 style={{ margin: 0 }}>Word of the Day</h3>
            <p style={{ marginTop: 10 }}>
              <b>{todayWord.pl}</b> — {todayWord.tr}
            </p>
          </div>

          <div>🍀</div>
        </div>

        {daily?.time && (
          <div style={styles.forecast}>
            {daily.time.slice(0, 5).map((day, i) => (
              <div key={i} style={styles.dayCard}>
                <p style={{ fontSize: 11, color: whiteText }}>
                  {new Date(day).toLocaleDateString("en-US", {
                    weekday: "short",
                  })}
                </p>

                <p style={{ fontSize: 18 }}>
                  {getWeatherIcon(daily.weathercode[i])}
                </p>

                <p style={{ fontSize: 11, color: whiteText }}>
                  {Math.round(daily.temperature_2m_max[i])}°
                </p>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

/* STYLES */
const styles = {
  wrapper: {
    width: "100vw",
    minHeight: "100vh",
    position: "relative",
    fontFamily: "Arial",
    overflowX: "hidden",
  },

  bgLayer: {
    position: "fixed",
    inset: 0,
    backgroundSize: "cover",
    backgroundPosition: "center",
    transition: "opacity 1.2s ease-in-out",
    zIndex: -3,
  },

  hero: {
    height: "65vh",
    position: "relative",
  },

  topLeft: {
    position: "absolute",
    top: 20,
    left: 20,
  },

  glassCard: {
    padding: 16,
    borderRadius: 18,
    background: "rgba(255,255,255,0.10)",
    backdropFilter: "blur(14px)",
    width: 180,
  },

  content: {
    paddingTop: "55vh",
    paddingBottom: 60,

    background:
      "linear-gradient(to bottom, rgba(10,25,60,0) 0%, rgba(10,25,60,0.12) 30%, rgba(10,25,60,0.55) 60%, #0a193c 100%)",
  },

  wordFrame: {
    margin: "0 auto",
    width: 320,
    padding: 16,
    borderRadius: 18,
    background: "rgba(255,255,255,0.14)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    backdropFilter: "blur(10px)",
  },

  forecast: {
    marginTop: 30,
    display: "flex",
    justifyContent: "center",
    gap: 10,
  },

  dayCard: {
    background: "rgba(255,255,255,0.14)",
    padding: 10,
    borderRadius: 12,
    width: 60,
    textAlign: "center",
    backdropFilter: "blur(10px)",
  },
};