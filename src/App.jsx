import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

function App() {
  const [count, setCount] = useState(0)
  const [city, setCity] = useState('')
  const [weather, setWeather] = useState({ current: null, daily: null })
  const [loading, setLoading] = useState(false)
  const [unit, setUnit] = useState('celsius')
  const [recentCities, setRecentCities] = useState(() => {
    const saved = localStorage.getItem('recentCities')
    return saved ? JSON.parse(saved) : []
  })

  const fetchWeather = async () => {
    setLoading(true)
    const response = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${city}`
    )
    const data = await response.json()
    const location = data.results?.[0]

    if (location) {
      const { latitude, longitude } = location
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&daily=temperature_2m_max,temperature_2m_min&timezone=auto`
      )
      const weatherData = await weatherResponse.json()
      setWeather({
        current: weatherData.current_weather,
        daily: weatherData.daily
      })

      // ✅ Save recent city
      setRecentCities((prev) => {
        const updated = [city, ...prev.filter((c) => c !== city)].slice(0, 5)
        localStorage.setItem('recentCities', JSON.stringify(updated))
        return updated
      })
    } else {
      setWeather({ current: null, daily: null })
    }

    setLoading(false)
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    })
  }

  const convertTemp = (temp) => {
    return unit === 'celsius' ? temp : ((temp * 9) / 5 + 32).toFixed(1)
  }

  const getWeatherIcon = () => {
    if (!weather.current) return null
    const temp = weather.current.temperature
    const wind = weather.current.windspeed
    if (temp >= 30) return '🔥'
    if (temp >= 20) return '☀️'
    if (temp >= 10) return '🌤️'
    if (temp >= 0) return '🌥️'
    if (temp < 0) return '❄️'
    if (wind > 30) return '🌬️'
    return '🌡️'
  }

  const getDailyIcon = (temp) => {
    if (temp >= 30) return '🔥'
    if (temp >= 20) return '☀️'
    if (temp >= 10) return '🌤️'
    if (temp >= 0) return '🌥️'
    return '❄️'
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-6 space-y-8">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-bold mb-4 text-center">Weather Now 🌤️</h1>

        {/* Recent Searches */}
        {recentCities.length > 0 && (
          <div className="mb-4 text-center">
            <p className="font-semibold mb-2">Recent Searches:</p>
            <div className="flex flex-wrap justify-center gap-2">
              {recentCities.map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    setCity(c)
                    fetchWeather()
                  }}
                  className="bg-gray-200 hover:bg-gray-300 text-black px-3 py-1 rounded"
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Search Input */}
        <div className="flex gap-2 mb-4 justify-center">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Enter city name"
            className="px-4 py-2 border rounded w-64"
          />
          <button
            onClick={fetchWeather}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
          >
            Search
          </button>
        </div>

        {/* Unit Toggle */}
        <div className="mb-4 text-center">
          <button
            onClick={() => setUnit(unit === 'celsius' ? 'fahrenheit' : 'celsius')}
            className="bg-gray-300 hover:bg-gray-400 text-black px-3 py-1 rounded"
          >
            Show in {unit === 'celsius' ? '°F' : '°C'}
          </button>
        </div>

        {/* Loading Message */}
        {loading && (
          <p className="text-blue-500 text-center font-semibold mb-4">Loading weather data...</p>
        )}

        {/* Current Weather */}
        {weather.current ? (
          <div className="bg-white shadow-md rounded p-4 text-center">
            <h2 className="text-xl font-semibold mb-2">Current Weather</h2>
            <div className="text-4xl mb-2">{getWeatherIcon()}</div>
            <p>Temperature: {convertTemp(weather.current.temperature)}°{unit === 'celsius' ? 'C' : 'F'}</p>
            <p>Wind Speed: {weather.current.windspeed} km/h</p>
          </div>
        ) : (
          city && !loading && (
            <p className="text-red-500 text-center">No weather data found.</p>
          )
        )}

        {/* 7-Day Forecast */}
        {weather.daily && (
          <div className="mt-6">
            <h3 className="text-lg font-semibold mb-2 text-center">7-Day Forecast</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {weather.daily.time.map((date, index) => (
                <div key={date} className="bg-white p-4 rounded shadow text-center">
                  <div className="text-2xl mb-2">
                    {getDailyIcon(weather.daily.temperature_2m_max[index])}
                  </div>
                  <p className="font-medium">{formatDate(date)}</p>
                  <p>High: {convertTemp(weather.daily.temperature_2m_max[index])}°{unit === 'celsius' ? 'C' : 'F'}</p>
                  <p>Low: {convertTemp(weather.daily.temperature_2m_min[index])}°{unit === 'celsius' ? 'C' : 'F'}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App








