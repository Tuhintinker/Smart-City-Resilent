import React, { useState, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix default icon for leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// Unified Report interface
interface Report {
  _id?: string;
  issueType: string;
  description: string;
  location: string;
  lat: number;
  lng: number;
  photo?: string;
  status: string;
  createdAt?: string;
  updatedAt?: string;
  reporterName?: string;
}

const CitizenReports = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    issue: "",
    location: "",
  });
  const [position, setPosition] = useState<[number, number]>([12.9716, 77.5946]);
  const [photo, setPhoto] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch reports on component mount
  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        const res = await fetch("http://localhost:5000/api/reports");
        if (!res.ok) throw new Error("Failed to fetch reports");
        const data: Report[] = await res.json();
        setReports(data);
        setError(null);
      } catch (err) {
        console.error("Error fetching reports:", err);
        setError("Failed to load reports");
      } finally {
        setLoading(false);
      }
    };
    
    fetchReports();
  }, []);

  // Map movement for search
  const ChangeMapView = ({ coords }: { coords: [number, number] }) => {
    const map = useMap();
    map.setView(coords, 13);
    return null;
  };

  // Helper function to get formatted location name
  const getLocationName = async (lat: number, lng: number): Promise<string> => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&zoom=18&addressdetails=1`
      );
      const data = await res.json();
      
      if (data && data.address) {
        const address = data.address;
        // Build a more specific address from components
        const parts = [];
        
        if (address.house_number) parts.push(address.house_number);
        if (address.road) parts.push(address.road);
        if (address.neighbourhood) parts.push(address.neighbourhood);
        if (address.suburb) parts.push(address.suburb);
        if (address.city || address.town || address.village) {
          parts.push(address.city || address.town || address.village);
        }
        if (address.state) parts.push(address.state);
        
        return parts.length > 0 ? parts.join(', ') : data.display_name || `${lat}, ${lng}`;
      }
      
      return data.display_name || `${lat}, ${lng}`;
    } catch (error) {
      console.error('Error getting location name:', error);
      return `${lat}, ${lng}`;
    }
  };

  // Click on map -> get location name
  const LocationMarker = () => {
    useMapEvents({
      click: async (e) => {
        const { lat, lng } = e.latlng;
        setPosition([lat, lng]);
        const locationName = await getLocationName(lat, lng);
        setFormData({ ...formData, location: locationName });
      },
    });

    return (
      <Marker
        position={position}
        draggable={true}
        eventHandlers={{
          dragend: async (e) => {
            const marker = e.target;
            const latLng = marker.getLatLng();
            setPosition([latLng.lat, latLng.lng]);
            const locationName = await getLocationName(latLng.lat, latLng.lng);
            setFormData({ ...formData, location: locationName });
          },
        }}
      >
        <Popup>
          <div>
            <strong>Selected Location</strong><br />
            {formData.location || 'Click to select location'}
          </div>
        </Popup>
      </Marker>
    );
  };

  // Search location
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.location) return;

    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${formData.location}`
    );
    const data = await res.json();
    if (data && data.length > 0) {
      const { lat, lon, display_name } = data[0];
      setPosition([parseFloat(lat), parseFloat(lon)]);
      setFormData({ ...formData, location: display_name });
    }
  };

  // Current location button
  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation not supported by your browser");
      return;
    }
    
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          setPosition([latitude, longitude]);
          const locationName = await getLocationName(latitude, longitude);
          setFormData({ ...formData, location: locationName });
        } catch (error) {
          console.error('Error getting current location:', error);
          setError("Failed to get location details");
        } finally {
          setLoading(false);
        }
      },
      (error) => {
        setLoading(false);
        console.error('Geolocation error:', error);
        alert("Unable to retrieve your location. Please ensure location permissions are enabled.");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      }
    );
  };

  // Handle photo upload
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhoto(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Submit report
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.issue || !formData.location) {
      alert("Please fill all fields and select location");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const form = new FormData();
      form.append("issueType", formData.issue);
      form.append("description", formData.issue);
      form.append("location", formData.location);
      form.append("lat", String(position[0]));
      form.append("lng", String(position[1]));
      form.append("reporterName", formData.name);
      form.append("status", "pending");
      
      if (photo) {
        // Convert base64 to blob if photo is base64
        const res = await fetch(photo);
        const blob = await res.blob();
        form.append("photo", blob, "photo.png");
      }

      const response = await fetch("http://localhost:5000/api/reports", {
        method: "POST",
        body: form,
      });
      
      if (!response.ok) {
        throw new Error("Failed to submit report");
      }
      
      const data = await response.json();
      // Add to frontend state
      setReports([data, ...reports]);
      setFormData({ name: "", issue: "", location: "" });
      setPhoto(null);
      // Reset position to default
      setPosition([12.9716, 77.5946]);
      
      alert("Report submitted successfully!");
    } catch (err) {
      console.error("Error submitting report:", err);
      setError("Failed to submit report. Please try again.");
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      {/* Error Display */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}
      
      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4 bg-white shadow-md p-4 rounded-lg">
        <h2 className="text-2xl font-bold">Citizen Report Form</h2>

        <input
          type="text"
          placeholder="Your Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="border p-2 w-full rounded"
          required
        />

        <textarea
          placeholder="Describe the issue..."
          value={formData.issue}
          onChange={(e) => setFormData({ ...formData, issue: e.target.value })}
          className="border p-2 w-full rounded"
          required
        />

        <div className="flex space-x-2">
          <input
            type="text"
            placeholder="Search location or click map"
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            className="border p-2 flex-1 rounded"
          />
          <button onClick={handleSearch} className="bg-green-600 text-white px-4 rounded">
            Search
          </button>
        </div>

        <button
          type="button"
          onClick={handleUseLocation}
          disabled={loading}
          className="bg-yellow-600 text-white px-4 py-2 rounded disabled:opacity-50"
        >
          {loading ? 'Getting Location...' : 'Use My Current Location'}
        </button>

        <label className="block mt-2">
          Add Photo (optional)
          <input type="file" accept="image/*" onChange={handlePhotoChange} />
          {photo && <img src={photo} alt="Preview" className="mt-2 max-w-xs rounded" />}
        </label>

        <button 
          type="submit" 
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
        >
          {loading ? 'Submitting...' : 'Submit Report'}
        </button>
      </form>

      {/* Map */}
      <div className="h-96 w-full rounded overflow-hidden">
        <MapContainer center={position} zoom={12} style={{ height: "100%", width: "100%" }}>
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
          />
          <ChangeMapView coords={position} />
          <LocationMarker />
          
          {/* Existing Reports Markers */}
          {reports.map((report, idx) => (
            <Marker key={report._id || idx} position={[report.lat, report.lng]}>
              <Popup>
                <div className="p-2">
                  <h3 className="font-bold">{report.issueType}</h3>
                  <p className="text-sm">{report.description}</p>
                  <p className="text-xs text-gray-600">{report.location}</p>
                  <p className="text-xs text-gray-500">Status: {report.status}</p>
                  {report.reporterName && (
                    <p className="text-xs text-gray-500">Reporter: {report.reporterName}</p>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Reports Table */}
      <div className="overflow-x-auto">
        <h2 className="text-2xl font-bold mt-6 mb-2">Submitted Reports</h2>
        {loading && (
          <div className="text-center py-4">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2">Loading reports...</p>
          </div>
        )}
        
        <table className="min-w-full border border-gray-300">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 border">Reporter</th>
              <th className="px-4 py-2 border">Issue Type</th>
              <th className="px-4 py-2 border">Description</th>
              <th className="px-4 py-2 border">Location</th>
              <th className="px-4 py-2 border">Status</th>
              <th className="px-4 py-2 border">Date</th>
              <th className="px-4 py-2 border">Photo</th>
            </tr>
          </thead>
          <tbody>
            {reports.length === 0 && !loading ? (
              <tr>
                <td colSpan={7} className="text-center py-4">
                  No reports yet
                </td>
              </tr>
            ) : (
              reports.map((r, idx) => (
                <tr key={r._id || idx} className="hover:bg-gray-50">
                  <td className="border px-4 py-2">{r.reporterName || 'Anonymous'}</td>
                  <td className="border px-4 py-2">{r.issueType}</td>
                  <td className="border px-4 py-2">{r.description}</td>
                  <td className="border px-4 py-2 max-w-xs truncate" title={r.location}>{r.location}</td>
                  <td className="border px-4 py-2">
                    <span className={`px-2 py-1 rounded text-xs ${
                      r.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      r.status === 'in-progress' ? 'bg-blue-100 text-blue-800' :
                      r.status === 'resolved' ? 'bg-green-100 text-green-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="border px-4 py-2">
                    {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : 'N/A'}
                  </td>
                  <td className="border px-4 py-2">
                    {r.photo && (
                      <img 
                        src={r.photo} 
                        alt="report" 
                        className="max-w-20 max-h-20 rounded cursor-pointer hover:scale-110 transition-transform" 
                        onClick={() => window.open(r.photo, '_blank')}
                      />
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CitizenReports;
