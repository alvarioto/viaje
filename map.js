/**
 * WanderSync — Map Management Engine
 * Handles Google Maps API (with Key) and Google Maps Iframe (without Key)
 */

const AppMap = (() => {
  let googleMapInstance = null; // Google map instance (JS SDK)
  let currentEngine = 'iframe'; // 'iframe' or 'google'
  let googleMarkers = []; // Array to track active Google markers
  
  // Icon/Color mapping for JS API Markers
  const getMarkerColor = (type) => {
    const colors = {
      sightseeing: '#3D5A80',
      food: '#E29578',
      transport: '#81B29A',
      lodging: '#E07A5F',
      'Actividad': '#3D5A80',
      'Monumento': '#E29578',
      'Comida': '#F4A261',
      'Naturaleza': '#81B29A',
      'Compras': '#E07A5F',
      'Otros': '#64748B',
      other: '#64748B'
    };
    return colors[type] || colors.other;
  };

  // Helper to load Google Maps JS SDK
  let googleMapsScriptPromise = null;
  const loadGoogleMapsScript = (apiKey) => {
    if (googleMapsScriptPromise) return googleMapsScriptPromise;

    googleMapsScriptPromise = new Promise((resolve, reject) => {
      if (typeof google !== 'undefined' && google.maps) {
        resolve();
        return;
      }
      
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = (err) => {
        googleMapsScriptPromise = null;
        reject(err);
      };
      document.head.appendChild(script);
    });

    return googleMapsScriptPromise;
  };

  /**
   * Initializes the map engine
   * @param {string} apiKey - Optional Google Maps API Key
   */
  const init = async (apiKey = null) => {
    const badge = document.getElementById('map-engine-badge');
    const iframe = document.getElementById('google-map-iframe');
    const googleDiv = document.getElementById('google-map');
    
    if (apiKey) {
      try {
        badge.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Cargando Google Maps SDK...';
        await loadGoogleMapsScript(apiKey);
        
        // Hide Iframe, Show SDK Canvas
        iframe.classList.add('hidden');
        googleDiv.classList.remove('hidden');
        currentEngine = 'google';
        
        initGoogleMapSDK();
        badge.innerHTML = '<i class="fa-brands fa-google"></i> Google Maps (SDK Activo)';
        badge.style.backgroundColor = '#1E3A8A';
        
        setupGoogleAutocompletes();
        return;
      } catch (error) {
        console.error("Error loading Google Maps SDK. Falling back to Iframe.", error);
        badge.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Error SDK. Usando Iframe';
        badge.style.backgroundColor = '#DC2626';
      }
    }
    
    // Iframe Fallback Initialization (Zero Key Google Maps)
    googleDiv.classList.add('hidden');
    iframe.classList.remove('hidden');
    currentEngine = 'iframe';
    badge.innerHTML = '<i class="fa-brands fa-google"></i> Google Maps (Libre)';
    badge.style.backgroundColor = '#1E293B';
    
    // Set default view to active trip destination or generic
    resetIframeView();
  };

  const initGoogleMapSDK = () => {
    if (googleMapInstance) return;

    googleMapInstance = new google.maps.Map(document.getElementById('google-map'), {
      center: { lat: 35.6762, lng: 139.6503 },
      zoom: 12,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
      zoomControl: true,
      zoomControlOptions: {
        position: google.maps.ControlPosition.RIGHT_BOTTOM
      },
      styles: [
        { "featureType": "administrative.land_parcel", "elementType": "labels", "stylers": [{ "visibility": "off" }] },
        { "featureType": "poi", "elementType": "labels.text", "stylers": [{ "visibility": "off" }] },
        { "featureType": "poi.business", "stylers": [{ "visibility": "off" }] },
        { "featureType": "road", "elementType": "labels.icon", "stylers": [{ "visibility": "off" }] },
        { "featureType": "road.local", "elementType": "labels", "stylers": [{ "visibility": "off" }] },
        { "featureType": "transit", "stylers": [{ "visibility": "off" }] }
      ]
    });
  };

  const resetIframeView = (destinationQuery = null) => {
    const iframe = document.getElementById('google-map-iframe');
    if (!iframe) return;

    let query = destinationQuery || "Tokio y Kioto, Japón";
    iframe.src = `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=10&ie=UTF8&iwloc=&output=embed`;
  };

  const clearMarkers = () => {
    googleMarkers.forEach(m => m.setMap(null));
    googleMarkers = [];
  };

  /**
   * Updates map markers (SDK) or updates iframe focus (Iframe)
   * @param {Array} items - Items to place on map
   */
  const updateMarkers = (items) => {
    if (currentEngine === 'iframe') {
      // For iframe, if we have items, set iframe search to the first item's name/address or destination
      if (items.length > 0) {
        const firstItem = items[0];
        const query = firstItem.location || firstItem.address || firstItem.name || 
                      firstItem.arrivalAirport || firstItem.departureAirport ||
                      (firstItem.coords ? `${firstItem.coords.lat},${firstItem.coords.lng}` : null);
        focusOn(firstItem.coords?.lat, firstItem.coords?.lng, 14, query);
      } else {
        resetIframeView();
      }
      return;
    }

    // SDK Mode: Create markers
    clearMarkers();
    const validItems = items.filter(item => item.coords && item.coords.lat && item.coords.lng);
    if (validItems.length === 0) return;

    const bounds = [];

    validItems.forEach(item => {
      const lat = parseFloat(item.coords.lat);
      const lng = parseFloat(item.coords.lng);
      bounds.push([lat, lng]);

      if (googleMapInstance) {
        const color = getMarkerColor(item.type || item.category);
        const marker = new google.maps.Marker({
          position: { lat, lng },
          map: googleMapInstance,
          title: item.title || item.name,
          icon: {
            path: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z',
            fillColor: color,
            fillOpacity: 1,
            strokeColor: '#FFFFFF',
            strokeWeight: 2,
            scale: 1.8,
            anchor: new google.maps.Point(12, 22)
          }
        });

        const infoWindow = new google.maps.InfoWindow({
          content: `
            <div style="font-family: var(--font-main); padding: 4px;">
              <h4 style="margin: 0 0 4px 0; font-size: 14px; font-weight:700; color:#1E293B;">${item.title || item.name}</h4>
              <p style="margin: 0; font-size: 11px; color:#64748B;"><i class="fa-solid fa-location-dot"></i> ${item.location || item.address || 'Ubicación'}</p>
              ${item.time ? `<p style="margin: 4px 0 0 0; font-size: 11px; font-weight:600; color:#E07A5F;"><i class="fa-regular fa-clock"></i> ${item.time}</p>` : ''}
            </div>
          `
        });

        marker.addListener('click', () => {
          infoWindow.open(googleMapInstance, marker);
        });

        googleMarkers.push(marker);
      }
    });

    fitBounds(bounds);
  };

  const fitBounds = (boundsList) => {
    if (boundsList.length === 0 || currentEngine !== 'google' || !googleMapInstance) return;
    
    if (boundsList.length === 1) {
      googleMapInstance.setCenter({ lat: boundsList[0][0], lng: boundsList[0][1] });
      googleMapInstance.setZoom(14);
    } else {
      const googleBounds = new google.maps.LatLngBounds();
      boundsList.forEach(b => googleBounds.extend({ lat: b[0], lng: b[1] }));
      googleMapInstance.fitBounds(googleBounds);
    }
  };

  /**
   * Centers and focuses map on a location
   * @param {number} lat - Latitude
   * @param {number} lng - Longitude
   * @param {number} zoom - Zoom level
   * @param {string} nameOrAddress - Search query for iframe mode (e.g. "Hotel Granbell, Tokyo")
   */
  const focusOn = (lat, lng, zoom = 15, nameOrAddress = null) => {
    if (currentEngine === 'iframe') {
      const iframe = document.getElementById('google-map-iframe');
      if (iframe) {
        // Prefer name/address query because Google Maps Search Iframe works best with it,
        // fallback to lat,lng coordinates if not supplied
        const query = nameOrAddress || (lat && lng ? `${lat},${lng}` : null);
        if (query) {
          iframe.src = `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=${zoom}&ie=UTF8&iwloc=&output=embed`;
        }
      }
      return;
    }

    // SDK Mode
    const latNum = parseFloat(lat);
    const lngNum = parseFloat(lng);
    if (isNaN(latNum) || isNaN(lngNum)) {
      if (nameOrAddress && typeof google !== 'undefined' && google.maps && google.maps.Geocoder) {
        const geocoder = new google.maps.Geocoder();
        geocoder.geocode({ address: nameOrAddress }, (results, status) => {
          if (status === 'OK' && results[0] && googleMapInstance) {
            googleMapInstance.setCenter(results[0].geometry.location);
            googleMapInstance.setZoom(zoom);
          } else {
            console.warn("Geocoding failed: ", status);
          }
        });
      }
      return;
    }

    if (googleMapInstance) {
      googleMapInstance.setCenter({ lat: latNum, lng: lngNum });
      googleMapInstance.setZoom(zoom);
    }
  };

  const invalidateSize = () => {
    // Iframe and Google Maps SDK don't need leaflet-style redraw size invalidations,
    // but we stub it to prevent any calling errors
  };

  // Set up Google Autocomplete for address search inputs (SDK only)
  const setupGoogleAutocompletes = () => {
    if (currentEngine !== 'google' || typeof google === 'undefined' || !google.maps.places) return;

    const inputIds = ['act-location-input', 'acc-address-input', 'place-address-input'];
    
    inputIds.forEach(id => {
      const input = document.getElementById(id);
      if (!input) return;

      const autocomplete = new google.maps.places.Autocomplete(input, {
        fields: ['name', 'formatted_address', 'geometry']
      });

      autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();
        if (!place.geometry || !place.geometry.location) return;

        const lat = place.geometry.location.lat();
        const lng = place.geometry.location.lng();

        if (id === 'act-location-input') {
          document.getElementById('act-lat-input').value = lat;
          document.getElementById('act-lng-input').value = lng;
        } else if (id === 'acc-address-input') {
          document.getElementById('acc-lat-input').value = lat;
          document.getElementById('acc-lng-input').value = lng;
        } else if (id === 'place-address-input') {
          document.getElementById('place-lat-input').value = lat;
          document.getElementById('place-lng-input').value = lng;
        }
      });
    });
  };

  return {
    init,
    updateMarkers,
    focusOn,
    invalidateSize,
    getCurrentEngine: () => currentEngine,
    resetView: (destination) => resetIframeView(destination)
  };
})();
