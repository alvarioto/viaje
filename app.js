/**
 * WanderSync — Main Application Controller
 * Manages state, LocalStorage, rendering components, and modal forms
 */

// ==========================================================================
// CONFIGURACIÓN DE API KEYS (PEGA TUS CLAVES AQUÍ SI LO PREFIERES)
// ==========================================================================
const DEFAULT_MAPS_API_KEY = '';   // Tu API Key de Google Maps
const DEFAULT_GEMINI_API_KEY = 'AIzaSyBl9nzc9bUGbvYRzswzeXwZndV8Cc-Uw6I'; // Tu API Key de Google Gemini (Chatbot)

const initApp = () => {

  // ==========================================================================
  // STATE MANAGEMENT
  // ==========================================================================
  let trips = [];
  let activeTripId = null;
  let activeTab = 'section-home';
  let activeDay = 1;
  let mapsApiKey = null;
  let isDraggingSlider = false;
  let itineraryView = 'calendar'; // 'full', 'week', 'calendar'
  let selectedWeek = 1;

  // Initialize state from LocalStorage or default mock data
  const initState = () => {
    // Load Panel Width
    const savedWidth = localStorage.getItem('wandersync_left_panel_width');
    if (savedWidth) {
      const container = document.querySelector('.app-container');
      if (container) {
        container.style.gridTemplateColumns = `${savedWidth} 6px 1fr`;
      }
    }

    // If hardcoded default API keys are provided and not yet in localStorage, write them
    if (DEFAULT_MAPS_API_KEY && !localStorage.getItem('wandersync_maps_apikey')) {
      localStorage.setItem('wandersync_maps_apikey', DEFAULT_MAPS_API_KEY);
    }
    if (DEFAULT_GEMINI_API_KEY && !localStorage.getItem('wandersync_gemini_apikey')) {
      localStorage.setItem('wandersync_gemini_apikey', DEFAULT_GEMINI_API_KEY);
    }

    // Load API Key
    mapsApiKey = localStorage.getItem('wandersync_maps_apikey') || null;
    if (mapsApiKey) {
      document.getElementById('google-maps-api-key').value = mapsApiKey;
    }

    // Load Gemini API Key
    const geminiApiKey = localStorage.getItem('wandersync_gemini_apikey') || '';
    if (geminiApiKey) {
      document.getElementById('gemini-api-key').value = geminiApiKey;
    }

    if (mapsApiKey || geminiApiKey) {
      document.getElementById('btn-remove-key').classList.remove('hidden');
    }

    // Load Trips
    const storedTrips = localStorage.getItem('wandersync_trips');
    if (storedTrips) {
      try {
        trips = JSON.parse(storedTrips);
        let needsSave = false;
        trips.forEach(trip => {
          if (trip.title && trip.title.length > 100) {
            trip.title = trip.title.substring(0, 47) + "...";
            needsSave = true;
          }
          if (trip.destination && trip.destination.length > 100) {
            trip.destination = trip.destination.substring(0, 47) + "...";
            needsSave = true;
          }
          if (trip.itinerary && Array.isArray(trip.itinerary)) {
            trip.itinerary.forEach(act => {
              if (act.title && act.title.length > 200) {
                act.title = act.title.substring(0, 97) + "...";
                needsSave = true;
              }
              if (act.location && act.location.length > 300) {
                act.location = act.location.substring(0, 197) + "...";
                needsSave = true;
              }
              if (act.description && act.description.length > 1000) {
                act.description = act.description.substring(0, 497) + "...";
                needsSave = true;
              }
            });
          }
        });
        if (needsSave) {
          localStorage.setItem('wandersync_trips', JSON.stringify(trips));
        }
      } catch (e) {
        console.error("Error parsing stored trips, falling back to mock data:", e);
        trips = defaultTrips;
      }
    } else {
      // Use default mock data from mockData.js
      trips = defaultTrips;
      localStorage.setItem('wandersync_trips', JSON.stringify(trips));
    }



    // Select Active Trip — prefer 34-day if no explicit selection saved
    const lastActiveTripId = localStorage.getItem('wandersync_active_trip_id');
    if (lastActiveTripId && trips.some(t => t.id === lastActiveTripId)) {
      activeTripId = lastActiveTripId;
    } else if (trips.some(t => t.id === 'trip-japan-34-days')) {
      activeTripId = 'trip-japan-34-days';
    } else if (trips.length > 0) {
      activeTripId = trips[0].id;
    }
  };

  // Get active trip object
  const getActiveTrip = () => {
    return trips.find(t => t.id === activeTripId) || null;
  };

  // Save changes to localStorage and refresh active view
  const saveAndRefresh = () => {
    localStorage.setItem('wandersync_trips', JSON.stringify(trips));
    localStorage.setItem('wandersync_active_trip_id', activeTripId);

    renderApp();
  };

  // ==========================================================================
  // AIRPORT PARSING HELPERS
  // ==========================================================================
  const cleanCityName = (name) => {
    let clean = name.trim();
    // Remove "Aeropuerto Internacional de" or similar prefixes
    clean = clean.replace(/^(aeropuerto internacional (de |del )?|aeropuerto (de |del )?|airport (of )?)/gi, '');
    // Capitalize words
    return clean.split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  const guessAirportCode = (name) => {
    const lower = name.toLowerCase();
    if (lower.includes('angeles') || lower.includes('ángeles')) return 'LAX';
    if (lower.includes('francisco')) return 'SFO';
    if (lower.includes('tokio') || lower.includes('tokyo') || lower.includes('haneda')) return 'HND';
    if (lower.includes('narita')) return 'NRT';
    if (lower.includes('madrid') || lower.includes('barajas')) return 'MAD';
    if (lower.includes('roma') || lower.includes('fiumicino')) return 'FCO';
    if (lower.includes('helsinki')) return 'HEL';
    if (lower.includes('londres') || lower.includes('london') || lower.includes('heathrow')) return 'LHR';
    if (lower.includes('barcelona') || lower.includes('el prat')) return 'BCN';
    if (lower.includes('nueva york') || lower.includes('new york') || lower.includes('jfk')) return 'JFK';
    if (lower.includes('osaka')) return 'KIX';
    if (lower.includes('kioto') || lower.includes('kyoto')) return 'UKY';
    // Fallback to first 3 letters of cleaned name
    const cleaned = cleanCityName(name).replace(/[^a-zA-Z]/g, '').toUpperCase();
    return cleaned.substring(0, 3) || 'AP';
  };

  const parseAirportString = (airportStr) => {
    if (!airportStr) return { code: '???', city: 'Desconocido', full: 'Desconocido' };

    let str = airportStr.trim();
    let code = '';
    let city = '';

    const parenMatch = str.match(/\(([^)]+)\)/);
    if (parenMatch) {
      const inside = parenMatch[1].trim();
      const outside = str.replace(/\([^)]+\)/, '').trim();

      if (inside.length === 3 && inside === inside.toUpperCase()) {
        code = inside;
        city = outside;
      } else if (outside.split(' ')[0].length === 3 && outside.split(' ')[0] === outside.split(' ')[0].toUpperCase()) {
        code = outside.split(' ')[0];
        city = inside;
      } else {
        city = outside;
        code = inside.substring(0, 3).toUpperCase();
      }
    } else {
      const words = str.split(/\s+/);
      if (words[0].length === 3 && words[0] === words[0].toUpperCase() && /^[A-Z]{3}$/.test(words[0])) {
        code = words[0];
        city = words.slice(1).join(' ');
      } else if (words[words.length - 1].length === 3 && words[words.length - 1] === words[words.length - 1].toUpperCase() && /^[A-Z]{3}$/.test(words[words.length - 1])) {
        code = words[words.length - 1];
        city = words.slice(0, -1).join(' ');
      } else {
        city = str;
        code = guessAirportCode(str);
      }
    }

    city = cleanCityName(city);

    return {
      code: code || '???',
      city: city || str,
      full: str
    };
  };

  // ==========================================================================
  // DATE HELPERS
  // ==========================================================================
  const formatDateString = (dateStr) => {
    const d = new Date(dateStr + 'T12:00:00'); // Prevent timezone shifts
    return d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
  };

  const getDayName = (date) => {
    return date.toLocaleDateString('es-ES', { weekday: 'short' }).substring(0, 3);
  };

  const getDaysArray = (start, end) => {
    const dates = [];
    let current = new Date(start + 'T12:00:00');
    const last = new Date(end + 'T12:00:00');

    while (current <= last) {
      dates.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    return dates;
  };

  // ==========================================================================
  // RENDERING COMPONENTS
  // ==========================================================================

  // Render Main Header (Title, Dates, Counts)
  const renderHeader = () => {
    const trip = getActiveTrip();
    const titleEl = document.getElementById('active-trip-title');
    const datesEl = document.getElementById('active-trip-dates');
    const daysIndicator = document.getElementById('days-count');

    if (!trip) {
      titleEl.textContent = "";
      titleEl.style.display = 'none';
      datesEl.style.display = 'none';
      const badge = document.getElementById('header-tab-badge');
      if (badge) badge.style.display = 'none';
      if (daysIndicator) daysIndicator.textContent = "0 días";
      return;
    }

    titleEl.style.display = '';

    const formattedStart = formatDateString(trip.startDate);
    const formattedEnd = formatDateString(trip.endDate);

    // Always hide active-trip-dates subtitle in all tabs as requested
    datesEl.style.display = 'none';

    if (activeTab === 'section-home') {
      titleEl.textContent = trip.title;
    } else if (activeTab === 'section-itinerary') {
      titleEl.textContent = 'Itinerario de Ruta';
    } else {
      let tabTitle = 'Inicio';
      switch (activeTab) {
        case 'section-flights':
          tabTitle = 'Mis Vuelos';
          break;
        case 'section-accommodations':
          tabTitle = 'Alojamientos';
          break;
        case 'section-places':
          tabTitle = 'Lugares que visitar';
          break;
        case 'section-checklist':
          tabTitle = 'Checklist de Sitios';
          break;
        case 'section-documents':
          tabTitle = 'Documentación';
          break;
      }
      titleEl.textContent = tabTitle;
    }

    const days = getDaysArray(trip.startDate, trip.endDate);
    if (daysIndicator) daysIndicator.textContent = `${days.length} ${days.length === 1 ? 'día' : 'días'}`;
  };

  // Render Home Dashboard (Welcome Greeting & Cube Stats)
  const renderHomeDashboard = () => {
    const trip = getActiveTrip();
    const greetingEl = document.getElementById('dashboard-greeting');
    const infoEl = document.getElementById('dashboard-trip-info');

    if (!trip) {
      if (greetingEl) greetingEl.textContent = "¡Crea tu viaje para empezar!";
      if (infoEl) infoEl.textContent = "No hay ningún viaje activo en este momento. Utiliza el chatbot o el botón superior para crear uno nuevo.";

      document.getElementById('stat-itinerary').textContent = "0 días (0 act.)";
      document.getElementById('stat-flights').textContent = "0 vuelos cargados";
      document.getElementById('stat-accommodations').textContent = "0 estancias";
      document.getElementById('stat-documents').textContent = "0 documentos";
      document.getElementById('stat-places').textContent = "0 guardados (0 visitados)";
      document.getElementById('stat-checklist').textContent = "0 de 0 visitados";
      return;
    }

    // Greeting Message
    greetingEl.textContent = `¡Hola, planea tu viaje a ${trip.destination}!`;

    // Calculate countdown
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startDate = new Date(trip.startDate + 'T00:00:00');
    const endDate = new Date(trip.endDate + 'T00:00:00');

    let timeDiff = startDate - today;
    let daysDiff = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

    if (daysDiff > 0) {
      infoEl.textContent = `Tu viaje empieza en ${daysDiff} ${daysDiff === 1 ? 'día' : 'días'} (${formatDateString(trip.startDate)}). ¡Buen viaje! ✈️`;
    } else if (today >= startDate && today <= endDate) {
      infoEl.textContent = `¡Estás en tu viaje! Disfruta de tu estancia en ${trip.destination}. 🌟`;
    } else {
      infoEl.textContent = `Viaje finalizado el ${formatDateString(trip.endDate)}. ¡Esperamos que haya sido en gran experiencia! 🎒`;
    }

    // Set stats for cubes
    const daysArr = getDaysArray(trip.startDate, trip.endDate);
    const actCount = (trip.itinerary || []).length;
    document.getElementById('stat-itinerary').textContent = `${daysArr.length} ${daysArr.length === 1 ? 'día' : 'días'} (${actCount} act.)`;

    const flightCount = (trip.flights || []).length;
    document.getElementById('stat-flights').textContent = `${flightCount} ${flightCount === 1 ? 'vuelo' : 'vuelos'} cargados`;

    const accCount = (trip.accommodations || []).length;
    document.getElementById('stat-accommodations').textContent = `${accCount} ${accCount === 1 ? 'estancia' : 'estancias'}`;

    const docCount = (trip.documents || []).length;
    document.getElementById('stat-documents').textContent = `${docCount} ${docCount === 1 ? 'documento' : 'documentos'}`;

    const places = trip.places || [];
    const placesCount = places.length;
    const visitedCount = places.filter(p => p.visited).length;
    document.getElementById('stat-places').textContent = `${placesCount} guardados (${visitedCount} visitados)`;
    document.getElementById('stat-checklist').textContent = `${visitedCount} de ${placesCount} visitados`;

    // Wire clicks on cubes
    document.querySelectorAll('.dashboard-cube').forEach(cube => {
      cube.onclick = () => {
        const target = cube.dataset.target;
        switchTab(target);
      };
    });

    AppMap.resetView(trip.destination);
  };

  // Render Trips List in Menu Dropdown
  const renderTripsMenu = () => {
    const listEl = document.getElementById('trips-list');
    listEl.innerHTML = '';

    trips.forEach(trip => {
      const isSelected = trip.id === activeTripId;

      const item = document.createElement('div');
      item.className = `trip-item ${isSelected ? 'active' : ''}`;
      item.innerHTML = `
        <div class="trip-item-info">
          <span class="trip-item-name">${trip.title}</span>
          <span class="trip-item-dest">${trip.destination} (${formatDateString(trip.startDate)})</span>
        </div>
        <div class="trip-item-actions">
          <button class="btn-mini-icon btn-edit-trip" data-id="${trip.id}">
            <i class="fa-solid fa-pen"></i>
          </button>
          <button class="btn-mini-icon delete btn-delete-trip" data-id="${trip.id}">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      `;

      // Select trip click
      item.addEventListener('click', (e) => {
        // Prevent trigger if clicking edit/delete buttons
        if (e.target.closest('.btn-edit-trip') || e.target.closest('.btn-delete-trip')) return;

        activeTripId = trip.id;
        activeDay = 1;
        document.getElementById('trips-dropdown').classList.add('hidden');
        saveAndRefresh();
      });

      listEl.appendChild(item);
    });

    // Wire edit & delete buttons
    listEl.querySelectorAll('.btn-edit-trip').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openTripModal(btn.dataset.id);
      });
    });

    listEl.querySelectorAll('.btn-delete-trip').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteTrip(btn.dataset.id);
      });
    });
  };

  // Render Calendar Slider (Stub to prevent crashes since slider was removed)
  const renderCalendarSlider = () => {
    // Left empty intentionally to prevent console errors
  };

  // Render week buttons selector for weekly view
  const renderItineraryWeeks = (days, weeksContainer) => {
    weeksContainer.innerHTML = '';
    const totalWeeks = Math.ceil(days.length / 7);

    for (let w = 1; w <= totalWeeks; w++) {
      const weekBtn = document.createElement('button');
      weekBtn.className = `week-btn ${w === selectedWeek ? 'active' : ''}`;
      weekBtn.textContent = `Semana ${w}`;
      weekBtn.addEventListener('click', () => {
        selectedWeek = w;
        renderActiveSection();
      });
      weeksContainer.appendChild(weekBtn);
    }
  };

  // Render Calendar Grid View
  const renderItineraryCalendar = (days, container) => {
    const calendarGrid = document.createElement('div');
    calendarGrid.className = 'calendar-grid-container';

    // Weekday headers
    const weekDays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    weekDays.forEach(wd => {
      const header = document.createElement('div');
      header.className = 'calendar-grid-day-header';
      header.textContent = wd;
      calendarGrid.appendChild(header);
    });

    const trip = getActiveTrip();

    // Determine start day offset of the first date
    // JS getDay() returns 0 for Sunday, 1 for Monday...
    // We adjust it for European calendar (Monday = 0, Sunday = 6)
    let startDayOfWeek = days[0].getDay();
    let offset = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1;

    // Empty cells before start day
    for (let i = 0; i < offset; i++) {
      const empty = document.createElement('div');
      empty.className = 'calendar-grid-cell empty-cell';
      calendarGrid.appendChild(empty);
    }

    // Renders cells for each day
    days.forEach((date, index) => {
      const dayNum = index + 1;
      const dateStr = date.toISOString().split('T')[0];

      const cell = document.createElement('div');
      cell.className = `calendar-grid-cell ${dayNum === activeDay ? 'active-day-cell' : ''}`;

      // Calculate activity counts to display small badges
      const dayActivities = (trip.itinerary || []).filter(item => parseInt(item.day) === dayNum);
      const dayFlights = (trip.flights || []).filter(f => f.departureTime.split('T')[0] === dateStr);

      const showMonth = index === 0 || date.getDate() === 1;
      const monthLabel = showMonth ? date.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '').toUpperCase() : '';

      cell.innerHTML = `
        <div class="cell-header">
          <span class="cell-number">${date.getDate()}</span>
          ${monthLabel ? `<span class="cell-month">${monthLabel}</span>` : ''}
        </div>
        <div class="cell-day-label">Día ${dayNum}</div>
        <div class="cell-badges">
          ${dayActivities.map(act => `<span class="badge-dot ${act.type}" title="${act.title}"></span>`).join('')}
          ${dayFlights.map(() => `<span class="badge-dot transport" title="Vuelo"></span>`).join('')}
        </div>
      `;

      cell.addEventListener('click', () => {
        activeDay = dayNum;
        renderItinerary();
      });

      calendarGrid.appendChild(cell);
    });

    container.appendChild(calendarGrid);
  };

  const collectMapItemsForDays = (trip, datesArray) => {
    const mapItems = [];
    const dateStrings = datesArray.map(d => d.toISOString().split('T')[0]);

    const tripDays = getDaysArray(trip.startDate, trip.endDate);
    const dayNumbers = datesArray.map(d => {
      const idx = tripDays.findIndex(td => td.toISOString().split('T')[0] === d.toISOString().split('T')[0]);
      return idx >= 0 ? idx + 1 : -1;
    }).filter(n => n > 0);

    if (trip.itinerary) {
      trip.itinerary.forEach(act => {
        if (dayNumbers.includes(parseInt(act.day))) {
          mapItems.push({
            name: act.title,
            location: act.location,
            coords: act.coords,
            type: act.type
          });
        }
      });
    }

    if (trip.accommodations) {
      trip.accommodations.forEach(acc => {
        const overlaps = dateStrings.some(dStr => dStr >= acc.checkIn && dStr < acc.checkOut);
        if (overlaps) {
          mapItems.push({
            name: `Alojamiento: ${acc.name}`,
            location: acc.address,
            coords: acc.coords,
            type: 'lodging'
          });
        }
      });
    }

    if (trip.flights) {
      trip.flights.forEach(flight => {
        const depDateStr = flight.departureTime.split('T')[0];
        if (dateStrings.includes(depDateStr)) {
          mapItems.push({
            name: `Vuelo: ${flight.airline} ${flight.flightNumber}`,
            location: flight.arrivalAirport,
            coords: flight.coords,
            type: 'transport'
          });
        }
      });
    }

    return mapItems;
  };

  const renderCalendarActiveDayTimeline = (days, container) => {
    const trip = getActiveTrip();
    if (!trip) return;

    if (activeDay > days.length) {
      activeDay = 1;
    }

    const searchQuery = document.getElementById('itinerary-search-input')?.value.toLowerCase().trim() || '';
    const typeFilter = document.getElementById('itinerary-filter-type')?.value || 'all';
    const isFiltered = searchQuery.length > 0 || typeFilter !== 'all';

    const date = days[activeDay - 1];
    if (!date) return;

    const dateStr = date.toISOString().split('T')[0];
    const weekdayStr = date.toLocaleDateString('es-ES', { weekday: 'long' });
    const fullDateStr = date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });

    let hotelName = "";
    if (trip.accommodations) {
      const hotel = trip.accommodations.find(acc => {
        const inD = acc.checkIn;
        const outD = acc.checkOut;
        return dateStr >= inD && dateStr < outD;
      });
      if (hotel) {
        hotelName = hotel.name;
      }
    }

    const wrapper = document.createElement('div');
    wrapper.className = 'calendar-day-timeline-wrapper';

    const dayHeader = document.createElement('div');
    dayHeader.className = 'itinerary-day-header calendar-timeline-header';
    dayHeader.innerHTML = `
      <h4>Día ${activeDay} — ${weekdayStr.charAt(0).toUpperCase() + weekdayStr.slice(1)}, ${fullDateStr}</h4>
      ${hotelName ? `<span class="day-hotel-info"><i class="fa-solid fa-hotel"></i> ${hotelName}</span>` : ''}
    `;
    wrapper.appendChild(dayHeader);

    const timelineContainer = document.createElement('div');
    timelineContainer.className = 'itinerary-timeline';
    timelineContainer.style.marginTop = '16px';
    timelineContainer.style.paddingLeft = '28px';

    const dayActivities = (trip.itinerary || [])
      .filter(item => parseInt(item.day) === activeDay)
      .filter(item => {
        const matchesSearch = !searchQuery ||
          item.title.toLowerCase().includes(searchQuery) ||
          (item.location && item.location.toLowerCase().includes(searchQuery)) ||
          (item.description && item.description.toLowerCase().includes(searchQuery));
        const matchesType = typeFilter === 'all' || item.type === typeFilter;
        return matchesSearch && matchesType;
      })
      .map(item => ({ ...item, isFlight: false }));

    const dayFlights = (trip.flights || [])
      .filter(flight => {
        const depD = flight.departureTime.split('T')[0];
        return depD === dateStr;
      })
      .filter(flight => {
        const matchesSearch = !searchQuery ||
          flight.airline.toLowerCase().includes(searchQuery) ||
          flight.flightNumber.toLowerCase().includes(searchQuery) ||
          (flight.departureAirport && flight.departureAirport.toLowerCase().includes(searchQuery)) ||
          (flight.arrivalAirport && flight.arrivalAirport.toLowerCase().includes(searchQuery)) ||
          (flight.notes && flight.notes.toLowerCase().includes(searchQuery));
        const matchesType = typeFilter === 'all' || typeFilter === 'transport';
        return matchesSearch && matchesType;
      })
      .map(flight => ({
        id: flight.id,
        time: flight.departureTime.split('T')[1]?.substring(0, 5) || "00:00",
        title: `Vuelo: ${flight.airline} ${flight.flightNumber}`,
        location: `${flight.departureAirport} → ${flight.arrivalAirport}`,
        description: flight.notes || '',
        type: 'transport',
        isFlight: true,
        flightData: flight
      }));

    const allEvents = [...dayActivities, ...dayFlights].sort((a, b) => a.time.localeCompare(b.time));

    if (allEvents.length === 0) {
      const freeDay = document.createElement('div');
      freeDay.className = 'day-free-alert';
      freeDay.innerHTML = isFiltered
        ? `<i class="fa-solid fa-magnifying-glass" style="margin-right:6px;"></i> Ninguna actividad coincide con los filtros`
        : `<i class="fa-regular fa-calendar-check" style="margin-right:6px;"></i> Día libre según el documento`;
      timelineContainer.appendChild(freeDay);
    } else {
      allEvents.forEach(item => {
        const card = document.createElement('div');
        card.className = `timeline-item ${item.type}`;
        card.innerHTML = `
          <div class="timeline-icon"></div>
          <div class="timeline-card" data-id="${item.id}">
            <div class="timeline-time-badge">
              <i class="fa-regular fa-clock"></i> ${item.time}
            </div>
            <h4 class="timeline-title">${item.title}</h4>
            ${item.description ? `<p class="timeline-desc">${item.description}</p>` : ''}
            <div class="timeline-location btn-focus-location" data-lat="${item.coords?.lat || ''}" data-lng="${item.coords?.lng || ''}">
              <i class="fa-solid fa-location-dot"></i> <span>${item.location}</span>
            </div>
            <div class="card-actions-hover">
              <button class="btn-mini-icon btn-edit-activity" data-id="${item.id}" data-is-flight="${item.isFlight}">
                <i class="fa-solid fa-pen"></i>
              </button>
            </div>
          </div>
        `;

        card.querySelector('.timeline-card').style.cursor = 'pointer';
        card.querySelector('.timeline-card').addEventListener('click', (e) => {
          if (e.target.closest('.btn-edit-activity')) {
            return;
          }

          const lat = parseFloat(item.coords?.lat);
          const lng = parseFloat(item.coords?.lng);
          if (!isNaN(lat) && !isNaN(lng)) {
            AppMap.focusOn(lat, lng, 16, item.location);
            showMobileMap(true);
          } else if (item.location) {
            AppMap.focusOn(null, null, 16, item.location);
            showMobileMap(true);
          }
        });

        card.querySelector('.btn-edit-activity').addEventListener('click', (e) => {
          e.stopPropagation();
          if (item.isFlight) {
            openFlightModal(item.id);
          } else {
            openActivityModal(item.id);
          }
        });

        timelineContainer.appendChild(card);
      });
    }

    wrapper.appendChild(timelineContainer);
    container.appendChild(wrapper);

    const activeDate = days[activeDay - 1];
    const mapItems = collectMapItemsForDays(trip, [activeDate]);
    AppMap.updateMarkers(mapItems);
  };

  // Render Itinerary (Timeline)
  const renderItinerary = () => {
    const container = document.getElementById('itinerary-timeline');
    container.innerHTML = '';

    const trip = getActiveTrip();
    if (!trip) {
      container.innerHTML = `<div class="modal-info-text text-center py-4">No hay datos de viaje disponibles.</div>`;
      return;
    }

    // Capture search & filter inputs
    const searchQuery = document.getElementById('itinerary-search-input')?.value.toLowerCase().trim() || '';
    const typeFilter = document.getElementById('itinerary-filter-type')?.value || 'all';
    const isFiltered = searchQuery.length > 0 || typeFilter !== 'all';

    const days = getDaysArray(trip.startDate, trip.endDate);
    const weeksContainer = document.getElementById('itinerary-weeks-container');

    if (itineraryView === 'week') {
      if (weeksContainer) weeksContainer.classList.remove('hidden');
      renderItineraryWeeks(days, weeksContainer);
    } else {
      if (weeksContainer) weeksContainer.classList.add('hidden');
    }

    if (itineraryView === 'calendar') {
      const headingLabel = document.getElementById('current-day-label');
      if (headingLabel) headingLabel.textContent = "Calendario del Viaje";
      renderItineraryCalendar(days, container);
      renderCalendarActiveDayTimeline(days, container);
      return;
    }

    // Full View or Week View
    let daysToRender = [];
    if (itineraryView === 'week') {
      const startIndex = (selectedWeek - 1) * 7;
      daysToRender = days.slice(startIndex, startIndex + 7);
      const headingLabel = document.getElementById('current-day-label');
      if (headingLabel) {
        headingLabel.textContent = `Semana ${selectedWeek} (Días ${startIndex + 1} al ${Math.min(startIndex + 7, days.length)})`;
      }
    } else {
      daysToRender = days;
      const headingLabel = document.getElementById('current-day-label');
      if (headingLabel) {
        headingLabel.textContent = isFiltered ? "Resultados del Filtro" : `Itinerario Completo (${days.length} días)`;
      }
    }

    let renderedDaysCount = 0;

    daysToRender.forEach((date) => {
      // Find the absolute day number in the trip (1-indexed)
      const absDayIndex = days.indexOf(date);
      const dayNum = absDayIndex + 1;

      const dateStr = date.toISOString().split('T')[0];
      const weekdayStr = date.toLocaleDateString('es-ES', { weekday: 'long' });
      const fullDateStr = date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });

      // Determine if there is a hotel check-in covering this night
      let hotelName = "";
      if (trip.accommodations) {
        const hotel = trip.accommodations.find(acc => {
          const inD = acc.checkIn;
          const outD = acc.checkOut;
          return dateStr >= inD && dateStr < outD;
        });
        if (hotel) {
          hotelName = hotel.name;
        }
      }

      // Filter events on this day
      // 1. Activities with matching relative day and filter
      const dayActivities = (trip.itinerary || [])
        .filter(item => parseInt(item.day) === dayNum)
        .filter(item => {
          const matchesSearch = !searchQuery ||
            item.title.toLowerCase().includes(searchQuery) ||
            (item.location && item.location.toLowerCase().includes(searchQuery)) ||
            (item.description && item.description.toLowerCase().includes(searchQuery));
          const matchesType = typeFilter === 'all' || item.type === typeFilter;
          return matchesSearch && matchesType;
        })
        .map(item => ({ ...item, isFlight: false }));

      // 2. Flights on this day (departing) and filter
      const dayFlights = (trip.flights || [])
        .filter(flight => {
          const depD = flight.departureTime.split('T')[0];
          return depD === dateStr;
        })
        .filter(flight => {
          const matchesSearch = !searchQuery ||
            flight.airline.toLowerCase().includes(searchQuery) ||
            flight.flightNumber.toLowerCase().includes(searchQuery) ||
            (flight.departureAirport && flight.departureAirport.toLowerCase().includes(searchQuery)) ||
            (flight.arrivalAirport && flight.arrivalAirport.toLowerCase().includes(searchQuery)) ||
            (flight.notes && flight.notes.toLowerCase().includes(searchQuery));
          const matchesType = typeFilter === 'all' || typeFilter === 'transport';
          return matchesSearch && matchesType;
        })
        .map(flight => ({
          id: flight.id,
          time: flight.departureTime.split('T')[1]?.substring(0, 5) || "00:00",
          title: `Vuelo: ${flight.airline} ${flight.flightNumber}`,
          location: `${flight.departureAirport} → ${flight.arrivalAirport}`,
          description: flight.notes || '',
          type: 'transport',
          isFlight: true,
          flightData: flight
        }));

      // Merge and sort all events by time
      const allEvents = [...dayActivities, ...dayFlights].sort((a, b) => a.time.localeCompare(b.time));

      // Skip rendering day completely if empty and filtering
      if (allEvents.length === 0 && isFiltered) {
        return;
      }

      renderedDaysCount++;

      // Day block div
      const dayBlock = document.createElement('div');
      dayBlock.className = 'itinerary-day-block';

      // Day header
      const dayHeader = document.createElement('div');
      dayHeader.className = 'itinerary-day-header';
      dayHeader.innerHTML = `
        <h4>Día ${dayNum} — ${weekdayStr.charAt(0).toUpperCase() + weekdayStr.slice(1)}, ${fullDateStr}</h4>
        ${hotelName ? `<span class="day-hotel-info"><i class="fa-solid fa-hotel"></i> ${hotelName}</span>` : ''}
      `;
      dayBlock.appendChild(dayHeader);

      if (allEvents.length === 0) {
        const freeDay = document.createElement('div');
        freeDay.className = 'day-free-alert';
        freeDay.innerHTML = `<i class="fa-regular fa-calendar-check" style="margin-right:6px;"></i> Día libre según el documento`;
        dayBlock.appendChild(freeDay);
      } else {
        allEvents.forEach(item => {
          const card = document.createElement('div');
          card.className = `timeline-item ${item.type}`;
          card.innerHTML = `
            <div class="timeline-icon"></div>
            <div class="timeline-card" data-id="${item.id}">
              <div class="timeline-time-badge">
                <i class="fa-regular fa-clock"></i> ${item.time}
              </div>
              <h4 class="timeline-title">${item.title}</h4>
              ${item.description ? `<p class="timeline-desc">${item.description}</p>` : ''}
              <div class="timeline-location btn-focus-location" data-lat="${item.coords?.lat || ''}" data-lng="${item.coords?.lng || ''}">
                <i class="fa-solid fa-location-dot"></i> <span>${item.location}</span>
              </div>
              <div class="card-actions-hover">
                <button class="btn-mini-icon btn-edit-activity" data-id="${item.id}" data-is-flight="${item.isFlight}">
                  <i class="fa-solid fa-pen"></i>
                </button>
              </div>
            </div>
          `;

          // Card action: Click card to focus map, edit button to open modal
          card.querySelector('.timeline-card').style.cursor = 'pointer';
          card.querySelector('.timeline-card').addEventListener('click', (e) => {
            if (e.target.closest('.btn-edit-activity')) {
              return;
            }

            const lat = parseFloat(item.coords?.lat);
            const lng = parseFloat(item.coords?.lng);
            if (!isNaN(lat) && !isNaN(lng)) {
              AppMap.focusOn(lat, lng, 16, item.location);
              showMobileMap(true);
            } else if (item.location) {
              AppMap.focusOn(null, null, 16, item.location);
              showMobileMap(true);
            }
          });

          card.querySelector('.btn-edit-activity').addEventListener('click', (e) => {
            e.stopPropagation();
            if (item.isFlight) {
              openFlightModal(item.id);
            } else {
              openActivityModal(item.id);
            }
          });

          dayBlock.appendChild(card);
        });
      }

      container.appendChild(dayBlock);
    });

    if (renderedDaysCount === 0 && isFiltered) {
      container.innerHTML = `
        <div style="text-align: center; padding: 40px 16px; color: var(--text-secondary);">
          <i class="fa-solid fa-calendar-xmark" style="font-size: 36px; color: var(--text-light); margin-bottom: 12px; display:block;"></i>
          <p style="font-size: 14px; font-weight: 500;">No hay actividades que coincidan con la búsqueda.</p>
        </div>
      `;
    }

    // Update Map with all markers (activities, hotels, flights) from rendered days
    let renderedDates = [];
    if (itineraryView === 'week') {
      const startIndex = (selectedWeek - 1) * 7;
      renderedDates = days.slice(startIndex, startIndex + 7);
    } else {
      renderedDates = days;
    }

    let mapItems = collectMapItemsForDays(trip, renderedDates);

    // Sync map markers with active search/type filters if any
    if (isFiltered) {
      mapItems = mapItems.filter(item => {
        const matchesSearch = !searchQuery ||
          item.name.toLowerCase().includes(searchQuery) ||
          (item.location && item.location.toLowerCase().includes(searchQuery));
        const matchesType = typeFilter === 'all' || item.type === typeFilter;
        return matchesSearch && matchesType;
      });
    }

    AppMap.updateMarkers(mapItems);
  };

  // Render Flights List
  const renderFlights = () => {
    const container = document.getElementById('flights-list');
    container.innerHTML = '';

    const trip = getActiveTrip();
    if (!trip || !trip.flights || trip.flights.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 40px 16px; color: var(--text-secondary);">
          <i class="fa-solid fa-plane-departure" style="font-size: 36px; color: var(--text-light); margin-bottom: 12px; display:block;"></i>
          <p style="font-size: 14px; font-weight: 500;">No tienes vuelos registrados para este viaje.</p>
        </div>
      `;
      AppMap.updateMarkers([]);
      return;
    }

    trip.flights.forEach(flight => {
      const depDate = new Date(flight.departureTime);
      const arrDate = new Date(flight.arrivalTime);

      const formatTime = (d) => d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
      const formatDate = (d) => d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });

      const depInfo = parseAirportString(flight.departureAirport);
      const arrInfo = parseAirportString(flight.arrivalAirport);

      const card = document.createElement('div');
      card.className = 'card-item flight-card';
      card.innerHTML = `
        <div class="flight-header">
          <span class="flight-airline"><i class="fa-solid fa-plane-circle-check"></i> ${flight.airline}</span>
          <span class="flight-number">${flight.flightNumber}</span>
        </div>
        <div class="flight-route-display">
          <div class="flight-airport origin">
            <span class="flight-label">ORIGEN</span>
            <span class="airport-code">${depInfo.code}</span>
            <span class="airport-city" title="${depInfo.full}">${depInfo.city}</span>
            <span class="airport-time">${formatDate(depDate)} — ${formatTime(depDate)} h</span>
          </div>
          <div class="flight-separator">
            <i class="fa-solid fa-plane"></i>
            <div class="flight-line"></div>
          </div>
          <div class="flight-airport destination btn-focus-location" data-lat="${flight.coords?.lat || ''}" data-lng="${flight.coords?.lng || ''}" style="cursor:pointer;">
            <span class="flight-label">DESTINO</span>
            <span class="airport-code">${arrInfo.code}</span>
            <span class="airport-city" title="${arrInfo.full}">${arrInfo.city}</span>
            <span class="airport-time">${formatDate(arrDate)} — ${formatTime(arrDate)} h</span>
          </div>
        </div>
        <div class="flight-ticket-divider"></div>
        <div class="flight-footer">
          <span class="flight-ref">Reserva: <strong>${flight.bookingRef || 'N/D'}</strong></span>
          ${flight.notes ? `<span class="flight-notes"><strong>Nota:</strong> ${flight.notes}</span>` : ''}
        </div>
        <div class="card-actions-hover">
          <button class="btn-mini-icon btn-edit-flight" data-id="${flight.id}">
            <i class="fa-solid fa-pen"></i>
          </button>
        </div>
      `;

      card.querySelector('.btn-edit-flight').addEventListener('click', (e) => {
        e.stopPropagation();
        openFlightModal(flight.id);
      });

      card.style.cursor = 'pointer';
      card.addEventListener('click', (e) => {
        if (e.target.closest('.btn-edit-flight')) {
          return;
        }

        const lat = parseFloat(flight.coords?.lat);
        const lng = parseFloat(flight.coords?.lng);
        if (!isNaN(lat) && !isNaN(lng)) {
          AppMap.focusOn(lat, lng, 12, flight.arrivalAirport);
          showMobileMap(true);
        } else if (flight.arrivalAirport) {
          AppMap.focusOn(null, null, 12, flight.arrivalAirport);
          showMobileMap(true);
        }
      });

      container.appendChild(card);
    });

    // Update map with flight arrival coordinates
    AppMap.updateMarkers(trip.flights);
  };

  // Render Accommodations
  const renderAccommodations = () => {
    const container = document.getElementById('accommodations-list');
    container.innerHTML = '';

    const trip = getActiveTrip();
    if (!trip || !trip.accommodations || trip.accommodations.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 40px 16px; color: var(--text-secondary);">
          <i class="fa-solid fa-hotel" style="font-size: 36px; color: var(--text-light); margin-bottom: 12px; display:block;"></i>
          <p style="font-size: 14px; font-weight: 500;">No tienes alojamientos cargados.</p>
        </div>
      `;
      AppMap.updateMarkers([]);
      return;
    }

    trip.accommodations.forEach(acc => {
      const card = document.createElement('div');
      card.className = 'card-item';
      card.style.cursor = 'pointer'; // Show pointer cursor to make it clear the card is clickable
      card.innerHTML = `
        <div class="acc-header">
          <span class="acc-booking-ref">Confirmación: ${acc.bookingRef || 'N/D'}</span>
          <h4 class="acc-title">${acc.name}</h4>
        </div>
        
        <div class="acc-dates-grid">
          <div class="acc-date-item">
            <span class="acc-date-label">Check-in</span>
            <span class="acc-date-val">${formatDateString(acc.checkIn)}</span>
          </div>
          <div class="acc-date-item">
            <span class="acc-date-label">Check-out</span>
            <span class="acc-date-val">${formatDateString(acc.checkOut)}</span>
          </div>
        </div>

        <div class="acc-info-row">
          <div class="acc-detail-item acc-address-link" data-lat="${acc.coords?.lat || ''}" data-lng="${acc.coords?.lng || ''}">
            <i class="fa-solid fa-location-dot"></i>
            <span>${acc.address}</span>
          </div>
          ${acc.notes ? `
            <div class="acc-detail-item">
              <i class="fa-solid fa-note-sticky"></i>
              <span>${acc.notes}</span>
            </div>
          ` : ''}
        </div>

        <div class="card-actions-hover">
          <button class="btn-mini-icon btn-edit-accommodation" data-id="${acc.id}">
            <i class="fa-solid fa-pen"></i>
          </button>
        </div>
      `;

      // Clicking the card focuses/loads it on the map
      card.addEventListener('click', (e) => {
        if (e.target.closest('.btn-edit-accommodation')) {
          e.stopPropagation();
          openAccommodationModal(acc.id);
          return;
        }

        // Load and focus on the map
        const lat = parseFloat(acc.coords?.lat);
        const lng = parseFloat(acc.coords?.lng);
        const query = (acc.name || "") + (acc.address ? ", " + acc.address : "");
        if (!isNaN(lat) && !isNaN(lng)) {
          AppMap.focusOn(lat, lng, 16, query);
          showMobileMap(true);
        } else if (query.trim()) {
          AppMap.focusOn(null, null, 16, query);
          showMobileMap(true);
        }
      });

      container.appendChild(card);
    });

    // Update map with accommodation coordinates
    AppMap.updateMarkers(trip.accommodations);
  };

  // Render Places (Bucket List)
  // Render Places (Bucket List)
  const renderPlaces = () => {
    const container = document.getElementById('places-list');
    container.innerHTML = '';

    const trip = getActiveTrip();
    if (!trip || !trip.places || trip.places.length === 0) {
      container.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 40px 16px; color: var(--text-secondary);">
          <i class="fa-solid fa-map-pin" style="font-size: 36px; color: var(--text-light); margin-bottom: 12px; display:block;"></i>
          <p style="font-size: 14px; font-weight: 500;">Tu lista de deseos de lugares está vacía.</p>
        </div>
      `;
      AppMap.updateMarkers([]);
      return;
    }

    const KNOWN_CITIES = [
      { name: 'Tokio', match: ['tokyo', 'tokio', 'shibuya', 'shinjuku', 'asakusa', 'chiyoda', 'akihabara', 'ueno'] },
      { name: 'Kioto', match: ['kyoto', 'kioto', 'arashiyama', 'gion', 'fushimi', 'uji'] },
      { name: 'Osaka', match: ['osaka', 'namba', 'umeda', 'dotonbori'] },
      { name: 'Kanazawa', match: ['kanazawa'] },
      { name: 'Takayama', match: ['takayama'] },
      { name: 'Shirakawa-go', match: ['shirakawa'] },
      { name: 'Gokayama', match: ['gokayama'] },
      { name: 'Monte Fuji', match: ['fuji', 'kawaguchi', 'chureito', 'shin-fuji'] },
      { name: 'Los Ángeles', match: ['los angeles', 'los ángeles', 'l.a.', 'hollywood', 'santa monica', 'sunset blvd'] },
      { name: 'San Francisco', match: ['san francisco', 's.f.', 'fisherman', 'golden gate', 'alcatraz'] },
      { name: 'Londres', match: ['london', 'londres', 'heathrow'] },
      { name: 'Helsinki', match: ['helsinki'] },
      { name: 'Madrid', match: ['madrid', 'barajas'] }
    ];

    const getCityOfPlace = (place) => {
      const nameLower = (place.name || '').toLowerCase();
      const addressLower = (place.address || '').toLowerCase();
      const notesLower = (place.notes || '').toLowerCase();

      for (const city of KNOWN_CITIES) {
        for (const pattern of city.match) {
          if (nameLower.includes(pattern) || addressLower.includes(pattern) || notesLower.includes(pattern)) {
            return city.name;
          }
        }
      }

      // Try to parse from address (take last/second-to-last comma separated element)
      if (place.address && place.address.includes(',')) {
        const parts = place.address.split(',').map(p => p.trim());
        if (parts.length >= 2) {
          for (let i = parts.length - 1; i >= 0; i--) {
            const part = parts[i];
            if (part.toLowerCase() === 'japan' || part.toLowerCase() === 'united states' || part.toLowerCase() === 'usa' || part.toLowerCase() === 'spain' || part.toLowerCase() === 'uk') continue;
            if (/^\d{3}-\d{4}$/.test(part) || /^\d{5}$/.test(part) || /^[A-Z]{1,2}\d{1,2}[A-Z]?\s*\d[A-Z]{2}$/i.test(part)) continue;
            const cleaned = part.replace(/\b\d+-\d+\b/g, '').replace(/\b\d+\b/g, '').trim();
            if (cleaned.length > 2) {
              return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
            }
          }
        }
      }

      return 'Otros Destinos';
    };

    const getPlaceSubCategory = (place) => {
      const cat = (place.category || '').toLowerCase();
      if (cat.includes('comida') || cat.includes('restaurante') || cat.includes('food')) {
        return 'food';
      }
      if (cat.includes('compra') || cat.includes('tienda') || cat.includes('shopping')) {
        return 'shopping';
      }
      return 'sightseeing';
    };

    const searchQuery = document.getElementById('places-search-input').value.toLowerCase().trim();
    const categoryFilter = document.getElementById('places-filter-category').value;

    const filtered = trip.places.filter(place => {
      const matchesSearch = place.name.toLowerCase().includes(searchQuery) ||
        (place.address && place.address.toLowerCase().includes(searchQuery)) ||
        (place.notes && place.notes.toLowerCase().includes(searchQuery));
      const matchesCat = categoryFilter === 'all' || place.category === categoryFilter;
      return matchesSearch && matchesCat;
    });

    if (filtered.length === 0) {
      container.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 20px; color: var(--text-secondary);">
          <p style="font-size: 13px;">Ningún lugar coincide con la búsqueda o filtro.</p>
        </div>
      `;
      AppMap.updateMarkers([]);
      return;
    }

    // Group filtered places by city and sub-category
    const grouped = {};
    filtered.forEach(place => {
      const city = getCityOfPlace(place);
      const subcat = getPlaceSubCategory(place);

      if (!grouped[city]) {
        grouped[city] = {
          sightseeing: [],
          food: [],
          shopping: []
        };
      }
      grouped[city][subcat].push(place);
    });

    // Make the grid-layout column count adapt
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.gap = '16px';

    const cities = Object.keys(grouped).sort();
    const isSearching = searchQuery.length > 0;

    cities.forEach((city, index) => {
      const cityGroup = grouped[city];
      const totalCityPlaces = cityGroup.sightseeing.length + cityGroup.food.length + cityGroup.shopping.length;

      const cityAccGroup = document.createElement('div');
      cityAccGroup.className = 'city-accordion-group';

      // Auto expand first city or if searching
      const isExpanded = isSearching || index === 0;
      if (isExpanded) {
        cityAccGroup.classList.remove('collapsed');
      } else {
        cityAccGroup.classList.add('collapsed');
      }

      cityAccGroup.innerHTML = `
        <div class="city-accordion-header">
          <div class="city-accordion-title">
            <i class="fa-solid fa-city"></i>
            <span>${city.toUpperCase()}</span>
            <span class="city-count-badge">${totalCityPlaces}</span>
          </div>
          <i class="fa-solid fa-chevron-down accordion-arrow ${isExpanded ? 'rotated' : ''}"></i>
        </div>
        <div class="city-accordion-content ${isExpanded ? '' : 'hidden'}">
          <!-- Sub-categories -->
        </div>
      `;

      const contentArea = cityAccGroup.querySelector('.city-accordion-content');
      const headerArea = cityAccGroup.querySelector('.city-accordion-header');
      const arrowIcon = cityAccGroup.querySelector('.accordion-arrow');

      headerArea.addEventListener('click', () => {
        const collapsed = cityAccGroup.classList.toggle('collapsed');
        if (collapsed) {
          contentArea.classList.add('hidden');
          arrowIcon.classList.remove('rotated');
        } else {
          contentArea.classList.remove('hidden');
          arrowIcon.classList.add('rotated');
        }
      });

      // Render Sub-categories: Sightseeing, Food, Shopping
      const subcats = [
        { key: 'sightseeing', label: 'Sitios y Monumentos', icon: 'fa-landmark' },
        { key: 'food', label: 'Restaurantes y Comida', icon: 'fa-utensils' },
        { key: 'shopping', label: 'Tiendas y Compras', icon: 'fa-bag-shopping' }
      ];

      subcats.forEach(sub => {
        const placesInSub = cityGroup[sub.key] || [];
        const subCount = placesInSub.length;

        // Hide sub-category accordion if empty to make layout clean
        if (subCount === 0) return;

        const subcatAcc = document.createElement('div');
        subcatAcc.className = `subcat-accordion ${sub.key}`;

        // Subcategories are expanded by default if they have elements
        subcatAcc.innerHTML = `
          <div class="subcat-accordion-header">
            <div class="subcat-accordion-title">
              <i class="fa-solid ${sub.icon}"></i>
              <span>${sub.label}</span>
              <span class="subcat-count-badge">${subCount}</span>
            </div>
            <i class="fa-solid fa-chevron-down accordion-arrow rotated"></i>
          </div>
          <div class="subcat-accordion-content">
            <!-- List of places -->
          </div>
        `;

        const subContent = subcatAcc.querySelector('.subcat-accordion-content');
        const subHeader = subcatAcc.querySelector('.subcat-accordion-header');
        const subArrow = subcatAcc.querySelector('.accordion-arrow');

        subHeader.addEventListener('click', () => {
          const collapsed = subcatAcc.classList.toggle('collapsed');
          if (collapsed) {
            subContent.classList.add('hidden');
            subArrow.classList.remove('rotated');
          } else {
            subContent.classList.remove('hidden');
            subArrow.classList.add('rotated');
          }
        });

        placesInSub.forEach(place => {
          const item = document.createElement('div');
          item.className = 'place-list-item';
          item.innerHTML = `
            <label class="place-item-label">
              <input type="checkbox" class="place-visited-cb" ${place.visited ? 'checked' : ''}>
              <span class="custom-checkbox-box"></span>
              <div class="place-item-details">
                <span class="place-item-name">${place.name}</span>
                <span class="place-item-address"><i class="fa-solid fa-location-dot"></i> ${place.address || 'Sin dirección registrada'}</span>
                ${place.notes ? `<span class="place-item-notes">${place.notes}</span>` : ''}
              </div>
            </label>
            <div class="place-item-actions">
              <button class="btn-mini-icon btn-locate-place" title="Ubicar en mapa">
                <i class="fa-solid fa-crosshairs"></i>
              </button>
              <button class="btn-mini-icon btn-edit-place" title="Editar lugar">
                <i class="fa-solid fa-pen"></i>
              </button>
            </div>
          `;

          // Visited toggle event listener
          item.querySelector('.place-visited-cb').addEventListener('change', (e) => {
            place.visited = e.target.checked;
            localStorage.setItem('wandersync_trips', JSON.stringify(trips));
            // Trigger checklist tab and dashboard refresh silently if they exist
            renderChecklist();
            // Also refresh map markers dynamically
            AppMap.updateMarkers(filtered);
          });

          // Focus marker on map listener
          item.querySelector('.btn-locate-place').addEventListener('click', (e) => {
            e.stopPropagation();
            const query = (place.name || "") + (place.address ? ", " + place.address : "");
            if (place.coords && !isNaN(place.coords.lat) && !isNaN(place.coords.lng)) {
              AppMap.focusOn(place.coords.lat, place.coords.lng, 15, query);
              showMobileMap(true);
            } else if (query.trim()) {
              AppMap.focusOn(null, null, 15, query);
              showMobileMap(true);
            }
          });

          // Edit place listener
          item.querySelector('.btn-edit-place').addEventListener('click', (e) => {
            e.stopPropagation();
            openPlaceModal(place.id);
          });

          subContent.appendChild(item);
        });

        contentArea.appendChild(subcatAcc);
      });

      // Append city group to main container
      container.appendChild(cityAccGroup);
    });

    // Update map with active filtered places
    AppMap.updateMarkers(filtered);
  };

  // Render Documents Section
  const renderDocuments = () => {
    const container = document.getElementById('documents-list');
    container.innerHTML = '';

    const trip = getActiveTrip();
    if (!trip || !trip.documents || trip.documents.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 40px 16px; color: var(--text-secondary);">
          <i class="fa-solid fa-file-shield" style="font-size: 36px; color: var(--text-light); margin-bottom: 12px; display:block;"></i>
          <p style="font-size: 14px; font-weight: 500;">No hay documentos registrados para este viaje.</p>
          <p style="font-size: 12px; color: var(--text-light); margin-top: 4px;">Guarda aquí tus pasaportes, seguros o confirmaciones de viaje.</p>
        </div>
      `;
      AppMap.updateMarkers([]);
      return;
    }

    trip.documents.forEach(doc => {
      const card = document.createElement('div');
      card.className = 'card-item doc-card';
      card.innerHTML = `
        <div class="doc-header">
          <h4 class="doc-title">${doc.title}</h4>
          <span class="doc-cat-badge ${doc.category.toLowerCase().replace('/', '-')}">${doc.category}</span>
        </div>
        <div class="doc-meta">
          <div class="doc-meta-item">
            <i class="fa-solid fa-hashtag"></i>
            <span>Ref: <strong>${doc.reference || 'N/D'}</strong></span>
          </div>
          ${doc.expiryDate ? `
            <div class="doc-meta-item">
              <i class="fa-solid fa-calendar-xmark"></i>
              <span>Vence: <strong>${formatDateString(doc.expiryDate)}</strong></span>
            </div>
          ` : ''}
        </div>
        ${doc.notes ? `<div class="doc-notes-box">${doc.notes}</div>` : ''}
        <div class="doc-footer">
          <div style="display:flex; flex-direction:column; gap:4px; align-items:flex-start;">
            ${doc.url ? `
              <a href="${doc.url}" target="_blank" class="doc-link">
                <i class="fa-solid fa-arrow-up-right-from-square"></i> Ver Enlace Oficial
              </a>
            ` : ''}
            ${doc.fileDataUrl ? `
              <a href="${doc.fileDataUrl}" download="${doc.fileName}" class="doc-file-link" style="font-size:12px; font-weight:600; color:var(--color-transport); display:flex; align-items:center; gap:4px;">
                <i class="fa-solid fa-file-arrow-down"></i> Descargar Adjunto (${doc.fileName})
              </a>
            ` : ''}
          </div>
          <button class="btn-mini-icon btn-edit-document" data-id="${doc.id}">
            <i class="fa-solid fa-pen"></i>
          </button>
        </div>
      `;

      card.querySelector('.btn-edit-document').addEventListener('click', () => {
        openDocumentModal(doc.id);
      });

      container.appendChild(card);
    });

    AppMap.resetView(trip.destination);
  };

  // Render Checklist Section
  const renderChecklist = () => {
    const trip = getActiveTrip();
    const progressText = document.getElementById('checklist-progress-text');
    const progressBar = document.getElementById('checklist-progress-bar');
    const sightseeingList = document.getElementById('checklist-group-sightseeing');
    const foodList = document.getElementById('checklist-group-food');
    const shoppingList = document.getElementById('checklist-group-shopping');

    if (!trip) {
      if (progressText && progressBar) {
        progressText.textContent = `Completado: 0 de 0 sitios (0%)`;
        progressBar.style.width = `0%`;
      }
      if (sightseeingList) sightseeingList.innerHTML = `<div class="checklist-empty-message">No hay sitios o monumentos en esta sección de la lista.</div>`;
      if (foodList) foodList.innerHTML = `<div class="checklist-empty-message">No hay restaurantes en esta sección de la lista.</div>`;
      if (shoppingList) shoppingList.innerHTML = `<div class="checklist-empty-message">No hay tiendas o compras en esta sección de la lista.</div>`;
      return;
    }

    const places = trip.places || [];
    const totalCount = places.length;
    const visitedCount = places.filter(p => p.visited).length;

    // Update progress bar
    if (progressText && progressBar) {
      const percentage = totalCount > 0 ? Math.round((visitedCount / totalCount) * 100) : 0;
      progressText.textContent = `Completado: ${visitedCount} de ${totalCount} sitios (${percentage}%)`;
      progressBar.style.width = `${percentage}%`;
    }

    sightseeingList.innerHTML = '';
    foodList.innerHTML = '';
    shoppingList.innerHTML = '';

    // Grouping logic
    places.forEach(place => {
      const item = document.createElement('div');
      item.className = 'checklist-item';

      // Determine division and color category
      let division = 'sightseeing';
      const cat = (place.category || '').toLowerCase();

      if (cat === 'comida') {
        division = 'food';
      } else if (cat === 'compras') {
        division = 'shopping';
      }

      item.classList.add(division);

      item.innerHTML = `
        <label class="checklist-item-label">
          <input type="checkbox" class="checklist-cb" ${place.visited ? 'checked' : ''}>
          <span class="custom-checkbox-box"></span>
          <div class="checklist-item-details">
            <span class="checklist-item-name">${place.name}</span>
            <span class="checklist-item-subtext">${place.address || place.notes || 'Sin dirección registrada'}</span>
          </div>
        </label>
        <button class="btn-mini-icon btn-edit-checklist-item" title="Editar sitio">
          <i class="fa-solid fa-pen"></i>
        </button>
      `;

      // Visited toggle event listener
      item.querySelector('.checklist-cb').addEventListener('change', (e) => {
        place.visited = e.target.checked;
        localStorage.setItem('wandersync_trips', JSON.stringify(trips));
        // Update stats and progress bar inline
        const newVisited = places.filter(p => p.visited).length;
        const newPercent = totalCount > 0 ? Math.round((newVisited / totalCount) * 100) : 0;
        progressText.textContent = `Completado: ${newVisited} de ${totalCount} sitios (${newPercent}%)`;
        progressBar.style.width = `${newPercent}%`;
        // Also refresh map markers dynamically
        AppMap.updateMarkers(places);
      });

      // Edit item event listener
      item.querySelector('.btn-edit-checklist-item').addEventListener('click', () => {
        openPlaceModal(place.id);
      });

      // Append to the appropriate list container
      if (division === 'food') {
        foodList.appendChild(item);
      } else if (division === 'shopping') {
        shoppingList.appendChild(item);
      } else {
        sightseeingList.appendChild(item);
      }
    });

    // Handle empty groups message
    const checkEmptyGroup = (elementList, categoryName) => {
      if (elementList.children.length === 0) {
        elementList.innerHTML = `
          <div class="checklist-empty-message">
            No hay ${categoryName} en esta sección de la lista.
          </div>
        `;
      }
    };

    checkEmptyGroup(sightseeingList, 'sitios o monumentos');
    checkEmptyGroup(foodList, 'restaurantes');
    checkEmptyGroup(shoppingList, 'tiendas o compras');
  };

  // Check if a tab is map-free (doesn't need/show map panel)
  const isMapFreeTab = (tabId) => {
    return tabId === 'section-home' || tabId === 'section-documents';
  };

  // Hide or show the floating mobile map button based on active tab
  const updateMobileMapToggleVisibility = (targetSectionId) => {
    const toggleBtn = document.getElementById('btn-mobile-map-toggle');
    if (!toggleBtn) return;
    if (isMapFreeTab(targetSectionId)) {
      toggleBtn.style.setProperty('display', 'none', 'important');
    } else {
      toggleBtn.style.setProperty('display', '', '');
    }
  };

  // Update header tab badge dynamically
  const updateHeaderTabBadge = (targetSectionId) => {
    const badge = document.getElementById('header-tab-badge');
    if (!badge) return;

    const trip = getActiveTrip();
    if (!trip) {
      badge.style.display = 'none';
      return;
    }

    if (targetSectionId === 'section-home') {
      badge.textContent = 'Inicio';
      badge.style.backgroundColor = 'var(--accent)';
      badge.style.display = 'inline-flex';
    } else {
      badge.style.display = 'none'; // Hide the badge in other tabs since the primary header itself shows the tab title
    }
  };

  // Switch Active Tab Section Viewports
  const switchTab = (targetSectionId) => {
    activeTab = targetSectionId;

    // Update header tab badge
    updateHeaderTabBadge(targetSectionId);

    // Toggle active classes on bottom navigation
    document.querySelectorAll('.bottom-nav .nav-item').forEach(item => {
      const match = item.dataset.target === targetSectionId;
      item.classList.toggle('active', match);
    });

    // Toggle active sections
    document.querySelectorAll('.tab-section').forEach(section => {
      const match = section.id === targetSectionId;
      section.classList.toggle('active', match);
    });

    // Show/hide Calendar day slider only on itinerary view
    const sliderContainer = document.getElementById('calendar-slider-container');
    if (sliderContainer) {
      if (targetSectionId === 'section-itinerary') {
        sliderContainer.classList.remove('hidden');
      } else {
        sliderContainer.classList.add('hidden');
      }
    }

    // Toggle active class for Fullscreen Dashboard or Documentation views
    const container = document.querySelector('.app-container');
    const trip = getActiveTrip();
    updateMobileMapToggleVisibility(targetSectionId);

    if (isMapFreeTab(targetSectionId)) {
      container.classList.add('map-hidden-layout');
      if (targetSectionId === 'section-home') {
        container.classList.add('dashboard-active');
        if (trip) AppMap.resetView(trip.destination);
      } else {
        container.classList.remove('dashboard-active');
      }
      container.style.gridTemplateColumns = ''; // Clear inline resize styles to restore full screen grid
    } else {
      container.classList.remove('dashboard-active');
      container.classList.remove('map-hidden-layout');
      // Restore resized left panel width from LocalStorage or use default
      const savedWidth = localStorage.getItem('wandersync_left_panel_width') || '480px';
      container.style.gridTemplateColumns = `${savedWidth.includes('px') ? savedWidth : savedWidth + 'px'} 6px 1fr`;
      AppMap.invalidateSize();
    }

    // Auto close mobile map panel when switching tabs
    showMobileMap(false);

    // Refresh contents
    renderHeader(); // Re-render header to update main title / trip details dynamically
    renderActiveSection();
  };

  // Render the currently selected tab's data
  const renderActiveSection = () => {
    switch (activeTab) {
      case 'section-home':
        renderHomeDashboard();
        break;
      case 'section-itinerary':
        renderCalendarSlider();
        renderItinerary();
        break;
      case 'section-flights':
        renderFlights();
        break;
      case 'section-accommodations':
        renderAccommodations();
        break;
      case 'section-documents':
        renderDocuments();
        break;
      case 'section-places':
        renderPlaces();
        break;
      case 'section-checklist':
        renderChecklist();
        break;
    }
  };

  // Main UI render orchestrator
  const renderApp = () => {
    renderHeader();
    renderTripsMenu();
    updateHeaderTabBadge(activeTab); // Dynamic tab title update in header
    updateMobileMapToggleVisibility(activeTab); // Hide map button on mobile if needed
    renderActiveSection();

    // Sync container styling based on Home Dashboard vs Split Screen Map on load
    const container = document.querySelector('.app-container');
    if (isMapFreeTab(activeTab)) {
      container.classList.add('map-hidden-layout');
      if (activeTab === 'section-home') {
        container.classList.add('dashboard-active');
      } else {
        container.classList.remove('dashboard-active');
      }
      container.style.gridTemplateColumns = ''; // Clear inline resize styles on initial load
    } else {
      container.classList.remove('dashboard-active');
      container.classList.remove('map-hidden-layout');
      const savedWidth = localStorage.getItem('wandersync_left_panel_width') || '480px';
      container.style.gridTemplateColumns = `${savedWidth.includes('px') ? savedWidth : savedWidth + 'px'} 6px 1fr`;
      AppMap.invalidateSize();
    }
  };

  // Mobile Map visibility helper
  const showMobileMap = (visible) => {
    const mapPanel = document.getElementById('map-panel');
    const toggleBtn = document.getElementById('btn-mobile-map-toggle');

    if (visible) {
      mapPanel.classList.add('mobile-visible');
      toggleBtn.classList.add('active');
      toggleBtn.innerHTML = `<i class="fa-solid fa-list"></i> Ver Lista`;
      AppMap.invalidateSize();
    } else {
      mapPanel.classList.remove('mobile-visible');
      toggleBtn.classList.remove('active');
      toggleBtn.innerHTML = `<i class="fa-solid fa-map"></i> Ver Mapa`;
    }
  };

  // ==========================================================================
  // MODALS & FORMS LOGIC (CRUD OPERATIONS)
  // ==========================================================================

  // Close any active modal
  const closeModal = (modalEl) => {
    modalEl.classList.add('hidden');
    // Reset forms inside
    const form = modalEl.querySelector('form');
    if (form) form.reset();
  };

  // Global close hooks for close buttons and overlays
  document.querySelectorAll('.btn-close-modal, .btn-cancel').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const modal = e.target.closest('.modal-overlay');
      closeModal(modal);
    });
  });

  // Close modals clicking outside card
  document.querySelectorAll('.modal-overlay').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeModal(modal);
      }
    });
  });

  /* ------------------------------------
     TRIP FORM (Add / Edit)
     ------------------------------------ */
  const openTripModal = (tripId = null) => {
    const modal = document.getElementById('modal-trip-form');
    const titleEl = document.getElementById('trip-modal-title');
    const form = document.getElementById('trip-form');

    modal.classList.remove('hidden');
    form.reset();

    if (tripId) {
      // Edit mode
      titleEl.textContent = "Editar Viaje";
      const trip = trips.find(t => t.id === tripId);
      if (trip) {
        document.getElementById('trip-form-id').value = trip.id;
        document.getElementById('trip-title-input').value = trip.title;
        document.getElementById('trip-dest-input').value = trip.destination;
        document.getElementById('trip-start-input').value = trip.startDate;
        document.getElementById('trip-end-input').value = trip.endDate;
      }
    } else {
      // Add mode
      titleEl.textContent = "Nuevo Viaje";
      document.getElementById('trip-form-id').value = '';
    }
  };

  document.getElementById('btn-new-trip').addEventListener('click', () => {
    document.getElementById('trips-dropdown').classList.add('hidden');
    openTripModal();
  });

  document.getElementById('trip-form').addEventListener('submit', (e) => {
    e.preventDefault();

    const id = document.getElementById('trip-form-id').value;
    const title = document.getElementById('trip-title-input').value;
    const destination = document.getElementById('trip-dest-input').value;
    const startDate = document.getElementById('trip-start-input').value;
    const endDate = document.getElementById('trip-end-input').value;

    if (new Date(startDate) > new Date(endDate)) {
      alert("La fecha de inicio no puede ser posterior a la fecha de fin.");
      return;
    }

    if (id) {
      // Update
      const trip = trips.find(t => t.id === id);
      if (trip) {
        trip.title = title;
        trip.destination = destination;
        trip.startDate = startDate;
        trip.endDate = endDate;
      }
    } else {
      // Create
      const newTrip = {
        id: 'trip-' + Date.now(),
        title,
        destination,
        startDate,
        endDate,
        flights: [],
        accommodations: [],
        itinerary: [],
        places: []
      };
      trips.push(newTrip);
      activeTripId = newTrip.id; // Auto select new trip
      activeDay = 1;
    }

    closeModal(document.getElementById('modal-trip-form'));
    saveAndRefresh();
  });

  const deleteTrip = (tripId) => {
    if (!confirm("¿Estás seguro de que quieres borrar este viaje? Se perderán todos sus itinerarios, vuelos y alojamientos.")) return;

    trips = trips.filter(t => t.id !== tripId);

    if (activeTripId === tripId) {
      activeTripId = trips.length > 0 ? trips[0].id : null;
      activeDay = 1;
    }

    saveAndRefresh();
  };

  /* ------------------------------------
     ACTIVITY FORM (ITINERARY)
     ------------------------------------ */
  const openActivityModal = (activityId = null) => {
    const modal = document.getElementById('modal-activity-form');
    const titleEl = document.getElementById('activity-modal-title');
    const form = document.getElementById('activity-form');
    const deleteBtn = form.querySelector('.btn-delete-item');

    modal.classList.remove('hidden');
    form.reset();

    const trip = getActiveTrip();
    if (!trip) return;

    if (activityId) {
      // Edit mode
      titleEl.textContent = "Editar Actividad";
      deleteBtn.classList.remove('hidden');

      const act = trip.itinerary.find(a => a.id === activityId);
      if (act) {
        document.getElementById('activity-form-id').value = act.id;
        document.getElementById('act-time-input').value = act.time;
        document.getElementById('act-type-input').value = act.type || 'other';
        document.getElementById('act-title-input').value = act.title;
        document.getElementById('act-location-input').value = act.location;
        document.getElementById('act-lat-input').value = act.coords?.lat || '';
        document.getElementById('act-lng-input').value = act.coords?.lng || '';
        document.getElementById('act-desc-input').value = act.description || '';
      }
    } else {
      // Add mode
      titleEl.textContent = "Añadir Actividad";
      deleteBtn.classList.add('hidden');
      document.getElementById('activity-form-id').value = '';
    }
  };

  document.getElementById('btn-add-activity').addEventListener('click', () => {
    openActivityModal();
  });

  document.getElementById('activity-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const trip = getActiveTrip();
    if (!trip) return;

    const id = document.getElementById('activity-form-id').value;
    const time = document.getElementById('act-time-input').value;
    const type = document.getElementById('act-type-input').value;
    const title = document.getElementById('act-title-input').value;
    const location = document.getElementById('act-location-input').value;
    const lat = document.getElementById('act-lat-input').value;
    const lng = document.getElementById('act-lng-input').value;
    const description = document.getElementById('act-desc-input').value;

    const coords = lat && lng ? { lat: parseFloat(lat), lng: parseFloat(lng) } : null;

    if (id) {
      // Update
      const act = trip.itinerary.find(a => a.id === id);
      if (act) {
        act.time = time;
        act.type = type;
        act.title = title;
        act.location = location;
        act.coords = coords;
        act.description = description;
      }
    } else {
      // Create
      const newAct = {
        id: 'act-' + Date.now(),
        day: activeDay,
        time,
        type,
        title,
        location,
        coords,
        description
      };
      if (!trip.itinerary) trip.itinerary = [];
      trip.itinerary.push(newAct);
    }

    closeModal(document.getElementById('modal-activity-form'));
    saveAndRefresh();
  });

  // Handle activity deletion
  document.getElementById('modal-activity-form').querySelector('.btn-delete-item').addEventListener('click', () => {
    const trip = getActiveTrip();
    const id = document.getElementById('activity-form-id').value;

    if (trip && id && confirm("¿Borrar esta actividad del itinerario?")) {
      trip.itinerary = trip.itinerary.filter(a => a.id !== id);
      closeModal(document.getElementById('modal-activity-form'));
      saveAndRefresh();
    }
  });


  /* ------------------------------------
     FLIGHT FORM (Add / Edit)
     ------------------------------------ */
  const openFlightModal = (flightId = null) => {
    const modal = document.getElementById('modal-flight-form');
    const titleEl = document.getElementById('flight-modal-title');
    const form = document.getElementById('flight-form');
    const deleteBtn = form.querySelector('.btn-delete-item');

    modal.classList.remove('hidden');
    form.reset();

    const trip = getActiveTrip();
    if (!trip) return;

    if (flightId) {
      titleEl.textContent = "Editar Vuelo";
      deleteBtn.classList.remove('hidden');

      const fl = trip.flights.find(f => f.id === flightId);
      if (fl) {
        document.getElementById('flight-form-id').value = fl.id;
        document.getElementById('flight-airline-input').value = fl.airline;
        document.getElementById('flight-number-input').value = fl.flightNumber;
        document.getElementById('flight-dep-input').value = fl.departureAirport;
        document.getElementById('flight-arr-input').value = fl.arrivalAirport;
        document.getElementById('flight-dep-time-input').value = fl.departureTime;
        document.getElementById('flight-arr-time-input').value = fl.arrivalTime;
        document.getElementById('flight-ref-input').value = fl.bookingRef || '';
        document.getElementById('flight-lat-input').value = fl.coords?.lat || '';
        document.getElementById('flight-notes-input').value = fl.notes || '';
      }
    } else {
      titleEl.textContent = "Añadir Vuelo";
      deleteBtn.classList.add('hidden');
      document.getElementById('flight-form-id').value = '';
    }
  };

  document.getElementById('btn-add-flight').addEventListener('click', () => {
    openFlightModal();
  });

  document.getElementById('flight-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const trip = getActiveTrip();
    if (!trip) return;

    const id = document.getElementById('flight-form-id').value;
    const airline = document.getElementById('flight-airline-input').value;
    const flightNumber = document.getElementById('flight-number-input').value;
    const departureAirport = document.getElementById('flight-dep-input').value;
    const arrivalAirport = document.getElementById('flight-arr-input').value;
    const departureTime = document.getElementById('flight-dep-time-input').value;
    const arrivalTime = document.getElementById('flight-arr-time-input').value;
    const bookingRef = document.getElementById('flight-ref-input').value;
    const lat = document.getElementById('flight-lat-input').value;
    const notes = document.getElementById('flight-notes-input').value;

    // Use flight landing airport lat/lng for simple coordinate centering.
    // If not supplied, fallback to empty coords or geocode later.
    const coords = lat ? { lat: parseFloat(lat), lng: 139.7798 } : null; // Monitored Airport Haneda default coordinate for mock compatibility if simple

    if (id) {
      const fl = trip.flights.find(f => f.id === id);
      if (fl) {
        fl.airline = airline;
        fl.flightNumber = flightNumber;
        fl.departureAirport = departureAirport;
        fl.arrivalAirport = arrivalAirport;
        fl.departureTime = departureTime;
        fl.arrivalTime = arrivalTime;
        fl.bookingRef = bookingRef;
        if (lat) fl.coords = { lat: parseFloat(lat), lng: fl.coords?.lng || 139.7798 };
        fl.notes = notes;
      }
    } else {
      const newFl = {
        id: 'flight-' + Date.now(),
        airline,
        flightNumber,
        departureAirport,
        arrivalAirport,
        departureTime,
        arrivalTime,
        bookingRef,
        coords: coords || { lat: 35.5494, lng: 139.7798 }, // Default to Haneda Tokyo Airport coords
        notes
      };
      if (!trip.flights) trip.flights = [];
      trip.flights.push(newFl);
    }

    closeModal(document.getElementById('modal-flight-form'));
    saveAndRefresh();
  });

  document.getElementById('modal-flight-form').querySelector('.btn-delete-item').addEventListener('click', () => {
    const trip = getActiveTrip();
    const id = document.getElementById('flight-form-id').value;

    if (trip && id && confirm("¿Borrar este vuelo?")) {
      trip.flights = trip.flights.filter(f => f.id !== id);
      closeModal(document.getElementById('modal-flight-form'));
      saveAndRefresh();
    }
  });


  /* ------------------------------------
     ACCOMMODATION FORM (Add / Edit)
     ------------------------------------ */
  const openAccommodationModal = (accId = null) => {
    const modal = document.getElementById('modal-accommodation-form');
    const titleEl = document.getElementById('accommodation-modal-title');
    const form = document.getElementById('accommodation-form');
    const deleteBtn = form.querySelector('.btn-delete-item');

    modal.classList.remove('hidden');
    form.reset();

    const trip = getActiveTrip();
    if (!trip) return;

    if (accId) {
      titleEl.textContent = "Editar Alojamiento";
      deleteBtn.classList.remove('hidden');

      const acc = trip.accommodations.find(a => a.id === accId);
      if (acc) {
        document.getElementById('accommodation-form-id').value = acc.id;
        document.getElementById('acc-name-input').value = acc.name;
        document.getElementById('acc-address-input').value = acc.address;
        document.getElementById('acc-in-input').value = acc.checkIn;
        document.getElementById('acc-out-input').value = acc.checkOut;
        document.getElementById('acc-ref-input').value = acc.bookingRef || '';
        document.getElementById('acc-lat-input').value = acc.coords?.lat || '';
        document.getElementById('acc-lng-input').value = acc.coords?.lng || '';
        document.getElementById('acc-notes-input').value = acc.notes || '';
      }
    } else {
      titleEl.textContent = "Añadir Alojamiento";
      deleteBtn.classList.add('hidden');
      document.getElementById('accommodation-form-id').value = '';
    }
  };

  document.getElementById('btn-add-accommodation').addEventListener('click', () => {
    openAccommodationModal();
  });

  document.getElementById('accommodation-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const trip = getActiveTrip();
    if (!trip) return;

    const id = document.getElementById('accommodation-form-id').value;
    const name = document.getElementById('acc-name-input').value;
    const address = document.getElementById('acc-address-input').value;
    const checkIn = document.getElementById('acc-in-input').value;
    const checkOut = document.getElementById('acc-out-input').value;
    const bookingRef = document.getElementById('acc-ref-input').value;
    const lat = document.getElementById('acc-lat-input').value;
    const lng = document.getElementById('acc-lng-input').value;
    const notes = document.getElementById('acc-notes-input').value;

    const coords = lat && lng ? { lat: parseFloat(lat), lng: parseFloat(lng) } : null;

    if (id) {
      const acc = trip.accommodations.find(a => a.id === id);
      if (acc) {
        acc.name = name;
        acc.address = address;
        acc.checkIn = checkIn;
        acc.checkOut = checkOut;
        acc.bookingRef = bookingRef;
        acc.coords = coords;
        acc.notes = notes;
      }
    } else {
      const newAcc = {
        id: 'acc-' + Date.now(),
        name,
        address,
        checkIn,
        checkOut,
        bookingRef,
        coords: coords || { lat: 35.6976, lng: 139.7056 }, // Default Shinjuku Granbell
        notes
      };
      if (!trip.accommodations) trip.accommodations = [];
      trip.accommodations.push(newAcc);
    }

    closeModal(document.getElementById('modal-accommodation-form'));
    saveAndRefresh();
  });

  document.getElementById('accommodation-form').querySelector('.btn-delete-item').addEventListener('click', () => {
    const trip = getActiveTrip();
    const id = document.getElementById('accommodation-form-id').value;

    if (trip && id && confirm("¿Borrar este alojamiento?")) {
      trip.accommodations = trip.accommodations.filter(a => a.id !== id);
      closeModal(document.getElementById('modal-accommodation-form'));
      saveAndRefresh();
    }
  });


  /* ------------------------------------
     PLACE FORM (Add / Edit)
     ------------------------------------ */
  const openPlaceModal = (placeId = null) => {
    const modal = document.getElementById('modal-place-form');
    const titleEl = document.getElementById('place-modal-title');
    const form = document.getElementById('place-form');
    const deleteBtn = form.querySelector('.btn-delete-item');

    modal.classList.remove('hidden');
    form.reset();

    const trip = getActiveTrip();
    if (!trip) return;

    if (placeId) {
      titleEl.textContent = "Editar Lugar";
      deleteBtn.classList.remove('hidden');

      const pl = trip.places.find(p => p.id === placeId);
      if (pl) {
        document.getElementById('place-form-id').value = pl.id;
        document.getElementById('place-name-input').value = pl.name;
        document.getElementById('place-cat-input').value = pl.category;
        document.getElementById('place-visited-input').checked = pl.visited;
        document.getElementById('place-address-input').value = pl.address || '';
        document.getElementById('place-lat-input').value = pl.coords?.lat || '';
        document.getElementById('place-lng-input').value = pl.coords?.lng || '';
        document.getElementById('place-notes-input').value = pl.notes || '';
      }
    } else {
      titleEl.textContent = "Añadir Lugar";
      deleteBtn.classList.add('hidden');
      document.getElementById('place-form-id').value = '';
    }
  };

  document.getElementById('btn-add-place').addEventListener('click', () => {
    openPlaceModal();
  });

  document.getElementById('btn-add-checklist-item').addEventListener('click', () => {
    openPlaceModal();
  });

  document.getElementById('place-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const trip = getActiveTrip();
    if (!trip) return;

    const id = document.getElementById('place-form-id').value;
    const name = document.getElementById('place-name-input').value;
    const category = document.getElementById('place-cat-input').value;
    const visited = document.getElementById('place-visited-input').checked;
    const address = document.getElementById('place-address-input').value;
    const lat = document.getElementById('place-lat-input').value;
    const lng = document.getElementById('place-lng-input').value;
    const notes = document.getElementById('place-notes-input').value;

    const coords = lat && lng ? { lat: parseFloat(lat), lng: parseFloat(lng) } : null;

    if (id) {
      const pl = trip.places.find(p => p.id === id);
      if (pl) {
        pl.name = name;
        pl.category = category;
        pl.visited = visited;
        pl.address = address;
        pl.coords = coords;
        pl.notes = notes;
      }
    } else {
      const newPl = {
        id: 'place-' + Date.now(),
        name,
        category,
        visited,
        address,
        coords: coords || { lat: 35.6580, lng: 139.7016 }, // Default Shibuya
        notes
      };
      if (!trip.places) trip.places = [];
      trip.places.push(newPl);
    }

    closeModal(document.getElementById('modal-place-form'));
    saveAndRefresh();
  });

  document.getElementById('place-form').querySelector('.btn-delete-item').addEventListener('click', () => {
    const trip = getActiveTrip();
    const id = document.getElementById('place-form-id').value;

    if (trip && id && confirm("¿Borrar este lugar de la lista de deseos?")) {
      trip.places = trip.places.filter(p => p.id !== id);
      closeModal(document.getElementById('modal-place-form'));
      saveAndRefresh();
    }
  });


  /* ------------------------------------
     SETTINGS FORM (Google Maps API Key & Gemini)
     ------------------------------------ */

  document.getElementById('btn-save-settings').addEventListener('click', () => {
    const mapsKey = document.getElementById('google-maps-api-key').value.trim();
    const geminiKey = document.getElementById('gemini-api-key').value.trim();

    if (mapsKey) {
      localStorage.setItem('wandersync_maps_apikey', mapsKey);
      mapsApiKey = mapsKey;
    } else {
      localStorage.removeItem('wandersync_maps_apikey');
      mapsApiKey = null;
    }

    if (geminiKey) {
      localStorage.setItem('wandersync_gemini_apikey', geminiKey);
    } else {
      localStorage.removeItem('wandersync_gemini_apikey');
    }

    if (mapsKey || geminiKey) {
      document.getElementById('btn-remove-key').classList.remove('hidden');
    } else {
      document.getElementById('btn-remove-key').classList.add('hidden');
    }

    // Close modal
    closeModal(document.getElementById('modal-settings'));

    // Reinit map
    AppMap.init(mapsApiKey).then(() => {
      renderActiveSection();
    });
  });

  document.getElementById('btn-remove-key').addEventListener('click', () => {
    if (confirm("¿Seguro que quieres borrar las API Keys guardadas?")) {
      localStorage.removeItem('wandersync_maps_apikey');
      localStorage.removeItem('wandersync_gemini_apikey');
      mapsApiKey = null;
      document.getElementById('google-maps-api-key').value = '';
      document.getElementById('gemini-api-key').value = '';
      document.getElementById('btn-remove-key').classList.add('hidden');

      AppMap.init(null).then(() => {
        renderActiveSection();
      });
    }
  });

  /* ------------------------------------
     DOCUMENT FORM (Add / Edit)
     ------------------------------------ */
  const readFileAsBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    });
  };

  const openDocumentModal = (docId = null) => {
    const modal = document.getElementById('modal-document-form');
    const titleEl = document.getElementById('document-modal-title');
    const form = document.getElementById('document-form');
    const deleteBtn = form.querySelector('.btn-delete-item');
    const fileInfo = document.getElementById('doc-file-info');

    modal.classList.remove('hidden');
    form.reset();

    // Reset file input info
    document.getElementById('doc-file-input').value = '';
    fileInfo.classList.add('hidden');
    fileInfo.textContent = '';

    const trip = getActiveTrip();
    if (!trip) return;

    if (docId) {
      titleEl.textContent = "Editar Documento";
      deleteBtn.classList.remove('hidden');

      const doc = trip.documents.find(d => d.id === docId);
      if (doc) {
        document.getElementById('document-form-id').value = doc.id;
        document.getElementById('doc-title-input').value = doc.title;
        document.getElementById('doc-cat-input').value = doc.category;
        document.getElementById('doc-expiry-input').value = doc.expiryDate || '';
        document.getElementById('doc-ref-input').value = doc.reference || '';
        document.getElementById('doc-url-input').value = doc.url || '';
        document.getElementById('doc-notes-input').value = doc.notes || '';
        if (doc.fileDataUrl) {
          fileInfo.classList.remove('hidden');
          fileInfo.textContent = `Archivo actual: ${doc.fileName}`;
        }
      }
    } else {
      titleEl.textContent = "Añadir Documento";
      deleteBtn.classList.add('hidden');
      document.getElementById('document-form-id').value = '';
    }
  };

  document.getElementById('btn-add-document').addEventListener('click', () => {
    openDocumentModal();
  });

  document.getElementById('document-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const trip = getActiveTrip();
    if (!trip) return;

    const id = document.getElementById('document-form-id').value;
    const title = document.getElementById('doc-title-input').value;
    const category = document.getElementById('doc-cat-input').value;
    const expiryDate = document.getElementById('doc-expiry-input').value;
    const reference = document.getElementById('doc-ref-input').value;
    const url = document.getElementById('doc-url-input').value;
    const notes = document.getElementById('doc-notes-input').value;

    // Handle file reading
    const fileInput = document.getElementById('doc-file-input');
    let fileDataUrl = null;
    let fileName = null;

    if (fileInput.files && fileInput.files[0]) {
      const file = fileInput.files[0];
      if (file.size > 1024 * 1024) { // Limit to 1MB
        alert("El archivo es demasiado grande. El límite es de 1MB para almacenamiento local.");
        return;
      }
      try {
        fileDataUrl = await readFileAsBase64(file);
        fileName = file.name;
      } catch (err) {
        console.error("Error reading file:", err);
        alert("Error al adjuntar el archivo.");
        return;
      }
    }

    if (id) {
      const doc = trip.documents.find(d => d.id === id);
      if (doc) {
        doc.title = title;
        doc.category = category;
        doc.expiryDate = expiryDate;
        doc.reference = reference;
        doc.url = url;
        doc.notes = notes;
        if (fileDataUrl) {
          doc.fileDataUrl = fileDataUrl;
          doc.fileName = fileName;
        }
      }
    } else {
      const newDoc = {
        id: 'doc-' + Date.now(),
        title,
        category,
        expiryDate,
        reference,
        url,
        notes,
        fileDataUrl,
        fileName
      };
      if (!trip.documents) trip.documents = [];
      trip.documents.push(newDoc);
    }

    closeModal(document.getElementById('modal-document-form'));
    saveAndRefresh();
  });

  document.getElementById('modal-document-form').querySelector('.btn-delete-item').addEventListener('click', () => {
    const trip = getActiveTrip();
    const id = document.getElementById('document-form-id').value;

    if (trip && id && confirm("¿Borrar este documento?")) {
      trip.documents = trip.documents.filter(d => d.id !== id);
      closeModal(document.getElementById('modal-document-form'));
      saveAndRefresh();
    }
  });


  // ==========================================================================
  // EVENT LISTENERS & INITIALIZATION
  // ==========================================================================

  // Tab Bar Switching
  document.querySelectorAll('.bottom-nav .nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      const target = e.currentTarget.dataset.target;
      switchTab(target);
    });
  });

  // Itinerary View Selector Event Listeners
  const itinerarySelector = document.getElementById('itinerary-view-selector');
  if (itinerarySelector) {
    itinerarySelector.querySelectorAll('.view-tab').forEach(tab => {
      tab.addEventListener('click', (e) => {
        itinerarySelector.querySelectorAll('.view-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        itineraryView = tab.dataset.view;
        renderActiveSection();
      });
    });
  }

  // Home button click listener
  document.getElementById('btn-home').addEventListener('click', () => {
    switchTab('section-home');
  });

  // Logo area click listener (clickable brand logo)
  document.getElementById('logo-click-area').addEventListener('click', () => {
    switchTab('section-home');
  });

  // Mobile Map Panel Toggle
  document.getElementById('btn-mobile-map-toggle').addEventListener('click', (e) => {
    const mapPanel = document.getElementById('map-panel');
    const isVisible = mapPanel.classList.contains('mobile-visible');
    showMobileMap(!isVisible);
  });

  // Trips dropdown toggle
  document.getElementById('btn-trips-menu').addEventListener('click', () => {
    const menu = document.getElementById('trips-dropdown');
    menu.classList.toggle('hidden');
  });

  // Close trips dropdown when clicking elsewhere
  document.addEventListener('click', (e) => {
    const menu = document.getElementById('trips-dropdown');
    const btn = document.getElementById('btn-trips-menu');
    if (!menu.classList.contains('hidden') && !menu.contains(e.target) && !btn.contains(e.target)) {
      menu.classList.add('hidden');
    }
  });

  // Places Search Input listener
  document.getElementById('places-search-input').addEventListener('input', () => {
    renderPlaces();
  });

  // Places Category Filter listener
  document.getElementById('places-filter-category').addEventListener('change', () => {
    renderPlaces();
  });

  // Itinerary Search Input listener
  const itinerarySearchInput = document.getElementById('itinerary-search-input');
  if (itinerarySearchInput) {
    itinerarySearchInput.addEventListener('input', () => {
      renderItinerary();
    });
  }

  // Itinerary Category Filter listener
  const itineraryFilterType = document.getElementById('itinerary-filter-type');
  if (itineraryFilterType) {
    itineraryFilterType.addEventListener('change', () => {
      renderItinerary();
    });
  }

  // Window resize hook to adjust Leaflet layouts
  window.addEventListener('resize', () => {
    AppMap.invalidateSize();
  });

  // Left Panel Resizer dragging logic
  const resizer = document.getElementById('panel-resizer');
  const appContainer = document.querySelector('.app-container');
  if (resizer && appContainer) {
    let isDraggingResizer = false;
    resizer.addEventListener('mousedown', (e) => {
      isDraggingResizer = true;
      resizer.classList.add('dragging');
      document.body.classList.add('resizing-active'); // Disable iframe interaction during drag
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    });

    document.addEventListener('mousemove', (e) => {
      if (!isDraggingResizer) return;
      let newWidth = e.clientX;
      const minWidth = 360;
      const maxWidth = Math.min(800, window.innerWidth * 0.7);

      if (newWidth < minWidth) newWidth = minWidth;
      if (newWidth > maxWidth) newWidth = maxWidth;

      appContainer.style.gridTemplateColumns = `${newWidth}px 6px 1fr`;
      AppMap.invalidateSize();
    });

    document.addEventListener('mouseup', () => {
      if (isDraggingResizer) {
        isDraggingResizer = false;
        resizer.classList.remove('dragging');
        document.body.classList.remove('resizing-active'); // Re-enable iframe interaction
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        const currentWidth = appContainer.style.gridTemplateColumns.split(' ')[0];
        localStorage.setItem('wandersync_left_panel_width', currentWidth);
      }
    });
  }

  // Mouse Drag-to-scroll for Calendar Day Slider
  const slider = document.getElementById('calendar-slider');
  let isDown = false;
  let startX;
  let scrollLeft;

  if (slider) {
    slider.addEventListener('mousedown', (e) => {
      isDown = true;
      slider.classList.add('grabbing');
      startX = e.pageX - slider.offsetLeft;
      scrollLeft = slider.scrollLeft;
      isDraggingSlider = false;
    });

    slider.addEventListener('mouseleave', () => {
      isDown = false;
      slider.classList.remove('grabbing');
    });

    slider.addEventListener('mouseup', () => {
      isDown = false;
      slider.classList.remove('grabbing');
    });

    slider.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - slider.offsetLeft;
      const walk = (x - startX) * 1.5; // Drag speed multiplier
      if (Math.abs(x - startX) > 5) {
        isDraggingSlider = true;
      }
      slider.scrollLeft = scrollLeft - walk;
    });
  }

  // Expose state and operations globally for the chatbot
  window.WanderSync = {
    getTrips: () => trips,
    setTrips: (newTrips) => { trips = newTrips; },
    getActiveTrip: () => getActiveTrip(),
    getActiveTripId: () => activeTripId,
    setActiveTripId: (id) => { activeTripId = id; saveAndRefresh(); },
    getActiveDay: () => activeDay,
    setActiveDay: (day) => {
      activeDay = day;
      saveAndRefresh();
    },
    saveAndRefresh: () => saveAndRefresh(),
    switchTab: (tabId) => switchTab(tabId)
  };

  // Run initial Setup
  initState();

  // Start map engine first (dynamic load)
  AppMap.init(mapsApiKey).then(() => {
    // Initial draw
    renderApp();
  });

};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
