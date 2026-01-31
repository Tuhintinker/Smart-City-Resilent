import React, { useState, useEffect } from 'react';
import MetricCard from '../components/metricCard';
import { TreePine, Map, Ruler, Settings, Eye, BarChart3 } from 'lucide-react';

// Enhanced city data with coordinates and greenery zones
const cities = [
  {
    id: 1,
    name: 'Bengaluru',
    state: 'Karnataka',
    totalAcres: 130.2,
    coveragePercent: 20.3,
    trees: 16000,
    coordinates: { lat: 12.9716, lng: 77.5946 },
    greeneryZones: [
      { id: 1, name: 'Cubbon Park', density: 85, area: 300, type: 'park', lat: 12.9762, lng: 77.5929 },
      { id: 2, name: 'Lalbagh Gardens', density: 90, area: 240, type: 'botanical', lat: 12.9507, lng: 77.5848 },
      { id: 3, name: 'Bannerghatta', density: 75, area: 104, type: 'forest', lat: 12.7993, lng: 77.5772 },
      { id: 4, name: 'Ulsoor Lake Park', density: 60, area: 50, type: 'lake_park', lat: 12.9813, lng: 77.6081 },
      { id: 5, name: 'Sankey Tank', density: 70, area: 37, type: 'tank_park', lat: 13.0067, lng: 77.5667 }
    ]
  },
  {
    id: 2,
    name: 'Mumbai',
    state: 'Maharashtra',
    totalAcres: 89.5,
    coveragePercent: 15.8,
    trees: 12500,
    coordinates: { lat: 19.0760, lng: 72.8777 },
    greeneryZones: [
      { id: 1, name: 'Sanjay Gandhi National Park', density: 95, area: 87, type: 'national_park', lat: 19.2147, lng: 72.9101 },
      { id: 2, name: 'Hanging Gardens', density: 80, area: 4, type: 'terrace_garden', lat: 18.9561, lng: 72.8056 },
      { id: 3, name: 'Shivaji Park', density: 65, area: 28, type: 'recreational', lat: 19.0297, lng: 72.8397 },
      { id: 4, name: 'Oval Maidan', density: 55, area: 22, type: 'sports_ground', lat: 18.9298, lng: 72.8267 }
    ]
  },
  {
    id: 3,
    name: 'Delhi',
    state: 'Delhi',
    totalAcres: 195.7,
    coveragePercent: 23.6,
    trees: 22000,
    coordinates: { lat: 28.6139, lng: 77.2090 },
    greeneryZones: [
      { id: 1, name: 'Lodhi Gardens', density: 88, area: 90, type: 'heritage_park', lat: 28.5918, lng: 77.2273 },
      { id: 2, name: 'India Gate Lawns', density: 70, area: 306, type: 'memorial_park', lat: 28.6129, lng: 77.2295 },
      { id: 3, name: 'Nehru Park', density: 75, area: 80, type: 'city_park', lat: 28.5821, lng: 77.2068 },
      { id: 4, name: 'Buddha Jayanti Park', density: 82, area: 423, type: 'ridge_forest', lat: 28.6692, lng: 77.1947 }
    ]
  }
];

// Heat map design types - city-specific options
const getHeatMapDesignsForCity = (cityName: string) => {
  const allDesigns = [
    { id: 'density', name: 'Density View', icon: BarChart3, description: 'Shows greenery density levels' },
    { id: 'coverage', name: 'Coverage View', icon: Map, description: 'Shows area coverage distribution' },
    { id: 'tree_count', name: 'Tree Distribution', icon: TreePine, description: 'Shows tree population density' },
    { id: 'zone_type', name: 'Zone Types', icon: Eye, description: 'Shows different types of green spaces' },
    { id: 'water_proximity', name: 'Water Proximity', icon: Map, description: 'Shows proximity to water bodies' },
    { id: 'heritage_zones', name: 'Heritage Zones', icon: Eye, description: 'Shows heritage and cultural green spaces' },
    { id: 'recreational', name: 'Recreation Focus', icon: BarChart3, description: 'Shows recreational green spaces' },
    { id: 'biodiversity', name: 'Biodiversity Index', icon: TreePine, description: 'Shows ecological diversity levels' }
  ];

  // City-specific design options
  switch (cityName.toLowerCase()) {
    case 'bengaluru':
      // Bangalore gets the original 4 options
      return allDesigns.slice(0, 4);
    
    case 'mumbai':
      // Mumbai gets different 4 options focusing on urban density and water proximity
      return [
        allDesigns[0], // density
        allDesigns[2], // tree_count
        allDesigns[4], // water_proximity
        allDesigns[6]  // recreational
      ];
    
    case 'delhi':
      // Delhi gets options focusing on heritage and biodiversity
      return [
        allDesigns[1], // coverage
        allDesigns[3], // zone_type
        allDesigns[5], // heritage_zones
        allDesigns[7]  // biodiversity
      ];
    
    default:
      // Default to original 4 options
      return allDesigns.slice(0, 4);
  }
};

// API Response interfaces
interface ApiResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

interface GreeneryZone {
  id: number;
  name: string;
  density: number;
  area: number;
  type: string;
  lat: number;
  lng: number;
}

interface CityData {
  id: number;
  name: string;
  state: string;
  totalAcres: number;
  coveragePercent: number;
  trees: number;
  coordinates: { lat: number; lng: number };
  greeneryZones: GreeneryZone[];
}

const GreenSpaceOptimizer = () => {
  const [selectedCity, setSelectedCity] = useState<CityData>(cities[0]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedHeatMapDesign, setSelectedHeatMapDesign] = useState(getHeatMapDesignsForCity(cities[0].name)[0]);
  const [showHeatMap, setShowHeatMap] = useState(true);

  // Get current city's heat map designs
  const currentHeatMapDesigns = getHeatMapDesignsForCity(selectedCity.name);

  // API Management Functions
  const apiManager = {
    baseUrl: 'http://localhost:8000',

    async makeRequest(endpoint: string, payload: any): Promise<ApiResponse> {
      console.log('Making API request to:', `${this.baseUrl}${endpoint}`);
      console.log('Payload:', payload);
      
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        credentials: 'include', // important for cookies/session auth
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error Response:', errorText);
        throw new Error(`API error: ${response.status} - ${response.statusText} - ${errorText}`);
      }

      const data = await response.json();
      console.log('API Response:', data);
      return data;
    },

    async getOptimizationSuggestions(city: CityData): Promise<string[]> {
      const prompt = `
        You are an expert urban planner analyzing ${city.name}, ${city.state}.
        
        Current Statistics:
        - Total Green Coverage: ${city.totalAcres} acres (${city.coveragePercent}%)
        - Tree Population: ${city.trees} trees
        - Green Zones: ${city.greeneryZones.length} major areas
        
        Top Green Spaces:
        ${city.greeneryZones.map(zone =>
        `- ${zone.name}: ${zone.density}% density, ${zone.area} acres, Type: ${zone.type}`
      ).join('\n')}
        
        Provide 5 specific, actionable green space optimization suggestions.
        Format as numbered list with clear titles and descriptions.
      `;

      const data = await this.makeRequest('/api/llm', {
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'user', content: prompt }],
      });

      const text = data.choices?.[0]?.message?.content || '';
      return text.split('\n').filter(line => line.trim() && /^\d+\./.test(line.trim()));
    }
  };

  // Update heat map design when city changes
  useEffect(() => {
    const newDesigns = getHeatMapDesignsForCity(selectedCity.name);
    // Reset to first design option for the new city
    setSelectedHeatMapDesign(newDesigns[0]);
  }, [selectedCity.name]);

  useEffect(() => {
    const fetchSuggestions = async () => {
      setLoading(true);
      setError(null);
      setSuggestions([]);

      try {
        const suggestions = await apiManager.getOptimizationSuggestions(selectedCity);
        setSuggestions(suggestions);
      } catch (err: any) {
        console.error('API Error:', err);
        setError(err.message || 'Failed to fetch suggestions');
        // Fallback to mock data
        setSuggestions([
          '1. Vertical Gardens: Install green walls on 50+ buildings to increase coverage by 15%',
          '2. Rooftop Gardens: Convert 200 rooftops into mini-gardens adding 25 acres',
          '3. Street Tree Corridors: Plant 5,000 trees along major roads for air quality',
          '4. Pocket Parks: Create 15 small parks in dense residential areas',
          '5. Green Parking: Implement permeable surfaces with integrated planters'
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchSuggestions();
  }, [selectedCity]);

  // Heat Map Component
  const HeatMapVisualization = () => {
    const getColorByDensity = (density: number) => {
      if (density >= 80) return '#22c55e'; // High density - green
      if (density >= 60) return '#84cc16'; // Medium-high - lime
      if (density >= 40) return '#eab308'; // Medium - yellow
      if (density >= 20) return '#f97316'; // Low-medium - orange
      return '#ef4444'; // Low - red
    };

    const getColorByType = (type: string) => {
      const typeColors: { [key: string]: string } = {
        'park': '#22c55e',
        'botanical': '#16a34a',
        'forest': '#15803d',
        'lake_park': '#0ea5e9',
        'tank_park': '#0284c7',
        'national_park': '#166534',
        'terrace_garden': '#65a30d',
        'recreational': '#84cc16',
        'sports_ground': '#a3a3a3',
        'heritage_park': '#dc2626',
        'memorial_park': '#7c2d12',
        'city_park': '#059669',
        'ridge_forest': '#064e3b'
      };
      return typeColors[type] || '#6b7280';
    };

    const renderHeatMapData = () => {
      switch (selectedHeatMapDesign.id) {
        case 'density':
          return selectedCity.greeneryZones.map(zone => ({
            ...zone,
            color: getColorByDensity(zone.density),
            value: zone.density,
            unit: '% density'
          }));
        case 'coverage':
          return selectedCity.greeneryZones.map(zone => ({
            ...zone,
            color: getColorByDensity((zone.area / selectedCity.totalAcres) * 100),
            value: zone.area,
            unit: 'acres'
          }));
        case 'tree_count':
          const estimatedTrees = (zone: GreeneryZone) => Math.round((zone.density / 100) * zone.area * 50);
          return selectedCity.greeneryZones.map(zone => ({
            ...zone,
            color: getColorByDensity(zone.density),
            value: estimatedTrees(zone),
            unit: 'trees'
          }));
        case 'zone_type':
          return selectedCity.greeneryZones.map(zone => ({
            ...zone,
            color: getColorByType(zone.type),
            value: zone.type.replace('_', ' '),
            unit: ''
          }));
        case 'water_proximity':
          // Mumbai-specific: Show proximity to water bodies
          return selectedCity.greeneryZones.map(zone => {
            const waterProximity = zone.type.includes('lake') || zone.type.includes('tank') ? 95 : 
                                 zone.name.toLowerCase().includes('marine') || zone.name.toLowerCase().includes('beach') ? 90 :
                                 Math.random() * 60 + 20; // Mock proximity score
            return {
              ...zone,
              color: getColorByDensity(waterProximity),
              value: Math.round(waterProximity),
              unit: '% water access'
            };
          });
        case 'heritage_zones':
          // Delhi-specific: Show heritage significance
          return selectedCity.greeneryZones.map(zone => {
            const heritageScore = zone.type.includes('heritage') || zone.type.includes('memorial') ? 95 :
                                zone.name.toLowerCase().includes('lodhi') || zone.name.toLowerCase().includes('india gate') ? 90 :
                                Math.random() * 50 + 30; // Mock heritage score
            return {
              ...zone,
              color: getColorByDensity(heritageScore),
              value: Math.round(heritageScore),
              unit: '% heritage value'
            };
          });
        case 'recreational':
          // Mumbai-specific: Show recreational facilities
          return selectedCity.greeneryZones.map(zone => {
            const recreationScore = zone.type.includes('recreational') || zone.type.includes('sports') ? 90 :
                                  zone.type.includes('park') ? 75 :
                                  Math.random() * 40 + 40; // Mock recreation score
            return {
              ...zone,
              color: getColorByDensity(recreationScore),
              value: Math.round(recreationScore),
              unit: '% recreation'
            };
          });
        case 'biodiversity':
          // Delhi-specific: Show biodiversity index
          return selectedCity.greeneryZones.map(zone => {
            const biodiversityScore = zone.type.includes('forest') || zone.type.includes('ridge') ? 95 :
                                    zone.type.includes('botanical') ? 85 :
                                    zone.density * 0.8 + Math.random() * 20; // Mock biodiversity
            return {
              ...zone,
              color: getColorByDensity(biodiversityScore),
              value: Math.round(biodiversityScore),
              unit: '% biodiversity'
            };
          });
        default:
          return selectedCity.greeneryZones.map(zone => ({
            ...zone,
            color: getColorByDensity(zone.density),
            value: zone.density,
            unit: '% density'
          }));
      }
    };

    const heatMapData = renderHeatMapData();

    return (
      <div style={{
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        padding: '20px',
        backgroundColor: '#f9fafb',
        marginBottom: '2rem'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <selectedHeatMapDesign.icon size={20} />
            {selectedHeatMapDesign.name} - {selectedCity.name}
          </h3>
          <button
            onClick={() => setShowHeatMap(!showHeatMap)}
            style={{
              padding: '8px 16px',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              backgroundColor: showHeatMap ? '#3b82f6' : '#ffffff',
              color: showHeatMap ? '#ffffff' : '#374151',
              cursor: 'pointer'
            }}
          >
            {showHeatMap ? 'Hide' : 'Show'} Heat Map
          </button>
        </div>

        {showHeatMap && (
          <>
            <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
              {selectedHeatMapDesign.description}
            </p>

            {/* Heat Map Design Selector */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
              {currentHeatMapDesigns.map(design => (
                <button
                  key={design.id}
                  onClick={() => setSelectedHeatMapDesign(design)}
                  style={{
                    padding: '8px 12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    backgroundColor: selectedHeatMapDesign.id === design.id ? '#3b82f6' : '#ffffff',
                    color: selectedHeatMapDesign.id === design.id ? '#ffffff' : '#374151',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '14px'
                  }}
                >
                  <design.icon size={16} />
                  {design.name}
                </button>
              ))}
            </div>

            {/* Heat Map Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '1rem',
              marginBottom: '1rem'
            }}>
              {heatMapData.map(zone => (
                <div
                  key={zone.id}
                  style={{
                    padding: '16px',
                    borderRadius: '8px',
                    backgroundColor: zone.color,
                    color: '#ffffff',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    transition: 'transform 0.2s',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'scale(1.02)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                  }}
                >
                  <h4 style={{ margin: '0 0 8px 0', fontSize: '16px' }}>{zone.name}</h4>
                  <p style={{ margin: '0 0 4px 0', fontSize: '14px', opacity: 0.9 }}>
                    {typeof zone.value === 'string' ? zone.value : `${zone.value} ${zone.unit}`}
                  </p>
                  <p style={{ margin: 0, fontSize: '12px', opacity: 0.8 }}>
                    {zone.area} acres • {zone.type.replace('_', ' ')}
                  </p>
                </div>
              ))}
            </div>

            {/* Legend */}
            {selectedHeatMapDesign.id !== 'zone_type' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '14px', flexWrap: 'wrap' }}>
                <span style={{ fontWeight: '500' }}>
                  {selectedHeatMapDesign.id === 'water_proximity' ? 'Water Access:' :
                   selectedHeatMapDesign.id === 'heritage_zones' ? 'Heritage Value:' :
                   selectedHeatMapDesign.id === 'recreational' ? 'Recreation Level:' :
                   selectedHeatMapDesign.id === 'biodiversity' ? 'Biodiversity:' :
                   'Intensity:'}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '20px', height: '20px', backgroundColor: '#ef4444', borderRadius: '4px' }}></div>
                  <span>Low</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '20px', height: '20px', backgroundColor: '#eab308', borderRadius: '4px' }}></div>
                  <span>Medium</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '20px', height: '20px', backgroundColor: '#22c55e', borderRadius: '4px' }}></div>
                  <span>High</span>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    );
  };

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <TreePine size={24} />
          Green Space Optimizer
        </h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Settings size={20} />
          <span style={{ fontSize: '14px', color: '#6b7280' }}>AI-Powered Analysis</span>
        </div>
      </div>

      {/* City Selection */}
      <div style={{ marginBottom: '2rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
          Select City for Analysis:
        </label>
        <select
          value={selectedCity.name}
          onChange={e => {
            const city = cities.find(c => c.name === e.target.value);
            if (city) setSelectedCity(city);
          }}
          style={{
            padding: '10px 16px',
            fontSize: '16px',
            border: '1px solid #d1d5db',
            borderRadius: '8px',
            backgroundColor: '#ffffff',
            minWidth: '200px'
          }}
        >
          {cities.map(city => (
            <option key={city.id} value={city.name}>
              {city.name}, {city.state}
            </option>
          ))}
        </select>
      </div>

      {/* Metrics Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <MetricCard
          icon={TreePine}
          title="Total Green Coverage"
          value={`${selectedCity.totalAcres} acres`}
          change={`${selectedCity.coveragePercent}% of city area`}
        />
        <MetricCard
          icon={Map}
          title="Coverage Percentage"
          value={`${selectedCity.coveragePercent}%`}
          change={selectedCity.coveragePercent > 20 ? '+Good' : 'Needs improvement'}
        />
        <MetricCard
          icon={Ruler}
          title="Tree Population"
          value={selectedCity.trees.toLocaleString()}
          change={`${selectedCity.greeneryZones.length} major zones`}
        />
        <MetricCard
          icon={Eye}
          title="Green Zones"
          value={selectedCity.greeneryZones.length.toString()}
          change="Active monitoring"
        />
      </div>

      {/* Heat Map Visualization */}
      <HeatMapVisualization />

      {/* AI Suggestions */}
      <div style={{
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        padding: '20px',
        backgroundColor: '#ffffff'
      }}>
        <h3 style={{ margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <BarChart3 size={20} />
          AI-Generated Optimization Suggestions
        </h3>

        {loading && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#3b82f6' }}>
            <div style={{
              width: '20px',
              height: '20px',
              border: '2px solid #e5e7eb',
              borderTop: '2px solid #3b82f6',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }}></div>
            Analyzing city data and generating suggestions...
          </div>
        )}

        {error && (
          <div style={{
            padding: '12px',
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: '6px',
            color: '#dc2626'
          }}>
            <strong>Error:</strong> {error}
            <br />
            <small>Showing fallback suggestions below.</small>
          </div>
        )}

        {!loading && suggestions.length > 0 && (
          <div style={{ marginTop: '1rem' }}>
            {suggestions.map((suggestion, index) => (
              <div
                key={index}
                style={{
                  padding: '16px',
                  margin: '8px 0',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  borderLeft: '4px solid #3b82f6'
                }}
              >
                {suggestion}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Inline CSS for animation */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default GreenSpaceOptimizer;
