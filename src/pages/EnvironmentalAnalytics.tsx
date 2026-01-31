import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Wind, 
  Droplets, 
  Thermometer, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle,
  Eye,
  Zap,
  Cloud,
  Sun,
  Leaf,
  Activity,
  BarChart3,
  Calendar,
  MapPin,
  Gauge
} from 'lucide-react';
import MetricCard from '../components/metricCard';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend,
  PointElement,
  BarElement,
  ArcElement,
} from 'chart.js';

ChartJS.register(LineElement, CategoryScale, LinearScale, Title, Tooltip, Legend, PointElement, BarElement, ArcElement);

// Enhanced city data with comprehensive environmental metrics
const cities = [
  { 
    id: 1,
    name: 'Bengaluru', 
    state: 'Karnataka',
    coordinates: { lat: 12.9716, lng: 77.5946 },
    climate: 'tropical_savanna',
    population: 12639000,
    area: 741,
    greenCover: 20.3,
    majorPollutants: ['PM2.5', 'NO2', 'O3'],
    seasonalFactors: ['monsoon', 'tech_hub_traffic', 'construction']
  },
  { 
    id: 2,
    name: 'Mumbai', 
    state: 'Maharashtra',
    coordinates: { lat: 19.0760, lng: 72.8777 },
    climate: 'tropical_wet',
    population: 20411000,
    area: 603,
    greenCover: 15.8,
    majorPollutants: ['PM10', 'SO2', 'NO2'],
    seasonalFactors: ['coastal_winds', 'industrial_emissions', 'vehicle_density']
  },
  { 
    id: 3,
    name: 'Delhi', 
    state: 'Delhi',
    coordinates: { lat: 28.6139, lng: 77.2090 },
    climate: 'humid_subtropical',
    population: 32941000,
    area: 1484,
    greenCover: 23.6,
    majorPollutants: ['PM2.5', 'PM10', 'NO2', 'SO2'],
    seasonalFactors: ['winter_smog', 'crop_burning', 'dust_storms']
  },
  { 
    id: 4,
    name: 'Chennai', 
    state: 'Tamil Nadu',
    coordinates: { lat: 13.0827, lng: 80.2707 },
    climate: 'tropical_wet_dry',
    population: 11503000,
    area: 426,
    greenCover: 18.2,
    majorPollutants: ['PM10', 'NO2', 'O3'],
    seasonalFactors: ['sea_breeze', 'industrial_corridor', 'thermal_power']
  }
];

// Enhanced historical and prediction data
const generateCityEnvironmentalData = (cityName: string) => {
  const baseData = {
    Bengaluru: { baseAQI: 55, baseTemp: 27, baseWind: 2.8, baseHumidity: 65, baseUV: 6 },
    Mumbai: { baseAQI: 65, baseTemp: 30, baseWind: 3.5, baseHumidity: 75, baseUV: 8 },
    Delhi: { baseAQI: 85, baseTemp: 32, baseWind: 2.2, baseHumidity: 60, baseUV: 7 },
    Chennai: { baseAQI: 52, baseTemp: 29, baseWind: 3.0, baseHumidity: 70, baseUV: 9 }
  }[cityName] || { baseAQI: 60, baseTemp: 28, baseWind: 3.0, baseHumidity: 65, baseUV: 7 };

  // Generate 30 days of historical data
  const historical = [];
  for (let i = 29; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    const seasonalVariation = Math.sin((date.getMonth() / 12) * 2 * Math.PI) * 10;
    const randomVariation = (Math.random() - 0.5) * 20;
    
    historical.push({
      date: date.toISOString().split('T')[0],
      aqi: Math.max(0, Math.round(baseData.baseAQI + seasonalVariation + randomVariation)),
      temperature: Math.round((baseData.baseTemp + seasonalVariation * 0.3 + randomVariation * 0.2) * 10) / 10,
      windSpeed: Math.max(0, Math.round((baseData.baseWind + randomVariation * 0.1) * 10) / 10),
      humidity: Math.max(0, Math.min(100, Math.round(baseData.baseHumidity + randomVariation * 0.3))),
      uvIndex: Math.max(0, Math.round(baseData.baseUV + randomVariation * 0.1)),
      visibility: Math.max(1, Math.round(10 + randomVariation * 0.2)),
      pressure: Math.round(1013 + randomVariation * 0.5)
    });
  }

  // Generate 7 days of future predictions
  const predictions = [];
  for (let i = 1; i <= 7; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    
    const trend = i * 0.5; // Slight improvement trend
    const uncertainty = Math.random() * 10;
    
    predictions.push({
      date: date.toISOString().split('T')[0],
      aqi: Math.max(0, Math.round(baseData.baseAQI - trend + uncertainty)),
      temperature: Math.round((baseData.baseTemp + uncertainty * 0.1) * 10) / 10,
      windSpeed: Math.max(0, Math.round((baseData.baseWind + uncertainty * 0.05) * 10) / 10),
      humidity: Math.max(0, Math.min(100, Math.round(baseData.baseHumidity + uncertainty * 0.2))),
      uvIndex: Math.max(0, Math.round(baseData.baseUV + uncertainty * 0.05)),
      confidence: Math.max(60, Math.round(95 - i * 5)) // Decreasing confidence over time
    });
  }

  return { historical, predictions };
};

const EnvironmentalAnalytics = () => {
  const [selectedCity, setSelectedCity] = useState(cities[0]);
  const [environmentalData, setEnvironmentalData] = useState(generateCityEnvironmentalData(cities[0].name));
  const [activeView, setActiveView] = useState('overview');
  const [selectedMetric, setSelectedMetric] = useState('aqi');

  // Update data when city changes
  useEffect(() => {
    setEnvironmentalData(generateCityEnvironmentalData(selectedCity.name));
  }, [selectedCity]);

  // Get current metrics from latest historical data
  const currentData = environmentalData.historical[environmentalData.historical.length - 1];
  const previousData = environmentalData.historical[environmentalData.historical.length - 2];

  // Calculate trends
  const getAQIStatus = (aqi: number) => {
    if (aqi <= 50) return { status: 'Good', color: '#22c55e', icon: Leaf };
    if (aqi <= 100) return { status: 'Moderate', color: '#eab308', icon: AlertTriangle };
    if (aqi <= 150) return { status: 'Unhealthy for Sensitive', color: '#f97316', icon: AlertTriangle };
    return { status: 'Unhealthy', color: '#ef4444', icon: AlertTriangle };
  };

  const getTrend = (current: number, previous: number) => {
    const diff = current - previous;
    if (Math.abs(diff) < 1) return { icon: Activity, text: 'Stable', color: '#6b7280' };
    return diff > 0 
      ? { icon: TrendingUp, text: `+${diff.toFixed(1)}`, color: '#ef4444' }
      : { icon: TrendingDown, text: `${diff.toFixed(1)}`, color: '#22c55e' };
  };

  // Chart data preparation
  const historicalChartData = {
    labels: environmentalData.historical.slice(-14).map(d => new Date(d.date).toLocaleDateString()),
    datasets: [
      {
        label: 'AQI',
        data: environmentalData.historical.slice(-14).map(d => d.aqi),
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        fill: true,
        tension: 0.4
      },
      {
        label: 'Temperature (°C)',
        data: environmentalData.historical.slice(-14).map(d => d.temperature),
        borderColor: '#f97316',
        backgroundColor: 'rgba(249, 115, 22, 0.1)',
        fill: true,
        tension: 0.4,
        yAxisID: 'y1'
      }
    ]
  };

  const predictionChartData = {
    labels: environmentalData.predictions.map(d => new Date(d.date).toLocaleDateString()),
    datasets: [
      {
        label: 'Predicted AQI',
        data: environmentalData.predictions.map(d => d.aqi),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderDash: [5, 5],
        fill: true,
        tension: 0.4
      },
      {
        label: 'Confidence %',
        data: environmentalData.predictions.map(d => d.confidence),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4,
        yAxisID: 'y1'
      }
    ]
  };

  const pollutantData = {
    labels: selectedCity.majorPollutants,
    datasets: [{
      data: selectedCity.majorPollutants.map(() => Math.random() * 100),
      backgroundColor: ['#ef4444', '#f97316', '#eab308', '#22c55e'],
      borderWidth: 0
    }]
  };

  const aqiStatus = getAQIStatus(currentData.aqi);
  const tempTrend = getTrend(currentData.temperature, previousData.temperature);
  const aqiTrend = getTrend(currentData.aqi, previousData.aqi);
  const windTrend = getTrend(currentData.windSpeed, previousData.windSpeed);

  return (
    <div style={{ padding: '20px', maxWidth: '1400px', margin: '0 auto', backgroundColor: '#f8fafc' }}>
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ marginBottom: '2rem' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h1 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '2rem', color: '#1f2937' }}>
            <Activity size={32} />
            Environmental Analytics
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <MapPin size={20} color="#6b7280" />
            <select
              value={selectedCity.name}
              onChange={e => {
                const city = cities.find(c => c.name === e.target.value);
                if (city) setSelectedCity(city);
              }}
              style={{
                padding: '10px 16px',
                fontSize: '16px',
                border: '2px solid #e5e7eb',
                borderRadius: '12px',
                backgroundColor: '#ffffff',
                minWidth: '200px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
            >
              {cities.map(city => (
                <option key={city.id} value={city.name}>
                  {city.name}, {city.state}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* City Info */}
        <div style={{ 
          backgroundColor: '#ffffff', 
          padding: '20px', 
          borderRadius: '16px', 
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
          marginBottom: '2rem'
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div>
              <h3 style={{ margin: '0 0 0.5rem 0', color: '#374151' }}>Population</h3>
              <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', color: '#1f2937' }}>
                {(selectedCity.population / 1000000).toFixed(1)}M
              </p>
            </div>
            <div>
              <h3 style={{ margin: '0 0 0.5rem 0', color: '#374151' }}>Green Cover</h3>
              <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', color: '#22c55e' }}>
                {selectedCity.greenCover}%
              </p>
            </div>
            <div>
              <h3 style={{ margin: '0 0 0.5rem 0', color: '#374151' }}>Climate</h3>
              <p style={{ margin: 0, fontSize: '1.2rem', color: '#6b7280', textTransform: 'capitalize' }}>
                {selectedCity.climate.replace('_', ' ')}
              </p>
            </div>
            <div>
              <h3 style={{ margin: '0 0 0.5rem 0', color: '#374151' }}>Major Pollutants</h3>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {selectedCity.majorPollutants.map(pollutant => (
                  <span key={pollutant} style={{
                    padding: '4px 8px',
                    backgroundColor: '#fef2f2',
                    color: '#dc2626',
                    borderRadius: '6px',
                    fontSize: '0.875rem',
                    fontWeight: '500'
                  }}>
                    {pollutant}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* View Toggle */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        {[
          { id: 'overview', name: 'Overview', icon: Eye },
          { id: 'trends', name: 'Historical Trends', icon: BarChart3 },
          { id: 'predictions', name: 'Future Predictions', icon: TrendingUp },
          { id: 'analysis', name: 'Detailed Analysis', icon: Gauge }
        ].map(view => (
          <button
            key={view.id}
            onClick={() => setActiveView(view.id)}
            style={{
              padding: '12px 20px',
              border: activeView === view.id ? '2px solid #3b82f6' : '2px solid #e5e7eb',
              borderRadius: '12px',
              backgroundColor: activeView === view.id ? '#eff6ff' : '#ffffff',
              color: activeView === view.id ? '#3b82f6' : '#6b7280',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontWeight: '500',
              transition: 'all 0.2s'
            }}
          >
            <view.icon size={18} />
            {view.name}
          </button>
        ))}
      </div>

      {/* Current Metrics */}
      {activeView === 'overview' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: '2rem' }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
            <MetricCard
              icon={aqiStatus.icon}
              title="Air Quality Index"
              value={`${currentData.aqi} AQI`}
              change={`${aqiStatus.status} • ${aqiTrend.text}`}
            />
            <MetricCard
              icon={Thermometer}
              title="Temperature"
              value={`${currentData.temperature}°C`}
              change={`${tempTrend.text} from yesterday`}
            />
            <MetricCard
              icon={Wind}
              title="Wind Speed"
              value={`${currentData.windSpeed} m/s`}
              change={`${windTrend.text} from yesterday`}
            />
            <MetricCard
              icon={Droplets}
              title="Humidity"
              value={`${currentData.humidity}%`}
              change={`${currentData.humidity > 70 ? 'High' : currentData.humidity < 40 ? 'Low' : 'Normal'} levels`}
            />
            <MetricCard
              icon={Sun}
              title="UV Index"
              value={`${currentData.uvIndex}`}
              change={`${currentData.uvIndex > 7 ? 'High exposure' : currentData.uvIndex > 3 ? 'Moderate' : 'Low'}`}
            />
            <MetricCard
              icon={Eye}
              title="Visibility"
              value={`${currentData.visibility} km`}
              change={`${currentData.visibility > 8 ? 'Clear' : currentData.visibility > 5 ? 'Moderate' : 'Poor'} visibility`}
            />
          </div>
        </motion.div>
      )}

      {/* Historical Trends */}
      {activeView === 'trends' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ 
            backgroundColor: '#ffffff', 
            padding: '24px', 
            borderRadius: '16px', 
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            marginBottom: '2rem'
          }}
        >
          <h3 style={{ margin: '0 0 1.5rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BarChart3 size={24} />
            14-Day Historical Trends
          </h3>
          <Line 
            data={historicalChartData}
            options={{
              responsive: true,
              scales: {
                y: { beginAtZero: true, title: { display: true, text: 'AQI' } },
                y1: { type: 'linear', display: true, position: 'right', title: { display: true, text: 'Temperature (°C)' } }
              },
              plugins: {
                legend: { position: 'top' },
                tooltip: { mode: 'index', intersect: false }
              }
            }}
          />
        </motion.div>
      )}

      {/* Future Predictions */}
      {activeView === 'predictions' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div style={{ 
            backgroundColor: '#ffffff', 
            padding: '24px', 
            borderRadius: '16px', 
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            marginBottom: '2rem'
          }}>
            <h3 style={{ margin: '0 0 1.5rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={24} />
              7-Day Environmental Predictions
            </h3>
            <Line 
              data={predictionChartData}
              options={{
                responsive: true,
                scales: {
                  y: { beginAtZero: true, title: { display: true, text: 'AQI' } },
                  y1: { type: 'linear', display: true, position: 'right', title: { display: true, text: 'Confidence %' } }
                },
                plugins: {
                  legend: { position: 'top' },
                  tooltip: { mode: 'index', intersect: false }
                }
              }}
            />
          </div>

          {/* Prediction Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            {environmentalData.predictions.slice(0, 3).map((pred, index) => (
              <div key={index} style={{
                backgroundColor: '#ffffff',
                padding: '20px',
                borderRadius: '12px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                textAlign: 'center'
              }}>
                <Calendar size={24} style={{ margin: '0 auto 0.5rem', color: '#3b82f6' }} />
                <h4 style={{ margin: '0 0 0.5rem 0', color: '#374151' }}>
                  {new Date(pred.date).toLocaleDateString()}
                </h4>
                <p style={{ margin: '0 0 0.5rem 0', fontSize: '1.5rem', fontWeight: 'bold', color: getAQIStatus(pred.aqi).color }}>
                  {pred.aqi} AQI
                </p>
                <p style={{ margin: 0, fontSize: '0.875rem', color: '#6b7280' }}>
                  {pred.confidence}% confidence
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Detailed Analysis */}
      {activeView === 'analysis' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
            {/* Pollutant Breakdown */}
            <div style={{ 
              backgroundColor: '#ffffff', 
              padding: '24px', 
              borderRadius: '16px', 
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}>
              <h3 style={{ margin: '0 0 1.5rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Zap size={24} />
                Pollutant Distribution
              </h3>
              <Doughnut 
                data={pollutantData}
                options={{
                  responsive: true,
                  plugins: {
                    legend: { position: 'bottom' }
                  }
                }}
              />
            </div>

            {/* Seasonal Factors */}
            <div style={{ 
              backgroundColor: '#ffffff', 
              padding: '24px', 
              borderRadius: '16px', 
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}>
              <h3 style={{ margin: '0 0 1.5rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Cloud size={24} />
                Seasonal Factors
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {selectedCity.seasonalFactors.map((factor, index) => (
                  <div key={index} style={{
                    padding: '12px',
                    backgroundColor: '#f3f4f6',
                    borderRadius: '8px',
                    textTransform: 'capitalize'
                  }}>
                    {factor.replace('_', ' ')}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default EnvironmentalAnalytics;
