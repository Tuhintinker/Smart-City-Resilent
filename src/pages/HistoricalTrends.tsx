import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Wind, Droplets, Thermometer } from 'lucide-react';
import MetricCard from '../components/metricCard';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend,
  PointElement,
} from 'chart.js';

ChartJS.register(LineElement, CategoryScale, LinearScale, Title, Tooltip, Legend, PointElement);

const cities = [
  { name: 'Bengaluru', state: 'Karnataka', file: '/data/bengaluru.json' },
  { name: 'Mumbai', state: 'Maharashtra', file: '/data/mumbai.json' },
  { name: 'Delhi', state: 'Delhi', file: '/data/delhi.json' },
  { name: 'Chennai', state: 'Tamil Nadu', file: '/data/chennai.json' },
];

const EnvironmentalAnalytics = () => {
  const [selectedCity, setSelectedCity] = useState(cities[0]);
  const [airQuality, setAirQuality] = useState('Loading...');
  const [airChange, setAirChange] = useState('Fetching data...');
  const [temperature, setTemperature] = useState('Loading...');
  const [temperatureChange, setTemperatureChange] = useState('Fetching data...');
  const [windSpeed, setWindSpeed] = useState('Loading...');
  const [windChange, setWindChange] = useState('Fetching data...');
  const [historicalData, setHistoricalData] = useState<any[]>([]);

  // Fetch JSON historical data
  useEffect(() => {
    fetch(selectedCity.file)
      .then(res => res.json())
      .then(json => {
        const filteredData = json.filter((entry: any) => entry.City === selectedCity.name);
        setHistoricalData(filteredData);

        if (filteredData.length > 0) {
          const latest = filteredData[filteredData.length - 1];
          setAirQuality(`${latest.AQI} AQI`);
          setAirChange(latest.AQI <= 50 ? 'Good Air Quality' : latest.AQI <= 100 ? 'Moderate Air Quality' : 'Poor Air Quality');
          setTemperature(`${latest["Temperature (°C)"]}°C`);
          setTemperatureChange(latest["Temperature (°C)"] > 30 ? 'Above normal' : latest["Temperature (°C)"] < 15 ? 'Below average' : 'Within normal range');
          setWindSpeed(`${latest["Wind Speed (m/s)"]} m/s`);
          setWindChange(latest["Wind Speed (m/s)"] > 5 ? 'High wind speeds' : latest["Wind Speed (m/s)"] < 2 ? 'Calm wind conditions' : 'Moderate wind');
        } else {
          setAirQuality('N/A');
          setAirChange('No data available');
          setTemperature('N/A');
          setTemperatureChange('No data available');
          setWindSpeed('N/A');
          setWindChange('No data available');
        }
      });
  }, [selectedCity]);

  const chartData = {
    labels: historicalData.map(entry => entry.Date),
    datasets: [
      {
        label: 'Air Quality (AQI)',
        data: historicalData.map(entry => parseFloat(entry.AQI)),
        borderColor: 'rgb(75, 192, 192)',
        fill: false,
      },
      {
        label: 'Temperature (°C)',
        data: historicalData.map(entry => parseFloat(entry["Temperature (°C)"])),
        borderColor: 'rgb(255, 99, 132)',
        fill: false,
      },
      {
        label: 'Wind Speed (m/s)',
        data: historicalData.map(entry => parseFloat(entry["Wind Speed (m/s)"])),
        borderColor: 'rgb(153, 102, 255)',
        fill: false,
      },
    ],
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Environmental Analytics</h1>
        <p className="mt-1 text-sm text-gray-500">Real-time environmental metrics</p>

        <div className="mt-4">
          <label htmlFor="city" className="text-sm font-medium text-gray-700 mr-2">Select City:</label>
          <select
            id="city"
            className="p-2 border border-gray-300 rounded-md"
            value={selectedCity.name}
            onChange={e => {
              const city = cities.find(c => c.name === e.target.value);
              if (city) setSelectedCity(city);
            }}
          >
            {cities.map(city => <option key={city.name} value={city.name}>{city.name}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title={`Air Quality in ${selectedCity.name}`} value={airQuality} change={airChange} icon={Wind} />
        <MetricCard title="Water Quality" value="95%" change="2.3% improvement" icon={Droplets} />
        <MetricCard title="Temperature" value={temperature} change={temperatureChange} icon={Thermometer} />
        <MetricCard title="Wind Speed" value={windSpeed} change={windChange} icon={Wind} />
      </div>

      <div className="chart-container mt-8">
        <h2 className="text-lg font-semibold text-gray-900">Historical Trends for {selectedCity.name}</h2>
        {historicalData.length > 0 ? (
          <Line data={chartData} options={{ responsive: true }} />
        ) : (
          <p className="text-gray-500 mt-4">No historical data available for this city.</p>
        )}
      </div>
    </motion.div>
  );
};

export default EnvironmentalAnalytics;
