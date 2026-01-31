import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  Map as MapIcon, 
  Layers, 
  Filter, 
  MapPin, 
  AlertTriangle, 
  Zap, 
  Droplets, 
  Wind, 
  Thermometer,
  Eye,
  EyeOff,
  RotateCcw,
  Search,
  Navigation,
  Settings
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface MapLayer {
  id: string;
  name: string;
  icon: React.ElementType;
  color: string;
  visible: boolean;
  data: any[];
}

interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  type: string;
  title: string;
  description: string;
  severity?: 'low' | 'medium' | 'high';
  timestamp: string;
}

const InteractiveMap = () => {
  const { theme } = useTheme();
  const mapRef = useRef<HTMLDivElement>(null);
  const [selectedLayer, setSelectedLayer] = useState<string>('all');
  const [showLayerPanel, setShowLayerPanel] = useState(false);
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mapCenter, setMapCenter] = useState({ lat: 40.7128, lng: -74.0060 }); // NYC coordinates
  const [zoomLevel, setZoomLevel] = useState(12);

  // Sample data for different layers
  const [layers, setLayers] = useState<MapLayer[]>([
    {
      id: 'reports',
      name: 'Citizen Reports',
      icon: MapPin,
      color: '#3B82F6',
      visible: true,
      data: []
    },
    {
      id: 'disasters',
      name: 'Disaster Alerts',
      icon: AlertTriangle,
      color: '#EF4444',
      visible: true,
      data: []
    },
    {
      id: 'infrastructure',
      name: 'Infrastructure',
      icon: Zap,
      color: '#F59E0B',
      visible: false,
      data: []
    },
    {
      id: 'environment',
      name: 'Environmental',
      icon: Droplets,
      color: '#10B981',
      visible: false,
      data: []
    },
    {
      id: 'weather',
      name: 'Weather Stations',
      icon: Wind,
      color: '#8B5CF6',
      visible: false,
      data: []
    }
  ]);

  // Sample markers data
  const [markers] = useState<MapMarker[]>([
    {
      id: '1',
      lat: 40.7589,
      lng: -73.9851,
      type: 'reports',
      title: 'Pothole Report',
      description: 'Large pothole affecting traffic flow',
      severity: 'medium',
      timestamp: '2024-01-15T10:30:00Z'
    },
    {
      id: '2',
      lat: 40.7505,
      lng: -73.9934,
      type: 'disasters',
      title: 'Flood Warning',
      description: 'Potential flooding in low-lying areas',
      severity: 'high',
      timestamp: '2024-01-15T09:15:00Z'
    },
    {
      id: '3',
      lat: 40.7282,
      lng: -74.0776,
      type: 'infrastructure',
      title: 'Power Outage',
      description: 'Electrical infrastructure maintenance',
      severity: 'low',
      timestamp: '2024-01-15T08:45:00Z'
    },
    {
      id: '4',
      lat: 40.7614,
      lng: -73.9776,
      type: 'environment',
      title: 'Air Quality Monitor',
      description: 'AQI: 85 - Moderate',
      timestamp: '2024-01-15T11:00:00Z'
    },
    {
      id: '5',
      lat: 40.7831,
      lng: -73.9712,
      type: 'weather',
      title: 'Weather Station',
      description: 'Temperature: 22°C, Humidity: 65%',
      timestamp: '2024-01-15T11:30:00Z'
    }
  ]);

  const toggleLayer = (layerId: string) => {
    setLayers(prev => prev.map(layer => 
      layer.id === layerId 
        ? { ...layer, visible: !layer.visible }
        : layer
    ));
  };

  const resetMapView = () => {
    setMapCenter({ lat: 40.7128, lng: -74.0060 });
    setZoomLevel(12);
  };

  const getVisibleMarkers = () => {
    const visibleLayerIds = layers.filter(layer => layer.visible).map(layer => layer.id);
    return markers.filter(marker => 
      visibleLayerIds.includes(marker.type) &&
      (searchQuery === '' || 
       marker.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
       marker.description.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  };

  const getSeverityColor = (severity?: string) => {
    switch (severity) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-blue-500';
    }
  };

  const getLayerIcon = (type: string) => {
    const layer = layers.find(l => l.id === type);
    return layer?.icon || MapPin;
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className={`text-2xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Interactive Map
          </h1>
          <p className={`mt-1 text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
            Explore city data through interactive layers and real-time information
          </p>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => setShowLayerPanel(!showLayerPanel)}
            className={`p-2 rounded-lg transition-colors duration-200 ${
              showLayerPanel
                ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-400'
                : theme === 'dark'
                ? 'text-gray-400 hover:text-gray-300 hover:bg-gray-700'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <Layers className="h-5 w-5" />
          </button>
          <button
            onClick={() => setShowFilterPanel(!showFilterPanel)}
            className={`p-2 rounded-lg transition-colors duration-200 ${
              showFilterPanel
                ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-400'
                : theme === 'dark'
                ? 'text-gray-400 hover:text-gray-300 hover:bg-gray-700'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <Filter className="h-5 w-5" />
          </button>
          <button
            onClick={resetMapView}
            className={`p-2 rounded-lg transition-colors duration-200 ${
              theme === 'dark'
                ? 'text-gray-400 hover:text-gray-300 hover:bg-gray-700'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <RotateCcw className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Side Panels */}
        <div className="flex flex-col gap-4">
          {/* Layer Panel */}
          {showLayerPanel && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`w-64 rounded-xl shadow-sm border transition-colors duration-200 ${
                theme === 'dark'
                  ? 'bg-gray-800 border-gray-700'
                  : 'bg-white border-gray-100'
              }`}
            >
              <div className={`p-4 border-b transition-colors duration-200 ${
                theme === 'dark' ? 'border-gray-700' : 'border-gray-100'
              }`}>
                <h3 className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Map Layers
                </h3>
              </div>
              <div className="p-4 space-y-3">
                {layers.map((layer) => {
                  const IconComponent = layer.icon;
                  return (
                    <div key={layer.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <IconComponent 
                          className="h-4 w-4" 
                          style={{ color: layer.color }}
                        />
                        <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                          {layer.name}
                        </span>
                      </div>
                      <button
                        onClick={() => toggleLayer(layer.id)}
                        className={`p-1 rounded transition-colors duration-200 ${
                          layer.visible
                            ? 'text-indigo-600 dark:text-indigo-400'
                            : theme === 'dark'
                            ? 'text-gray-500 hover:text-gray-400'
                            : 'text-gray-400 hover:text-gray-600'
                        }`}
                      >
                        {layer.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                      </button>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Filter Panel */}
          {showFilterPanel && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`w-64 rounded-xl shadow-sm border transition-colors duration-200 ${
                theme === 'dark'
                  ? 'bg-gray-800 border-gray-700'
                  : 'bg-white border-gray-100'
              }`}
            >
              <div className={`p-4 border-b transition-colors duration-200 ${
                theme === 'dark' ? 'border-gray-700' : 'border-gray-100'
              }`}>
                <h3 className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Filters
                </h3>
              </div>
              <div className="p-4 space-y-4">
                <div>
                  <label className={`block text-sm font-medium mb-2 ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    Search
                  </label>
                  <div className="relative">
                    <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                    }`} />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search locations..."
                      className={`w-full pl-10 pr-3 py-2 text-sm rounded-lg border transition-colors duration-200 ${
                        theme === 'dark'
                          ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-indigo-400'
                          : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-indigo-500'
                      } focus:ring-2 focus:ring-indigo-500/20 focus:outline-none`}
                    />
                  </div>
                </div>
                
                <div>
                  <label className={`block text-sm font-medium mb-2 ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    Severity Level
                  </label>
                  <div className="space-y-2">
                    {['high', 'medium', 'low'].map((severity) => (
                      <label key={severity} className="flex items-center">
                        <input
                          type="checkbox"
                          className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                          defaultChecked
                        />
                        <span className={`ml-2 text-sm capitalize ${
                          theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          {severity}
                        </span>
                        <div className={`ml-auto w-3 h-3 rounded-full ${getSeverityColor(severity)}`} />
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Main Map Container */}
        <div className="flex-1">
          <div className={`rounded-xl shadow-sm border transition-colors duration-200 ${
            theme === 'dark'
              ? 'bg-gray-800 border-gray-700'
              : 'bg-white border-gray-100'
          }`}>
            {/* Map Controls */}
            <div className={`p-4 border-b flex justify-between items-center transition-colors duration-200 ${
              theme === 'dark' ? 'border-gray-700' : 'border-gray-100'
            }`}>
              <div className="flex items-center space-x-4">
                <div className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  Showing {getVisibleMarkers().length} locations
                </div>
                <div className="flex items-center space-x-2">
                  <Navigation className={`h-4 w-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`} />
                  <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                    Lat: {mapCenter.lat.toFixed(4)}, Lng: {mapCenter.lng.toFixed(4)}
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button className={`p-1 rounded transition-colors duration-200 ${
                  theme === 'dark'
                    ? 'text-gray-400 hover:text-gray-300 hover:bg-gray-700'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}>
                  <Settings className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Map Area */}
            <div 
              ref={mapRef}
              className={`h-[600px] relative overflow-hidden transition-colors duration-200 ${
                theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'
              }`}
            >
              {/* Map Background Pattern */}
              <div className="absolute inset-0 opacity-10">
                <div className="grid grid-cols-12 h-full">
                  {Array.from({ length: 144 }).map((_, i) => (
                    <div key={i} className={`border ${theme === 'dark' ? 'border-gray-700' : 'border-gray-300'}`} />
                  ))}
                </div>
              </div>

              {/* Sample Map Markers */}
              {getVisibleMarkers().map((marker) => {
                const IconComponent = getLayerIcon(marker.type);
                const layer = layers.find(l => l.id === marker.type);
                
                return (
                  <div
                    key={marker.id}
                    className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
                    style={{
                      left: `${((marker.lng + 74.0060) / 0.5) * 100}%`,
                      top: `${((40.7831 - marker.lat) / 0.1) * 100}%`
                    }}
                  >
                    <div className={`relative p-2 rounded-full shadow-lg transition-all duration-200 group-hover:scale-110 ${
                      theme === 'dark' ? 'bg-gray-800 border border-gray-600' : 'bg-white border border-gray-200'
                    }`}>
                      <IconComponent 
                        className="h-4 w-4" 
                        style={{ color: layer?.color || '#3B82F6' }}
                      />
                      {marker.severity && (
                        <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full ${getSeverityColor(marker.severity)}`} />
                      )}
                    </div>
                    
                    {/* Tooltip */}
                    <div className={`absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 ${
                      theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'
                    } p-3 rounded-lg shadow-lg border ${theme === 'dark' ? 'border-gray-600' : 'border-gray-200'} min-w-48 z-10`}>
                      <div className="font-medium text-sm">{marker.title}</div>
                      <div className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                        {marker.description}
                      </div>
                      <div className={`text-xs mt-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        {new Date(marker.timestamp).toLocaleString()}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Center Crosshair */}
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                <div className={`w-4 h-4 border-2 rounded-full ${
                  theme === 'dark' ? 'border-gray-400' : 'border-gray-600'
                } opacity-30`} />
              </div>

              {/* Map Placeholder Text */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="text-center">
                  <MapIcon className={`h-12 w-12 mx-auto mb-4 ${
                    theme === 'dark' ? 'text-gray-600' : 'text-gray-400'
                  }`} />
                  <p className={`text-sm ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                    Interactive Map View
                  </p>
                  <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-400'}`}>
                    Click markers for details • Use layer controls to filter data
                  </p>
                </div>
              </div>
            </div>

            {/* Map Legend */}
            <div className={`p-4 border-t transition-colors duration-200 ${
              theme === 'dark' ? 'border-gray-700' : 'border-gray-100'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-6">
                  {layers.filter(layer => layer.visible).map((layer) => {
                    const IconComponent = layer.icon;
                    return (
                      <div key={layer.id} className="flex items-center space-x-2">
                        <IconComponent 
                          className="h-4 w-4" 
                          style={{ color: layer.color }}
                        />
                        <span className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                          {layer.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                  Last updated: {new Date().toLocaleTimeString()}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default InteractiveMap;