// Browser Location Detection Script
// This script gets the user's current location and displays it in the console

console.log('🌍 Starting Browser Location Detection...');

// Check if geolocation is supported
if (!navigator.geolocation) {
    console.error('❌ Geolocation is not supported by this browser.');
} else {
    console.log('✅ Geolocation is supported. Requesting location...');
    
    // Options for geolocation
    const options = {
        enableHighAccuracy: true,    // Use GPS if available
        timeout: 10000,             // 10 second timeout
        maximumAge: 60000           // Accept cached position up to 1 minute old
    };
    
    // Success callback
    function onLocationSuccess(position) {
        const coords = position.coords;
        
        console.log('🎯 Location Retrieved Successfully!');
        console.log('═══════════════════════════════════');
        console.log(`📍 Latitude: ${coords.latitude}`);
        console.log(`📍 Longitude: ${coords.longitude}`);
        console.log(`🎯 Accuracy: ±${coords.accuracy} meters`);
        
        if (coords.altitude !== null) {
            console.log(`⛰️  Altitude: ${coords.altitude} meters`);
            console.log(`📏 Altitude Accuracy: ±${coords.altitudeAccuracy} meters`);
        }
        
        if (coords.heading !== null) {
            console.log(`🧭 Heading: ${coords.heading}° (0° = North)`);
        }
        
        if (coords.speed !== null) {
            console.log(`🚀 Speed: ${coords.speed} m/s`);
        }
        
        console.log(`⏰ Timestamp: ${new Date(position.timestamp).toLocaleString()}`);
        console.log('═══════════════════════════════════');
        
        // Create Google Maps link
        const mapsUrl = `https://www.google.com/maps?q=${coords.latitude},${coords.longitude}`;
        console.log(`🗺️  Google Maps Link: ${mapsUrl}`);
        
        // Create object for easy copying
        const locationData = {
            latitude: coords.latitude,
            longitude: coords.longitude,
            accuracy: coords.accuracy,
            altitude: coords.altitude,
            altitudeAccuracy: coords.altitudeAccuracy,
            heading: coords.heading,
            speed: coords.speed,
            timestamp: new Date(position.timestamp).toISOString(),
            mapsUrl: mapsUrl
        };
        
        console.log('📋 Location Data Object (copy-friendly):');
        console.log(locationData);
        
        // Try to get address using reverse geocoding
        reverseGeocode(coords.latitude, coords.longitude);
    }
    
    // Error callback
    function onLocationError(error) {
        console.error('❌ Location Error:');
        
        switch(error.code) {
            case error.PERMISSION_DENIED:
                console.error('🚫 User denied the request for Geolocation.');
                console.log('💡 To fix: Allow location access in your browser settings');
                break;
            case error.POSITION_UNAVAILABLE:
                console.error('📍 Location information is unavailable.');
                console.log('💡 To fix: Check your internet connection and GPS settings');
                break;
            case error.TIMEOUT:
                console.error('⏰ The request to get user location timed out.');
                console.log('💡 To fix: Try again or check your GPS signal');
                break;
            default:
                console.error('🔍 An unknown error occurred.');
                break;
        }
        
        console.error(`Error message: ${error.message}`);
    }
    
    // Reverse geocoding function using OpenStreetMap Nominatim
    async function reverseGeocode(lat, lng) {
        try {
            console.log('🔍 Getting address information...');
            
            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&zoom=18&addressdetails=1`
            );
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data && data.address) {
                console.log('🏠 Address Information:');
                console.log('═══════════════════════════════════');
                
                const address = data.address;
                
                // Display formatted address
                console.log(`📮 Full Address: ${data.display_name}`);
                
                // Display address components
                if (address.house_number) console.log(`🏠 House Number: ${address.house_number}`);
                if (address.road) console.log(`🛣️  Road: ${address.road}`);
                if (address.neighbourhood) console.log(`🏘️  Neighbourhood: ${address.neighbourhood}`);
                if (address.suburb) console.log(`🏙️  Suburb: ${address.suburb}`);
                if (address.city || address.town || address.village) {
                    console.log(`🌆 City: ${address.city || address.town || address.village}`);
                }
                if (address.state) console.log(`🗺️  State: ${address.state}`);
                if (address.country) console.log(`🌍 Country: ${address.country}`);
                if (address.postcode) console.log(`📮 Postal Code: ${address.postcode}`);
                
                console.log('═══════════════════════════════════');
                
                // Create address object
                const addressData = {
                    fullAddress: data.display_name,
                    components: address,
                    coordinates: {
                        latitude: lat,
                        longitude: lng
                    }
                };
                
                console.log('📋 Address Data Object:');
                console.log(addressData);
                
            } else {
                console.log('⚠️  No address information available for this location');
            }
            
        } catch (error) {
            console.error('❌ Error getting address:', error.message);
        }
    }
    
    // Get current position
    console.log('📡 Requesting location from device...');
    navigator.geolocation.getCurrentPosition(
        onLocationSuccess,
        onLocationError,
        options
    );
    
    // Optional: Watch position for continuous updates
    // Uncomment the following lines if you want continuous location updates
    /*
    console.log('👀 Starting location watch (continuous updates)...');
    const watchId = navigator.geolocation.watchPosition(
        (position) => {
            console.log('🔄 Location Update:', {
                lat: position.coords.latitude,
                lng: position.coords.longitude,
                accuracy: position.coords.accuracy,
                timestamp: new Date(position.timestamp).toLocaleString()
            });
        },
        onLocationError,
        options
    );
    
    // Stop watching after 30 seconds (optional)
    setTimeout(() => {
        navigator.geolocation.clearWatch(watchId);
        console.log('⏹️  Stopped watching location');
    }, 30000);
    */
}

// Additional utility functions
console.log('🛠️  Additional Utility Functions Available:');
console.log('- Call getLocationOnce() for a single location request');
console.log('- Call startLocationWatch() to continuously monitor location');
console.log('- Call stopLocationWatch() to stop monitoring');

// Function to get location once
window.getLocationOnce = function() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                console.log('📍 Quick Location:', {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                    accuracy: `±${position.coords.accuracy}m`,
                    time: new Date().toLocaleTimeString()
                });
            },
            (error) => console.error('Location error:', error.message),
            { enableHighAccuracy: true, timeout: 5000 }
        );
    }
};

// Function to start watching location
let watchId = null;
window.startLocationWatch = function() {
    if (navigator.geolocation && !watchId) {
        watchId = navigator.geolocation.watchPosition(
            (position) => {
                console.log('👀 Location Watch Update:', {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                    accuracy: `±${position.coords.accuracy}m`,
                    time: new Date().toLocaleTimeString()
                });
            },
            (error) => console.error('Watch error:', error.message),
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }
        );
        console.log('✅ Location watch started');
    } else {
        console.log('⚠️  Location watch already running or geolocation not supported');
    }
};

// Function to stop watching location
window.stopLocationWatch = function() {
    if (watchId) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
        console.log('⏹️  Location watch stopped');
    } else {
        console.log('⚠️  No location watch running');
    }
};

console.log('🚀 Browser Location Script Loaded Successfully!');