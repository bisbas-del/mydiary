import { useState, useEffect, useCallback } from 'react';

const Weather = () => {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [city, setCity] = useState('서울'); // 기본 도시

  const getWeatherIcon = (weatherCode) => {
    // Open-Meteo weather code 기반 아이콘
    if (weatherCode === 0) return '☀️'; // Clear sky
    if (weatherCode <= 3) return '🌤️'; // Partly cloudy
    if (weatherCode <= 48) return '☁️'; // Foggy
    if (weatherCode <= 67) return '🌧️'; // Rain
    if (weatherCode <= 77) return '❄️'; // Snow
    if (weatherCode <= 82) return '🌦️'; // Rain showers
    if (weatherCode <= 86) return '❄️'; // Snow showers
    if (weatherCode <= 99) return '⛈️'; // Thunderstorm
    return '🌤️';
  };

  const getWeatherDescription = (weatherCode) => {
    if (weatherCode === 0) return '맑음';
    if (weatherCode <= 3) return '약간 흐림';
    if (weatherCode <= 48) return '안개';
    if (weatherCode <= 67) return '비';
    if (weatherCode <= 77) return '눈';
    if (weatherCode <= 82) return '소나기';
    if (weatherCode <= 86) return '눈 소나기';
    if (weatherCode <= 99) return '천둥번개';
    return '흐림';
  };

  const fetchWeatherByCity = useCallback(async (cityName) => {
    try {
      setLoading(true);
      setError(null);
      
      // 도시명으로 좌표 가져오기 (Open-Meteo Geocoding API)
      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=ko&format=json`
      );
      
      if (!geoResponse.ok) throw new Error('도시 정보를 찾을 수 없습니다');
      
      const geoData = await geoResponse.json();
      
      if (!geoData.results || geoData.results.length === 0) {
        throw new Error('도시를 찾을 수 없습니다');
      }

      const { latitude, longitude, name, country } = geoData.results[0];

      // 날씨 정보 가져오기 (Open-Meteo Weather API - API 키 불필요)
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=Asia%2FSeoul`
      );

      if (!weatherResponse.ok) throw new Error('날씨 정보를 가져올 수 없습니다');

      const weatherData = await weatherResponse.json();
      const current = weatherData.current;

      setWeather({
        temp: Math.round(current.temperature_2m),
        description: getWeatherDescription(current.weather_code),
        icon: getWeatherIcon(current.weather_code),
        city: name,
        country: country,
        humidity: current.relative_humidity_2m,
        windSpeed: Math.round(current.wind_speed_10m * 10) / 10
      });
      setLoading(false);
      setError(null);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        // 먼저 사용자 위치를 시도
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            async (position) => {
              const { latitude, longitude } = position.coords;
              
              try {
                // 좌표로 날씨 정보 가져오기
                const weatherResponse = await fetch(
                  `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=Asia%2FSeoul`
                );

                if (!weatherResponse.ok) throw new Error('날씨 정보를 가져올 수 없습니다');

                const weatherData = await weatherResponse.json();
                const current = weatherData.current;

                // 좌표로 도시명 가져오기 (역 지오코딩)
                const geoResponse = await fetch(
                  `https://geocoding-api.open-meteo.com/v1/search?latitude=${latitude}&longitude=${longitude}&count=1&language=ko&format=json`
                );
                
                let cityName = '현재 위치';
                if (geoResponse.ok) {
                  const geoData = await geoResponse.json();
                  if (geoData.results && geoData.results.length > 0) {
                    cityName = geoData.results[0].name;
                  }
                }

                setWeather({
                  temp: Math.round(current.temperature_2m),
                  description: getWeatherDescription(current.weather_code),
                  icon: getWeatherIcon(current.weather_code),
                  city: cityName,
                  humidity: current.relative_humidity_2m,
                  windSpeed: Math.round(current.wind_speed_10m * 10) / 10
                });
                setLoading(false);
                setError(null);
              } catch (err) {
                // 위치 기반 실패 시 기본 도시로 폴백
                await fetchWeatherByCity(city);
              }
            },
            async () => {
              // 위치 접근 거부 시 기본 도시 사용
              await fetchWeatherByCity(city);
            },
            { timeout: 5000 }
          );
        } else {
          // 위치 서비스 미지원 시 기본 도시 사용
          await fetchWeatherByCity(city);
        }
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchWeather();
  }, [fetchWeatherByCity]);

  const handleCityChange = useCallback((e) => {
    if (e.key === 'Enter' && e.target.value.trim()) {
      const cityName = e.target.value.trim();
      setCity(cityName);
      fetchWeatherByCity(cityName);
    }
  }, [fetchWeatherByCity]);

  const handleSearchClick = useCallback(() => {
    const input = document.querySelector('input[placeholder*="도시"]');
    if (input && input.value.trim()) {
      const cityName = input.value.trim();
      setCity(cityName);
      fetchWeatherByCity(cityName);
    }
  }, [fetchWeatherByCity]);

  if (loading) {
    return (
      <div className="neumorphism-extruded rounded-3xl p-5 sm:p-6">
        <div className="animate-pulse flex items-center gap-4">
          <div className="h-12 w-12 rounded-full bg-[#e0e0e0]" />
          <div className="flex-1">
            <div className="h-5 bg-[#e0e0e0] rounded w-20 mb-2" />
            <div className="h-4 bg-[#e0e0e0] rounded w-28" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="neumorphism-extruded rounded-3xl p-5 sm:p-6">
        <h2 className="text-[17px] font-semibold text-[#333333] mb-2">날씨</h2>
        <p className="text-[15px] text-[#666666] mb-3">{error}</p>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="도시명 입력 (예: 서울)"
            onKeyPress={handleCityChange}
            className="neumorphism-debossed-sm flex-1 rounded-2xl px-4 py-2.5 text-[15px] text-[#333333] placeholder:text-[#666666] focus:outline-none"
          />
          <button onClick={handleSearchClick} className="neumorphism-extruded-sm rounded-full px-4 py-2 text-[#333333] text-sm font-medium">
            검색
          </button>
        </div>
      </div>
    );
  }

  if (!weather) {
    return null;
  }

  return (
    <div className="neumorphism-extruded rounded-3xl p-5 sm:p-6">
      <div className="flex items-start justify-between mb-4">
        <h2 className="text-[17px] font-semibold text-[#333333]">날씨</h2>
        <span className="text-3xl">{weather.icon}</span>
      </div>
      <div className="mb-4">
        <div className="text-4xl sm:text-5xl font-semibold tabular-nums text-[#333333]">
          {weather.temp}°
        </div>
        <div className="text-[15px] text-[#666666] mt-0.5">{weather.description}</div>
        <div className="text-[13px] text-[#666666] mt-1">
          {weather.city}
          {weather.country && `, ${weather.country}`}
        </div>
      </div>
      <div className="flex gap-4 text-[13px] text-[#666666] mb-4">
        <span>습도 {weather.humidity}%</span>
        <span>풍속 {weather.windSpeed}m/s</span>
      </div>
      <div className="pt-3">
        <input
          type="text"
          placeholder="다른 도시 검색"
          onKeyPress={handleCityChange}
          className="neumorphism-debossed-sm w-full rounded-2xl px-4 py-2.5 text-[15px] text-[#333333] placeholder:text-[#666666] focus:outline-none"
        />
      </div>
    </div>
  );
};

export default Weather;
