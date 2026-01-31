import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import CitizenReports from './pages/CitizenReports';
import DisasterAlerts from './pages/DisasterAlerts';
import InteractiveMap from './pages/InteractiveMap';
import AIAssistant from './pages/AIAssistant';
import Reports from './pages/Reports';
import Community from './pages/Community';
import Settings from './pages/Settings';
import About from './pages/About';
import EnvironmentalAnalytics from './pages/EnvironmentalAnalytics';
import GreenSpaceOptimizer from './pages/GreenSpaceOptimizer';
import HistoricalTrends from './pages/HistoricalTrends';

// Main App Content Component
const AppContent: React.FC = () => {
  const { user } = useAuth();

  if (!user) {
    return <LandingPage />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/environmental-analytics" element={<EnvironmentalAnalytics />} />
            <Route path="/green-space-optimizer" element={<GreenSpaceOptimizer />} />
            <Route path="/historical-trends" element={<HistoricalTrends />} />
            <Route path="/disaster-alerts" element={<DisasterAlerts />} />
            <Route path="/citizen-reports" element={<CitizenReports />} />
            <Route path="/map" element={<InteractiveMap />} />
            <Route path="/ai-assistant" element={<AIAssistant />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/community" element={<Community />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/about" element={<About />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <AppContent />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;