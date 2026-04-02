import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Cloud, Droplets, Wind, MapPin, Sun, CloudRain, Loader2 } from "lucide-react";

interface WeatherData {
  temp: number;
  humidity: number;
  windSpeed: number;
  description: string;
  city: string;
  icon: string;
}

const WeatherWidget = () => {
  const { t } = useLanguage();
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`
          );
          const data = await res.json();

          // Reverse geocode for city name
          let city = "Your Location";
          try {
            const geoRes = await fetch(
              `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
            );
            const geoData = await geoRes.json();
            city = geoData.address?.city || geoData.address?.town || geoData.address?.village || "Your Location";
          } catch {}

          const weatherCode = data.current.weather_code;
          let description = "Clear";
          if (weatherCode >= 1 && weatherCode <= 3) description = "Cloudy";
          else if (weatherCode >= 51 && weatherCode <= 67) description = "Rainy";
          else if (weatherCode >= 71 && weatherCode <= 77) description = "Snowy";
          else if (weatherCode >= 80 && weatherCode <= 82) description = "Showers";
          else if (weatherCode >= 95) description = "Thunderstorm";

          setWeather({
            temp: Math.round(data.current.temperature_2m),
            humidity: data.current.relative_humidity_2m,
            windSpeed: Math.round(data.current.wind_speed_10m),
            description,
            city,
            icon: weatherCode <= 3 ? "sun" : "rain",
          });
        } catch {
          setError("Failed to fetch weather");
        }
        setLoading(false);
      },
      () => {
        setError("Location access denied");
        setLoading(false);
      }
    );
  }, []);

  if (loading) {
    return (
      <div className="bg-card rounded-2xl p-6 shadow-[var(--card-shadow)]">
        <div className="flex items-center gap-3 text-muted-foreground">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>{t("detectLocation")}</span>
        </div>
      </div>
    );
  }

  if (error || !weather) {
    return (
      <div className="bg-card rounded-2xl p-6 shadow-[var(--card-shadow)]">
        <p className="text-muted-foreground text-sm">{error || "Unable to load weather"}</p>
      </div>
    );
  }

  const WeatherIcon = weather.icon === "sun" ? Sun : CloudRain;

  return (
    <div className="bg-gradient-to-br from-primary/10 to-secondary/10 rounded-2xl p-6 shadow-[var(--card-shadow)]">
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
        <MapPin className="w-4 h-4" />
        <span>{weather.city}</span>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <div className="text-4xl font-heading font-bold text-foreground">
            {weather.temp}°C
          </div>
          <p className="text-muted-foreground mt-1">{weather.description}</p>
        </div>
        <WeatherIcon className="w-16 h-16 text-secondary" />
      </div>

      <div className="flex gap-6 mt-4 pt-4 border-t border-border">
        <div className="flex items-center gap-2 text-sm">
          <Droplets className="w-4 h-4 text-primary" />
          <span className="text-muted-foreground">{t("humidity")}: {weather.humidity}%</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Wind className="w-4 h-4 text-primary" />
          <span className="text-muted-foreground">{t("wind")}: {weather.windSpeed} km/h</span>
        </div>
      </div>
    </div>
  );
};

export default WeatherWidget;
