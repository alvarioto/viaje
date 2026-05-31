/**
 * WanderSync — AI Travel Assistant Chatbot
 * Manages Chatbot UI, Local NLP Command Parser, and Google Gemini API Integration.
 */

const initChatbot = () => {
  // DOM Elements
  const btnChatToggle = document.getElementById('btn-chat-toggle');
  const chatPanel = document.getElementById('chat-panel');
  const btnChatClose = document.getElementById('btn-chat-close');
  const chatMessages = document.getElementById('chat-messages');
  const chatForm = document.getElementById('chat-form');
  const chatInput = document.getElementById('chat-input');

  // Welcome Greeting
  const GREETING_TEXT = `¡Hola! Soy tu asistente de viaje de WanderSync. 🗺️✨

Puedo ayudarte a organizar tu viaje rápidamente. Escribe comandos directos en español, por ejemplo:
• **"ir al día 2"**
• **"crear viaje a Roma"**
• **"añadir actividad Visita al Templo a las 11:30"**
• **"añadir lugar Mirador de Shibuya"**

O si introduces tu **Gemini API Key** en Ajustes (icono de la rueda ⚙️ arriba a la derecha), podré entender cualquier instrucción en lenguaje natural libre y realizar todo tipo de acciones: **crear, borrar, añadir, aconsejar y editar** vuelos, alojamientos, actividades, documentos o lugares de interés.`;

  // Initialize Chat history
  let chatHistory = [
    { role: 'ai', text: GREETING_TEXT }
  ];

  // Helper: Normalize date string to YYYY-MM-DD
  const normalizeDate = (dateStr, fallback) => {
    if (!dateStr) return fallback;
    let str = String(dateStr).trim();
    str = str.split(/[T\s]/)[0];
    
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
      return str;
    }
    if (/^\d{4}\/\d{2}\/\d{2}$/.test(str)) {
      return str.replace(/\//g, '-');
    }
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(str)) {
      const parts = str.split('/');
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    if (/^\d{2}-\d{2}-\d{4}$/.test(str)) {
      const parts = str.split('-');
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    if (/^\d{4}-\d{2}$/.test(str)) {
      return str + "-01";
    }
    if (/^\d{4}\/\d{2}$/.test(str)) {
      return str.replace(/\//g, '-') + "-01";
    }
    
    const parsed = new Date(str);
    if (!isNaN(parsed.getTime())) {
      return parsed.toISOString().split('T')[0];
    }
    return fallback;
  };

  // Helper: Normalize datetime string to YYYY-MM-DDTHH:MM
  const normalizeDateTime = (dateTimeStr, fallback) => {
    if (!dateTimeStr) return fallback;
    let str = String(dateTimeStr).trim();
    
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(str)) {
      return str;
    }
    
    const timeMatch = str.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/);
    let timePart = "12:00";
    if (timeMatch) {
      let hour = timeMatch[1].padStart(2, '0');
      let minute = timeMatch[2];
      timePart = `${hour}:${minute}`;
    }
    
    let datePartStr = str;
    if (timeMatch) {
      datePartStr = str.replace(timeMatch[0], '');
    }
    datePartStr = datePartStr.replace(/a\s+las/gi, '')
                             .replace(/hs?/gi, '')
                             .replace(/@/g, '')
                             .replace(/\s+/g, ' ')
                             .trim();
                             
    const normalizedDate = normalizeDate(datePartStr, null);
    if (normalizedDate) {
      return `${normalizedDate}T${timePart}`;
    }
    
    const parsed = new Date(str);
    if (!isNaN(parsed.getTime())) {
      const yyyymmdd = parsed.toISOString().split('T')[0];
      const hh = String(parsed.getHours()).padStart(2, '0');
      const mm = String(parsed.getMinutes()).padStart(2, '0');
      return `${yyyymmdd}T${hh}:${mm}`;
    }
    return fallback;
  };

  // Helper: Resolve relative day integer from either a relative index or exact calendar date
  const resolveActivityDay = (dayVal, trip, fallbackDay) => {
    if (dayVal === undefined || dayVal === null || dayVal === '') {
      return fallbackDay;
    }
    
    const strVal = String(dayVal).trim();
    const parsedDateStr = normalizeDate(strVal, null);
    if (parsedDateStr && trip && trip.startDate) {
      const start = new Date(trip.startDate + 'T12:00:00');
      const current = new Date(parsedDateStr + 'T12:00:00');
      if (!isNaN(start.getTime()) && !isNaN(current.getTime())) {
        const diffTime = current - start;
        const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
        const relDay = diffDays + 1;
        const totalDays = getTripDaysCount(trip);
        if (relDay >= 1 && relDay <= totalDays) {
          return relDay;
        }
      }
    }
    
    const parsedInt = parseInt(dayVal);
    if (!isNaN(parsedInt)) {
      return parsedInt;
    }
    return fallbackDay;
  };

  // Helper: Safe date parser to prevent RangeError on Invalid Date toISOString()
  const parseDateSafe = (dateStr, fallbackDate) => {
    const norm = normalizeDate(dateStr, null);
    if (norm) {
      const parsed = new Date(norm + 'T12:00:00');
      if (!isNaN(parsed.getTime())) return parsed;
    }
    return fallbackDate;
  };

  // Helper: Get trip total days count
  const getTripDaysCount = (trip) => {
    if (!trip || !trip.startDate || !trip.endDate) return 0;
    const start = new Date(trip.startDate + 'T12:00:00');
    const end = new Date(trip.endDate + 'T12:00:00');
    const diffTime = Math.abs(end - start);
    return Math.round(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  // Helper: Infer activity category icon type from its title text
  const inferActivityType = (title) => {
    const val = title.toLowerCase();
    if (val.includes('cena') || val.includes('comida') || val.includes('almuerzo') || val.includes('desayuno') || val.includes('restaurante') || val.includes('café') || val.includes('comer') || val.includes('bar')) {
      return 'food';
    }
    if (val.includes('hotel') || val.includes('check') || val.includes('alojamiento') || val.includes('hostal') || val.includes('airbnb') || val.includes('estancia')) {
      return 'lodging';
    }
    if (val.includes('vuelo') || val.includes('tren') || val.includes('shinkansen') || val.includes('monorail') || val.includes('metro') || val.includes('autobús') || val.includes('bus') || val.includes('traslado') || val.includes('taxi')) {
      return 'transport';
    }
    return 'sightseeing';
  };

  // Local structured itinerary parser
  const parseStructuredItinerary = (text) => {
    // Helper to get text block of a section dynamically
    const getSectionText = (srcText, sectionName, nextSectionNames) => {
      const startIdx = srcText.toLowerCase().indexOf(sectionName.toLowerCase());
      if (startIdx === -1) return null;
      
      let endIdx = srcText.length;
      nextSectionNames.forEach(nextName => {
        const idx = srcText.toLowerCase().indexOf(nextName.toLowerCase(), startIdx + sectionName.length);
        if (idx !== -1 && idx < endIdx) {
          endIdx = idx;
        }
      });
      
      return srcText.substring(startIdx + sectionName.length, endIdx);
    };

    // Helper to clean parsed values (strip trailing equals, hyphens, newlines and spaces)
    const cleanVal = (match) => {
      if (!match) return '';
      let val = match[1];
      val = val.replace(/[\r\n\s=+_-]+$/g, '');
      return val.trim();
    };

    let startDate = null;
    let endDate = null;
    
    const startMatch = text.match(/(?:fecha\s+(?:de\s+)?inicio(?:\s+del\s+viaje)?|inicio del viaje|salida\s+inicial):\s*([\d/.-]+)/i);
    const endMatch = text.match(/(?:fecha\s+(?:de\s+)?fin(?:\s+del\s+viaje)?|fin del viaje|regreso\s+final):\s*([\d/.-]+)/i);
    
    if (startMatch) startDate = normalizeDate(startMatch[1].trim(), null);
    if (endMatch) endDate = normalizeDate(endMatch[1].trim(), null);
    
    const allDates = [...text.matchAll(/\b(\d{2})\/(\d{2})\/(\d{4})\b/g)];
    if (allDates.length > 0) {
      if (!startDate) {
        const sorted = allDates.map(m => `${m[3]}-${m[2]}-${m[1]}`).sort();
        startDate = sorted[0];
      }
      if (!endDate) {
        const sorted = allDates.map(m => `${m[3]}-${m[2]}-${m[1]}`).sort();
        endDate = sorted[sorted.length - 1];
      }
    }
    
    if (!startDate) startDate = new Date().toISOString().split('T')[0];
    if (!endDate) {
      const d = new Date(startDate + 'T12:00:00');
      d.setDate(d.getDate() + 7);
      endDate = d.toISOString().split('T')[0];
    }
    
    let title = "Viaje Importado";
    const voyageMatch = text.match(/viaje\s+([^\n\r]+)/i);
    if (voyageMatch) {
      title = "Viaje " + voyageMatch[1].split(/resumen|fecha|inicio/i)[0].trim();
    } else {
      const firstLine = text.split(/[\r\n]+/)[0].trim();
      if (firstLine) title = firstLine;
    }
    if (title.length > 40) {
      title = title.substring(0, 37) + "...";
    }
    
    let destination = "Japón + Estados Unidos";
    const destMatch = title.replace(/viaje/i, "").trim();
    if (destMatch) {
      destination = destMatch;
    }
    if (destination.length > 40) {
      destination = destination.substring(0, 37) + "...";
    }
    
    const trip = {
      id: 'trip-' + Date.now() + Math.random().toString(36).substr(2, 5),
      title: title,
      destination: destination,
      startDate: startDate,
      endDate: endDate,
      flights: [],
      accommodations: [],
      itinerary: [],
      places: [],
      documents: []
    };
    
    const getRelDay = (dateStr) => {
      const s = new Date(startDate + 'T12:00:00');
      const c = new Date(dateStr + 'T12:00:00');
      if (isNaN(s.getTime()) || isNaN(c.getTime())) return 1;
      const diff = Math.round((c - s) / (1000 * 60 * 60 * 24));
      return diff + 1;
    };
    
    // Parse Hotels
    const hotelSection = getSectionText(text, "RESUMEN DE HOTELES", [
      "RESUMEN DE VUELOS", 
      "RESUMEN DE TRASLADOS", 
      "RESUMEN DE ACTIVIDADES", 
      "RESUMEN DE BONOS", 
      "DATOS NO INDICADOS",
      "DATOS PENDIENTES",
      "INSTRUCCIÓN FINAL"
    ]);
    if (hotelSection) {
      const hotelBlocks = hotelSection.split(/HOTEL\s+\d+\s*:?/i);
      hotelBlocks.forEach(block => {
        block = block.trim();
        if (!block) return;
        const hotelNameMatch = block.match(/(?:Hotel|Nombre):\s*(.*?)(?=\s*(?:Direcci[oó]n|Ciudad|Entrada|Salida|Noches|Habitaci[oó]n|R[eé]gimen|Notas):|$)/is);
        const entryMatch = block.match(/Entrada:\s*(.*?)(?=\s*(?:Salida|Noches|Habitaci[oó]n|R[eé]gimen|Notas):|$)/is);
        const exitMatch = block.match(/Salida:\s*(.*?)(?=\s*(?:Noches|Habitaci[oó]n|R[eé]gimen|Notas):|$)/is);
        const cityMatch = block.match(/Ciudad:\s*(.*?)(?=\s*(?:Entrada|Salida|Noches|Habitaci[oó]n|R[eé]gimen|Notas):|$)/is);
        const notesMatch = block.match(/Notas:\s*(.*?)$/is);
        
        if (hotelNameMatch && entryMatch && exitMatch) {
          let hotelName = cleanVal(hotelNameMatch);
          if (hotelName.length > 100) hotelName = hotelName.substring(0, 97) + "...";
          
          let hotelAddress = cityMatch ? cleanVal(cityMatch) : '';
          const addressMatch = block.match(/Direcci[oó]n:\s*(.*?)(?=\s*(?:Ciudad|Entrada|Salida|Noches|Habitaci[oó]n|R[eé]gimen|Notas):|$)/is);
          if (addressMatch) {
            hotelAddress = cleanVal(addressMatch);
          }
          if (hotelAddress.length > 200) hotelAddress = hotelAddress.substring(0, 197) + "...";
          
          let hotelNotes = notesMatch ? cleanVal(notesMatch) : '';
          if (hotelNotes.length > 500) hotelNotes = hotelNotes.substring(0, 497) + "...";

          trip.accommodations.push({
            id: 'acc-' + Date.now() + Math.random().toString(36).substr(2, 5),
            name: hotelName,
            address: hotelAddress,
            checkIn: normalizeDate(cleanVal(entryMatch)),
            checkOut: normalizeDate(cleanVal(exitMatch)),
            notes: hotelNotes
          });
        }
      });
    }

    // Parse Flights
    const flightSection = getSectionText(text, "RESUMEN DE VUELOS", [
      "RESUMEN DE TRASLADOS", 
      "RESUMEN DE ACTIVIDADES", 
      "RESUMEN DE BONOS", 
      "DATOS NO INDICADOS",
      "DATOS PENDIENTES",
      "INSTRUCCIÓN FINAL"
    ]);
    if (flightSection) {
      const flightBlocks = flightSection.split(/VUELO\s+\d+\s*:?/i);
      flightBlocks.forEach(block => {
        block = block.trim();
        if (!block) return;
        const airlineMatch = block.match(/Compañ[ií]a:\s*(.*?)(?=\s*(?:Ruta|Origen|Aeropuerto de origen|Destino|Aeropuerto de destino|Fecha de salida|Fecha|Hora de salida|Hora|Fecha de llegada|Hora de llegada|Equipaje|N[uú]mero de vuelo|Nº Vuelo|Terminal|Notas):|$)/is);
        const routeMatch = block.match(/Ruta:\s*(.*?)(?=\s*(?:Compañ[ií]a|Origen|Aeropuerto de origen|Destino|Aeropuerto de destino|Fecha de salida|Fecha|Hora de salida|Hora|Fecha de llegada|Hora de llegada|Equipaje|N[uú]mero de vuelo|Nº Vuelo|Terminal|Notas):|$)/is);
        
        let depAirport = '';
        const depAirportDetail = block.match(/Aeropuerto de origen:\s*(.*?)(?=\s*(?:Compañ[ií]a|Ruta|Origen|Destino|Aeropuerto de destino|Fecha de salida|Fecha|Hora de salida|Hora|Fecha de llegada|Hora de llegada|Equipaje|N[uú]mero de vuelo|Nº Vuelo|Terminal|Notas):|$)/is);
        const depAirportSimple = block.match(/Origen:\s*(.*?)(?=\s*(?:Compañ[ií]a|Ruta|Aeropuerto de origen|Destino|Aeropuerto de destino|Fecha de salida|Fecha|Hora de salida|Hora|Fecha de llegada|Hora de llegada|Equipaje|N[uú]mero de vuelo|Nº Vuelo|Terminal|Notas):|$)/is);
        if (depAirportDetail) {
          depAirport = cleanVal(depAirportDetail);
        } else if (depAirportSimple) {
          depAirport = cleanVal(depAirportSimple);
        }

        let arrAirport = '';
        const arrAirportDetail = block.match(/Aeropuerto de destino:\s*(.*?)(?=\s*(?:Compañ[ií]a|Ruta|Origen|Aeropuerto de origen|Destino|Fecha de salida|Fecha|Hora de salida|Hora|Fecha de llegada|Hora de llegada|Equipaje|N[uú]mero de vuelo|Nº Vuelo|Terminal|Notas):|$)/is);
        const arrAirportSimple = block.match(/Destino:\s*(.*?)(?=\s*(?:Compañ[ií]a|Ruta|Origen|Aeropuerto de origen|Aeropuerto de destino|Fecha de salida|Fecha|Hora de salida|Hora|Fecha de llegada|Equipaje|N[uú]mero de vuelo|Nº Vuelo|Terminal|Notas):|$)/is);
        if (arrAirportDetail) {
          arrAirport = cleanVal(arrAirportDetail);
        } else if (arrAirportSimple) {
          arrAirport = cleanVal(arrAirportSimple);
        }

        const depDateMatch = block.match(/(?:Fecha de salida|Fecha):\s*(.*?)(?=\s*(?:Compañ[ií]a|Ruta|Origen|Aeropuerto de origen|Destino|Aeropuerto de destino|Hora de salida|Hora|Fecha de llegada|Hora de llegada|Equipaje|N[uú]mero de vuelo|Nº Vuelo|Terminal|Notas):|$)/is);
        const depTimeMatch = block.match(/(?:Hora de salida|Hora):\s*(.*?)(?=\s*(?:Compañ[ií]a|Ruta|Origen|Aeropuerto de origen|Destino|Aeropuerto de destino|Fecha de salida|Fecha|Fecha de llegada|Hora de llegada|Equipaje|N[uú]mero de vuelo|Nº Vuelo|Terminal|Notas):|$)/is);
        const arrDateMatch = block.match(/(?:Fecha de llegada):\s*(.*?)(?=\s*(?:Compañ[ií]a|Ruta|Origen|Aeropuerto de origen|Destino|Aeropuerto de destino|Fecha de salida|Fecha|Hora de salida|Hora|Hora de llegada|Equipaje|N[uú]mero de vuelo|Nº Vuelo|Terminal|Notas):|$)/is);
        const arrTimeMatch = block.match(/(?:Hora de llegada):\s*(.*?)(?=\s*(?:Compañ[ií]a|Ruta|Origen|Aeropuerto de origen|Destino|Aeropuerto de destino|Fecha de salida|Fecha|Hora de salida|Hora|Fecha de llegada|Equipaje|N[uú]mero de vuelo|Nº Vuelo|Terminal|Notas):|$)/is);
        const baggageMatch = block.match(/Equipaje:\s*(.*?)(?=\s*(?:N[uú]mero de vuelo|Nº Vuelo|Terminal|Notas):|$)/is);
        
        if (airlineMatch && (depAirportDetail || depAirportSimple) && (arrAirportDetail || arrAirportSimple) && depDateMatch && depTimeMatch) {
          const depD = normalizeDate(cleanVal(depDateMatch));
          const depT = cleanVal(depTimeMatch);
          
          let arrD = depD;
          if (arrDateMatch) {
            arrD = normalizeDate(arrDateMatch[1].trim());
          }
          
          let arrT = depT;
          if (arrTimeMatch) {
            arrT = cleanVal(arrTimeMatch);
          }
          
          const fId = 'flight-' + Date.now() + Math.random().toString(36).substr(2, 5);
          
          let airline = cleanVal(airlineMatch);
          if (airline.length > 100) airline = airline.substring(0, 97) + "...";
          
          let flightNum = routeMatch ? cleanVal(routeMatch) : 'N/A';
          const numMatch = block.match(/(?:N[uú]mero de vuelo|Nº Vuelo):\s*(.*?)(?=\s*(?:Terminal|Notas):|$)/is);
          if (numMatch) {
            flightNum = cleanVal(numMatch);
          }
          if (flightNum.length > 50) flightNum = flightNum.substring(0, 47) + "...";
          
          if (depAirport.length > 100) depAirport = depAirport.substring(0, 97) + "...";
          if (arrAirport.length > 100) arrAirport = arrAirport.substring(0, 97) + "...";
          
          let baggage = baggageMatch ? cleanVal(baggageMatch) : '';
          if (baggage.length > 500) baggage = baggage.substring(0, 497) + "...";
          
          trip.flights.push({
            id: fId,
            airline: airline,
            flightNumber: flightNum,
            departureAirport: depAirport,
            arrivalAirport: arrAirport,
            departureTime: `${depD}T${depT}`,
            arrivalTime: `${arrD}T${arrT}`,
            notes: baggage
          });
        }
      });
    }

    // Parse Transfers
    const transferSection = getSectionText(text, "RESUMEN DE TRASLADOS", [
      "RESUMEN DE ACTIVIDADES", 
      "RESUMEN DE BONOS", 
      "DATOS NO INDICADOS",
      "DATOS PENDIENTES",
      "INSTRUCCIÓN FINAL"
    ]);
    if (transferSection) {
      const transferBlocks = transferSection.split(/TRASLADO\s+\d+\s*:?/i);
      transferBlocks.forEach(block => {
        block = block.trim();
        if (!block) return;
        const dateMatch = block.match(/Fecha:\s*(.*?)(?=\s*(?:Tipo|Origen|Destino|Horario|Servicio|Notas):|$)/is);
        const typeMatch = block.match(/Tipo:\s*(.*?)(?=\s*(?:Fecha|Origen|Destino|Horario|Servicio|Notas):|$)/is);
        const originMatch = block.match(/Origen:\s*(.*?)(?=\s*(?:Fecha|Tipo|Destino|Horario|Servicio|Notas):|$)/is);
        const destMatch = block.match(/Destino:\s*(.*?)(?=\s*(?:Fecha|Tipo|Origen|Horario|Servicio|Notas):|$)/is);
        const timeMatch = block.match(/Horario:\s*(.*?)(?=\s*(?:Servicio|Notas):|$)/is);
        const svcMatch = block.match(/Servicio:\s*(.*?)(?=\s*(?:Notas):|$)/is);
        
        if (dateMatch && typeMatch && originMatch && destMatch) {
          const d = normalizeDate(cleanVal(dateMatch));
          const time = timeMatch ? cleanVal(timeMatch) : 'HORARIO A CONFIRMAR';
          const typeStr = cleanVal(typeMatch);
          const originStr = cleanVal(originMatch);
          const destStr = cleanVal(destMatch);
          const svcStr = svcMatch ? cleanVal(svcMatch) : 'PRIVADO';
          
          let transTitle = `Traslado: ${typeStr} (${originStr} → ${destStr})`;
          if (transTitle.length > 100) transTitle = transTitle.substring(0, 97) + "...";
          
          let transLoc = originStr;
          if (transLoc.length > 200) transLoc = transLoc.substring(0, 197) + "...";
          
          let transDesc = `Tipo: ${typeStr}. Servicio: ${svcStr}. Horario: ${time}.`;
          if (transDesc.length > 500) transDesc = transDesc.substring(0, 497) + "...";
 
          trip.itinerary.push({
            id: 'act-tr-' + Date.now() + Math.random().toString(36).substr(2, 5),
            day: getRelDay(d),
            time: time === 'HORARIO A CONFIRMAR' ? '12:00' : time,
            type: 'transport',
            title: transTitle,
            location: transLoc,
            description: transDesc
          });
        }
      });
    }

    // Parse Activities
    const activitySection = getSectionText(text, "RESUMEN DE ACTIVIDADES Y TOURS", [
      "RESUMEN DE BONOS", 
      "DATOS NO INDICADOS",
      "DATOS PENDIENTES",
      "INSTRUCCIÓN FINAL"
    ]);
    if (activitySection) {
      const activityBlocks = activitySection.split(/ACTIVIDAD\s+\d+\s*:?/i);
      activityBlocks.forEach(block => {
        block = block.trim();
        if (!block) return;
        const dateMatch = block.match(/Fecha:\s*(.*?)(?=\s*(?:Nombre|Actividad|Duraci[oó]n|Tipo|Gu[ií]a|Itinerario|Incluye|No incluye|Notas):|$)/is);
        const nameMatch = block.match(/(?:Nombre|Actividad):\s*(.*?)(?=\s*(?:Fecha|Duraci[oó]n|Tipo|Gu[ií]a|Itinerario|Incluye|No incluye|Notas):|$)/is);
        const durMatch = block.match(/Duraci[oó]n(?: aproximada)?:\s*(.*?)(?=\s*(?:Tipo|Gu[ií]a|Itinerario|Incluye|No incluye|Notas):|$)/is);
        const typeMatch = block.match(/Tipo:\s*(.*?)(?=\s*(?:Gu[ií]a|Itinerario|Incluye|No incluye|Notas):|$)/is);
        const guideMatch = block.match(/Gu[ií]a:\s*(.*?)(?=\s*(?:Itinerario|Incluye|No incluye|Notas):|$)/is);
        const itineraryMatch = block.match(/Itinerario:\s*(.*?)(?=\s*(?:Incluye|No incluye|Notas):|$)/is);
        
        if (dateMatch && nameMatch) {
          const d = normalizeDate(cleanVal(dateMatch));
          const name = cleanVal(nameMatch);
          
          let actTitle = name;
          if (actTitle.length > 100) actTitle = actTitle.substring(0, 97) + "...";
          
          let rawLoc = itineraryMatch ? cleanVal(itineraryMatch) : name;
          let actLoc = rawLoc;
          if (actLoc.length > 200) actLoc = actLoc.substring(0, 197) + "...";
          
          let rawDesc = `Duración: ${durMatch ? cleanVal(durMatch) : 'N/D'}. Tipo: ${typeMatch ? cleanVal(typeMatch) : 'N/D'}. Guía: ${guideMatch ? cleanVal(guideMatch) : 'N/D'}.`;
          let actDesc = rawDesc;
          if (actDesc.length > 500) actDesc = actDesc.substring(0, 497) + "...";
 
          trip.itinerary.push({
            id: 'act-ac-' + Date.now() + Math.random().toString(36).substr(2, 5),
            day: getRelDay(d),
            time: "09:00",
            type: inferActivityType(name),
            title: actTitle,
            location: actLoc,
            description: actDesc
          });
        }
      });
    }

    // Parse Extras
    const extraSection = getSectionText(text, "RESUMEN DE BONOS", [
      "DATOS NO INDICADOS",
      "DATOS PENDIENTES",
      "INSTRUCCIÓN FINAL"
    ]) || getSectionText(text, "RESUMEN DE EXTRA", [
      "DATOS NO INDICADOS",
      "DATOS PENDIENTES",
      "INSTRUCCIÓN FINAL"
    ]);
    if (extraSection) {
      const extraBlocks = extraSection.split(/(?:EXTRA|BONO\s*\/\s*PASE|BONO|SEGURO DE VIAJE|SEGURO)\s+\d+\s*:?/i);
      extraBlocks.forEach(block => {
        block = block.trim();
        if (!block) return;
        const typeMatch = block.match(/Tipo:\s*(.*?)(?=\s*(?:Nombre|Descripci[oó]n|Fecha|Duraci[oó]n|Estado|Asistencia m[eé]dica|Gastos de anulaci[oó]n|[AÁ]mbito|Servicios incluidos|Notas):|$)/is);
        const nameMatch = block.match(/(?:Nombre|Descripci[oó]n):\s*(.*?)(?=\s*(?:Tipo|Fecha|Duraci[oó]n|Estado|Asistencia m[eé]dica|Gastos de anulaci[oó]n|[AÁ]mbito|Servicios incluidos|Notas):|$)/is);
        const notesMatch = block.match(/Notas:\s*(.*?)$/is);
        
        let typeStr = typeMatch ? cleanVal(typeMatch) : '';
        let name = nameMatch ? cleanVal(nameMatch) : '';
        
        if (!typeStr && block.toLowerCase().includes('seguro')) {
          typeStr = 'Seguro';
        }
        
        if (!name && typeStr) {
          name = typeStr;
        }
        
        if (typeStr || name) {
          let category = 'Otro';
          if (typeStr.toLowerCase().includes('seguro')) category = 'Seguro';
          else if (typeStr.toLowerCase().includes('bono') || typeStr.toLowerCase().includes('transporte') || typeStr.toLowerCase().includes('pass')) category = 'Reserva';
          
          let docTitle = name;
          if (docTitle.length > 100) docTitle = docTitle.substring(0, 97) + "...";
          
          let docNotes = notesMatch ? cleanVal(notesMatch) : '';
          if (docNotes.length > 500) docNotes = docNotes.substring(0, 497) + "...";
 
          trip.documents.push({
            id: 'doc-' + Date.now() + Math.random().toString(36).substr(2, 5),
            title: docTitle,
            category: category,
            reference: 'N/D',
            notes: docNotes
          });
        }
      });
    }

    return trip;
  };

  const handleStructuredItineraryLocal = async (query) => {
    // Artificial delay to feel natural
    await new Promise(resolve => setTimeout(resolve, 800));
    removeTypingIndicator();

    try {
      const trip = parseStructuredItinerary(query);
      
      const trips = window.WanderSync.getTrips();
      // Filter out default mock data so it doesn't mix with real imported data
      const cleanTrips = trips.filter(t => t.id !== 'trip-japan-2026' && t.id !== 'trip-japan-34-days');
      cleanTrips.push(trip);
      window.WanderSync.setTrips(cleanTrips);
      window.WanderSync.setActiveTripId(trip.id);
      window.WanderSync.setActiveDay(1);
      
      window.WanderSync.saveAndRefresh();
      window.WanderSync.switchTab('section-home');

      let totalNights = 0;
      if (trip.accommodations) {
        trip.accommodations.forEach(acc => {
          const inD = new Date(acc.checkIn + 'T12:00:00');
          const outD = new Date(acc.checkOut + 'T12:00:00');
          if (!isNaN(inD.getTime()) && !isNaN(outD.getTime())) {
            const diff = Math.round((outD - inD) / (1000 * 60 * 60 * 24));
            if (diff > 0) totalNights += diff;
          }
        });
      }
      const totalFlights = trip.flights ? trip.flights.length : 0;
      const totalHotels = trip.accommodations ? trip.accommodations.length : 0;
      const totalTransfers = trip.itinerary ? trip.itinerary.filter(a => a.type === 'transport').length : 0;
      const totalActivities = trip.itinerary ? trip.itinerary.filter(a => a.type !== 'transport').length : 0;
      const totalDays = getTripDaysCount(trip);

      // Detect expected dates from the query to compare
      let expectedDays = 0;
      const startMatch = query.match(/(?:fecha\s+de\s+inicio\s+del\s+viaje|fecha\s+inicio|inicio del viaje|salida\s+inicial):\s*([\d/.-]+)/i);
      const endMatch = query.match(/(?:fecha\s+de\s+fin\s+del\s+viaje|fecha\s+fin|fin del viaje|regreso\s+final):\s*([\d/.-]+)/i);
      if (startMatch && endMatch) {
        const sStr = normalizeDate(startMatch[1].trim(), null);
        const eStr = normalizeDate(endMatch[1].trim(), null);
        if (sStr && eStr) {
          const sD = new Date(sStr + 'T12:00:00');
          const eD = new Date(eStr + 'T12:00:00');
          if (!isNaN(sD.getTime()) && !isNaN(eD.getTime())) {
            expectedDays = Math.round(Math.abs(eD - sD) / (1000 * 60 * 60 * 24)) + 1;
          }
        }
      }

      let reply = `¡Perfecto! He importado y creado tu viaje **"${trip.title}"** con éxito.\n\n`;
      reply += `**Resumen del Itinerario Importado:**\n`;
      reply += `- **Fecha inicio detectada**: ${trip.startDate}\n`;
      reply += `- **Fecha fin detectada**: ${trip.endDate}\n`;
      reply += `- **Total de días generados**: ${totalDays}\n`;
      reply += `- **Total de noches de hotel**: ${totalNights}\n`;
      reply += `- **Total de vuelos**: ${totalFlights}\n`;
      reply += `- **Total de hoteles**: ${totalHotels}\n`;
      reply += `- **Total de actividades**: ${totalActivities}\n`;
      reply += `- **Total de traslados**: ${totalTransfers}\n`;

      if (expectedDays > 0 && totalDays !== expectedDays) {
        reply += `\n❌ **Error: el itinerario generado no cubre todas las fechas del viaje.**`;
      }

      appendMessage('ai', reply);
      chatHistory.push({ role: 'ai', text: reply });
    } catch (err) {
      console.error("Error parsing structured itinerary:", err);
      const reply = "Lo siento, ha ocurrido un error al procesar el itinerario estructurado. Asegúrate de copiar el formato correctamente.";
      appendMessage('ai', reply);
      chatHistory.push({ role: 'ai', text: reply });
    }
  };

  // Helper to scroll messages to bottom
  const scrollToBottom = () => {
    chatMessages.scrollTop = chatMessages.scrollHeight;
  };

  // Render a single message bubble
  const appendMessage = (role, text) => {
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${role}`;
    
    // Support basic bolding and bullets in local messages
    let formattedText = text
      .replace(/\n/g, '<br>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/•\s+/g, '&bull; ');

    bubble.innerHTML = formattedText;
    chatMessages.appendChild(bubble);
    scrollToBottom();
  };

  // Render loading indicator (thinking state)
  let typingBubble = null;
  const showTypingIndicator = () => {
    if (typingBubble) return;
    typingBubble = document.createElement('div');
    typingBubble.className = 'chat-bubble ai typing';
    typingBubble.innerHTML = `
      <span class="dot"></span>
      <span class="dot"></span>
      <span class="dot"></span>
    `;
    chatMessages.appendChild(typingBubble);
    scrollToBottom();
  };

  const removeTypingIndicator = () => {
    if (typingBubble) {
      typingBubble.remove();
      typingBubble = null;
    }
  };

  // Toggle Panel Open/Close
  btnChatToggle.addEventListener('click', () => {
    const isOpen = !chatPanel.classList.contains('hidden');
    if (isOpen) {
      chatPanel.classList.add('hidden');
    } else {
      chatPanel.classList.remove('hidden');
      scrollToBottom();
      setTimeout(() => chatInput.focus(), 100);
    }
  });

  btnChatClose.addEventListener('click', () => {
    chatPanel.classList.add('hidden');
  });

  // Render initial history
  chatHistory.forEach(msg => appendMessage(msg.role, msg.text));

  // Form Submission
  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const query = chatInput.value.trim();
    if (!query) return;

    // Display user message
    appendMessage('user', query);
    chatHistory.push({ role: 'user', text: query });
    chatInput.value = '';

    // Show thinking indicator
    showTypingIndicator();

    const isStructured = query.includes('RESUMEN GENERAL') || query.includes('ITINERARIO DÍA POR DÍA') || query.includes('Fecha de inicio del viaje:');
    if (isStructured) {
      await handleStructuredItineraryLocal(query);
      return;
    }

    try {
      const activeTrip = window.WanderSync ? window.WanderSync.getActiveTrip() : null;
      const geminiApiKey = localStorage.getItem('wandersync_gemini_apikey');

      if (geminiApiKey) {
        // Advanced AI Engine (Gemini API)
        await handleGeminiQuery(query, geminiApiKey, activeTrip);
      } else {
        // Fallback Engine (Local Regex Rules)
        await handleLocalQuery(query, activeTrip);
      }
    } catch (error) {
      console.error("Error in chatbot response processing:", error);
      removeTypingIndicator();
      const reply = "Vaya, ha ocurrido un error al procesar tu solicitud. Por favor, inténtalo de nuevo.";
      appendMessage('ai', reply);
      chatHistory.push({ role: 'ai', text: reply });
    }
  });

  // LOCAL REGEX NLP FALLBACK ENGINE
  const handleLocalQuery = async (query, activeTrip) => {
    // Artificial delay to feel natural
    await new Promise(resolve => setTimeout(resolve, 800));
    removeTypingIndicator();

    const normalized = query.trim().toLowerCase();

    // 1. Help command
    if (normalized === 'ayuda' || normalized === 'help') {
      const reply = `Comandos que entiendo en el modo local (sin API Key):
• **"ir al día [número]"** (ej: *ir al día 3*)
• **"añadir [nombre] a las [hh:mm]"** (ej: *añadir Cena Sushi a las 20:30*)
• **"añadir lugar [nombre]"** (ej: *añadir lugar Shibuya Sky*)
• **"crear viaje a [destino]"** (ej: *crear viaje a Roma*)
• **"crear viaje a japón de 34 días"** (clona la plantilla completa de 34 días de viaje)

Introduce tu **Gemini API Key** en Ajustes para poder usar lenguaje libre completo.`;
      appendMessage('ai', reply);
      chatHistory.push({ role: 'ai', text: reply });
      return;
    }

    // 2. Change day: "ir al dia X" / "dia X"
    const dayMatch = query.match(/(?:ir\s+al\s+)?d[ií]a\s+(\d+)/i);
    if (dayMatch) {
      if (!activeTrip) {
        const reply = "No hay ningún viaje activo en este momento. Crea un viaje primero diciendo **\"crear viaje a [Destino]\"**.";
        appendMessage('ai', reply);
        chatHistory.push({ role: 'ai', text: reply });
        return;
      }
      const targetDay = parseInt(dayMatch[1]);
      const totalDays = getTripDaysCount(activeTrip);

      if (targetDay > 0 && targetDay <= totalDays) {
        window.WanderSync.setActiveDay(targetDay);
        window.WanderSync.switchTab('section-itinerary');
        
        const reply = `¡Entendido! Te he llevado al **Día ${targetDay}** de tu itinerario.`;
        appendMessage('ai', reply);
        chatHistory.push({ role: 'ai', text: reply });
      } else {
        const reply = `El día **${targetDay}** no es válido para este viaje. Tu viaje tiene **${totalDays}** días en total (Día 1 al Día ${totalDays}).`;
        appendMessage('ai', reply);
        chatHistory.push({ role: 'ai', text: reply });
      }
      return;
    }

    // 3. Clone 34-day Japan trip: "japón" + "34 días"
    if (normalized.includes('japón') && (normalized.includes('34 días') || normalized.includes('34 dias'))) {
      const template = window.WanderSync.getTrips().find(t => t.id === 'trip-japan-34-days');
      if (template) {
        const newTrip = JSON.parse(JSON.stringify(template));
        newTrip.id = 'trip-' + Date.now() + Math.random().toString(36).substr(2, 5);
        newTrip.title = "Gran Aventura en Japón (Copia)";
        
        // Generate fresh relative dates starting today
        const start = new Date();
        const end = new Date();
        end.setDate(end.getDate() + 33);
        
        const formatYYYYMMDD = (date) => date.toISOString().split('T')[0];
        const oldStartStr = template.startDate;
        
        newTrip.startDate = formatYYYYMMDD(start);
        newTrip.endDate = formatYYYYMMDD(end);
        
        // Update flights dates relative to start date
        if (newTrip.flights) {
          newTrip.flights.forEach(f => {
            if (f.departureTime) {
              const diffDays = Math.round((new Date(f.departureTime.split('T')[0] + 'T12:00:00') - new Date(oldStartStr + 'T12:00:00')) / (1000 * 60 * 60 * 24));
              const newDepDate = new Date(start);
              newDepDate.setDate(newDepDate.getDate() + diffDays);
              f.departureTime = formatYYYYMMDD(newDepDate) + 'T' + f.departureTime.split('T')[1];
            }
            if (f.arrivalTime) {
              const diffDays = Math.round((new Date(f.arrivalTime.split('T')[0] + 'T12:00:00') - new Date(oldStartStr + 'T12:00:00')) / (1000 * 60 * 60 * 24));
              const newArrDate = new Date(start);
              newArrDate.setDate(newArrDate.getDate() + diffDays);
              f.arrivalTime = formatYYYYMMDD(newArrDate) + 'T' + f.arrivalTime.split('T')[1];
            }
          });
        }
        
        // Update accommodations checkIn/checkOut
        if (newTrip.accommodations) {
          newTrip.accommodations.forEach(a => {
            if (a.checkIn) {
              const diffDays = Math.round((new Date(a.checkIn + 'T12:00:00') - new Date(oldStartStr + 'T12:00:00')) / (1000 * 60 * 60 * 24));
              const newCheckIn = new Date(start);
              newCheckIn.setDate(newCheckIn.getDate() + diffDays);
              a.checkIn = formatYYYYMMDD(newCheckIn);
            }
            if (a.checkOut) {
              const diffDays = Math.round((new Date(a.checkOut + 'T12:00:00') - new Date(oldStartStr + 'T12:00:00')) / (1000 * 60 * 60 * 24));
              const newCheckOut = new Date(start);
              newCheckOut.setDate(newCheckOut.getDate() + diffDays);
              a.checkOut = formatYYYYMMDD(newCheckOut);
            }
          });
        }
        
        const trips = window.WanderSync.getTrips();
        trips.push(newTrip);
        window.WanderSync.setTrips(trips);
        window.WanderSync.setActiveTripId(newTrip.id);
        window.WanderSync.setActiveDay(1);
        window.WanderSync.saveAndRefresh();
        window.WanderSync.switchTab('section-home');
        
        const reply = `¡Hecho! He clonado el viaje plantilla **"Gran Aventura en Japón: 34 Días"** y he ajustado todas las fechas de vuelos y hoteles para que comiencen hoy (${formatYYYYMMDD(start)}). ¡A disfrutar!`;
        appendMessage('ai', reply);
        chatHistory.push({ role: 'ai', text: reply });
        return;
      }
    }

    // 4. Add activity: "añadir/agregar actividad [Nombre] a las [HH:MM]" or "añadir [Nombre] a las [HH:MM]"
    const actMatch = query.match(/(?:a[nñ]adir|agregar)(?:\s+actividad)?\s+(.+)\s+a\s+las\s+(\d{1,2}:\d{2})/i);
    if (actMatch) {
      if (!activeTrip) {
        const reply = "No hay ningún viaje activo en este momento. Crea un viaje primero diciendo **\"crear viaje a [Destino]\"**.";
        appendMessage('ai', reply);
        chatHistory.push({ role: 'ai', text: reply });
        return;
      }
      const title = actMatch[1].trim();
      let time = actMatch[2].trim();
      
      // Pad single-digit hour if needed (e.g. "9:30" -> "09:30")
      if (time.indexOf(':') === 1) {
        time = '0' + time;
      }

      const activeDay = window.WanderSync.getActiveDay() || 1;
      
      const newAct = {
        id: 'act-' + Date.now(),
        day: activeDay,
        time: time,
        type: inferActivityType(title),
        title: title,
        location: title, // Fallback location name is the title itself
        coords: null,
        description: "Añadido por el asistente de IA local"
      };

      if (!activeTrip.itinerary) activeTrip.itinerary = [];
      activeTrip.itinerary.push(newAct);
      
      window.WanderSync.saveAndRefresh();
      window.WanderSync.switchTab('section-itinerary');

      const reply = `He añadido la actividad **"${title}"** a tu itinerario del **Día ${activeDay}** a las **${time}**.`;
      appendMessage('ai', reply);
      chatHistory.push({ role: 'ai', text: reply });
      return;
    }

    // 5. Add place: "añadir lugar [Nombre]"
    const placeMatch = query.match(/(?:a[nñ]adir|agregar|guardar)\s+lugar\s+(.+)/i);
    if (placeMatch) {
      if (!activeTrip) {
        const reply = "No hay ningún viaje activo en este momento. Crea un viaje primero diciendo **\"crear viaje a [Destino]\"**.";
        appendMessage('ai', reply);
        chatHistory.push({ role: 'ai', text: reply });
        return;
      }
      const name = placeMatch[1].trim();
      const newPlace = {
        id: 'place-' + Date.now(),
        name: name,
        category: 'Otros',
        visited: false,
        address: '',
        notes: 'Añadido por el asistente de IA local',
        coords: null
      };

      if (!activeTrip.places) activeTrip.places = [];
      activeTrip.places.push(newPlace);
      
      window.WanderSync.saveAndRefresh();
      window.WanderSync.switchTab('section-places');

      const reply = `He guardado **"${name}"** en tu lista de deseos de lugares que visitar.`;
      appendMessage('ai', reply);
      chatHistory.push({ role: 'ai', text: reply });
      return;
    }

    // 6. Create trip: supports "crear", "creame", "crea", "nuevo", etc. and extracts destinations cleanly
    const createTripMatch = query.match(/(?:crear|nuevo|crea|cr[eé]ame)\s+(?:un\s+)?viaje\s+(?:a\s+)?(.+)/i);
    if (createTripMatch) {
      const rawDest = createTripMatch[1];
      const daysMatch = query.match(/(\d+)\s+d[ií]as/i);
      let durationDays = 8;
      if (daysMatch) {
        durationDays = parseInt(daysMatch[1]);
      }

      // Clean common auxiliary terms to isolate the destination
      let dest = rawDest
        .replace(/(?:de\s+)?\d+\s+d[ií]as?/gi, '')
        .replace(/(?:en\s+)?(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)/gi, '')
        .replace(/como\s+tu\s+quieras/gi, '')
        .replace(/\s+/g, ' ')
        .trim();
      dest = dest.replace(/^a\s+/i, '').replace(/^al\s+/i, '').trim();
      if (!dest) dest = "Destino";
      if (dest.length > 50) {
        dest = dest.substring(0, 47) + "...";
      }

      const destCap = dest.charAt(0).toUpperCase() + dest.slice(1);
      
      const start = new Date();
      const end = new Date();
      end.setDate(end.getDate() + (durationDays - 1));
      
      const formatYYYYMMDD = (date) => date.toISOString().split('T')[0];

      const newTrip = {
        id: 'trip-' + Date.now(),
        title: `Viaje a ${destCap}`,
        destination: destCap,
        startDate: formatYYYYMMDD(start),
        endDate: formatYYYYMMDD(end),
        flights: [],
        accommodations: [],
        itinerary: [],
        places: [],
        documents: []
      };

      const trips = window.WanderSync.getTrips();
      trips.push(newTrip);
      window.WanderSync.setTrips(trips);
      window.WanderSync.setActiveTripId(newTrip.id);
      window.WanderSync.setActiveDay(1);
      window.WanderSync.saveAndRefresh();
      window.WanderSync.switchTab('section-home');

      const reply = `¡Viaje creado con éxito! He configurado tu **"Viaje a ${destCap}"** de ${durationDays} días (desde hoy hasta el ${formatYYYYMMDD(end)}). Ahora puedes añadirle vuelos, hoteles o actividades.`;
      appendMessage('ai', reply);
      chatHistory.push({ role: 'ai', text: reply });
      return;
    }

    // Fallback if local command is not parsed
    const reply = `No he podido entender tu comando en el modo sin conexión. 

Prueba escribiendo **"ayuda"** para ver los comandos válidos, o introduce tu **Gemini API Key** en el menú de Ajustes ⚙️ para hablar conmigo en lenguaje natural completo e inteligente.`;
    appendMessage('ai', reply);
    chatHistory.push({ role: 'ai', text: reply });
  };

  // ADVANCED GOOGLE GEMINI ENGINE
  const handleGeminiQuery = async (query, apiKey, activeTrip) => {
    const totalDays = activeTrip ? getTripDaysCount(activeTrip) : 0;
    const activeDay = window.WanderSync.getActiveDay() || 1;
    const currentTab = document.querySelector('.bottom-nav .nav-item.active')?.dataset.target || 'section-home';

    // Map history to Gemini API contents format (alternate user/model roles starting with user)
    const userStartIndex = chatHistory.findIndex(msg => msg.role === 'user');
    let apiHistory = [];
    if (userStartIndex !== -1) {
      apiHistory = chatHistory.slice(userStartIndex).map(msg => ({
        role: msg.role === 'ai' ? 'model' : 'user',
        parts: [{ text: msg.text }]
      }));
    } else {
      apiHistory = [
        {
          role: "user",
          parts: [{ text: query }]
        }
      ];
    }

    // Build the contextual instruction prompt
    const systemPrompt = `Eres el asistente inteligente de la app de viajes "WanderSync".
Tu objetivo es ayudar al usuario a planificar y organizar su viaje interpretando sus peticiones en lenguaje natural y traduciéndolas a acciones de edición estructuradas.

REGLA PRINCIPAL DE DURACIÓN DEL VIAJE (OBLIGATORIA):
- La duración del viaje debe calcularse SIEMPRE usando la fecha real de inicio y la fecha real de fin del viaje indicadas en el documento o introducidas por el usuario.
- NO limites nunca un viaje a 7 días ni uses una semana por defecto.
- Debes generar todos los días reales entre el inicio y el fin del viaje (ej: si el viaje va de 10/08/2026 a 01/09/2026, debes crear el viaje desde el 10/08/2026 hasta el 01/09/2026 mediante la acción "CREATE_TRIP" especificando startDate "2026-08-10" y endDate "2026-09-01").
- Para la acción "CREATE_TRIP", es OBLIGATORIO extraer e incluir tanto "startDate" como "endDate" en formato "YYYY-MM-DD". No omitas "endDate".
- Acepta viajes de cualquier duración (1 día, 15 días, 23 días, 30 días, o más).

INFORMACIÓN DEL VIAJE ACTIVO ACTUAL:
- Título del viaje: "${activeTrip ? activeTrip.title : 'Ninguno'}"
- Destino principal: "${activeTrip ? activeTrip.destination : 'Ninguno'}"
- Fecha de inicio: ${activeTrip ? activeTrip.startDate : 'Ninguno'}
- Fecha de finalización: ${activeTrip ? activeTrip.endDate : 'Ninguno'}
- Duración total en días: ${totalDays} días
- Día activo seleccionado por el usuario: Día ${activeDay} (de un total de ${totalDays})
- Pestaña/Vista actual abierta: "${currentTab}"
- Fecha de hoy real en el sistema: ${new Date().toISOString().split('T')[0]}

DATOS COMPLETOS DEL VIAJE EN FORMATO JSON:
${activeTrip ? JSON.stringify(activeTrip, null, 2) : 'Ninguno'}

INSTRUCCIONES CLAVE:
1. Mantén sintonía con el historial de la conversación. Si el usuario ya está planificando un viaje a Japón + Estados Unidos, asume ese contexto.
2. Si el usuario te pasa un documento de itinerario completo con fechas (ej: de 10/08/2026 a 01/09/2026) o te pide crear un viaje nuevo, genera la acción de tipo "CREATE_TRIP" al principio del array de acciones con la fecha de inicio ("startDate") y la fecha de fin ("endDate") reales extraídas del texto.
3. No limites la planificación a 7 días. Genera todas las actividades, vuelos, alojamientos y traslados correspondientes a todo el rango del viaje, incluso si el viaje es de 23, 30 o más días.
4. Si un día no tiene actividad, no te inventes actividades ficticias; no devuelvas acciones para ese día (el sistema mostrará que es un día libre).
5. Responde estrictamente con un objeto JSON válido.

FORMATO JSON ESPERADO:
{
  "actions": [
    {
      "type": "CREATE_TRIP" | "SAVE_ACTIVITY" | "DELETE_ACTIVITY" | "SAVE_FLIGHT" | "DELETE_FLIGHT" | "SAVE_ACCOMMODATION" | "DELETE_ACCOMMODATION" | "SAVE_DOCUMENT" | "DELETE_DOCUMENT" | "SAVE_PLACE" | "DELETE_PLACE" | "CHANGE_DAY",
      "data": { ... }
    }
  ],
  "reply": "Respuesta en español explicando lo que has configurado."
}

ESQUEMAS DE DATA POR ACCIÓN:

- type: "CREATE_TRIP"
  data: {
    "title": "Título del viaje",
    "destination": "Destino principal",
    "startDate": "YYYY-MM-DD (Fecha real de inicio)",
    "endDate": "YYYY-MM-DD (Fecha real de fin. OBLIGATORIO)"
  }

- type: "SAVE_ACTIVITY" (Añadir o Editar actividad)
  data: {
    "id": "id-de-la-actividad" (obligatorio solo para editar, omitir para añadir nueva),
    "date": "fecha exacta de la actividad en formato 'YYYY-MM-DD' o 'DD/MM/YYYY' (ej: '2026-08-12'). Usa siempre este campo cuando conozcas la fecha exacta en lugar de calcular días relativos.",
    "day": "número de día relativo entero (ej: 3). Úsalo SOLO si no se conoce la fecha exacta de calendario.",
    "time": "HH:MM" (formato 24h),
    "title": "nombre de la actividad",
    "type": "sightseeing" | "food" | "transport" | "lodging" | "other",
    "location": "Nombre del lugar o dirección",
    "description": "Notas sobre la actividad",
    "coords": {"lat": número, "lng": número} (opcional)
  }

- type: "DELETE_ACTIVITY"
  data: {
    "id": "id-de-la-actividad-a-eliminar"
  }

- type: "SAVE_FLIGHT" (Añadir o Editar vuelo)
  data: {
    "id": "id-del-vuelo" (obligatorio solo para editar, omitir para añadir nuevo),
    "airline": "nombre aerolínea",
    "flightNumber": "código vuelo",
    "departureAirport": "aeropuerto origen",
    "arrivalAirport": "aeropuerto destino",
    "departureTime": "YYYY-MM-DDTHH:MM o DD/MM/YYYY HH:MM",
    "arrivalTime": "YYYY-MM-DDTHH:MM o DD/MM/YYYY HH:MM",
    "bookingRef": "código de reserva (opcional)",
    "notes": "equipaje, terminal, etc. (opcional)",
    "coords": {"lat": número, "lng": número}
  }

- type: "DELETE_FLIGHT"
  data: {
    "id": "id-del-vuelo-a-eliminar"
  }

- type: "SAVE_ACCOMMODATION" (Añadir o Editar alojamiento)
  data: {
    "id": "id-del-alojamiento" (obligatorio solo para editar, omitir para añadir nuevo),
    "name": "nombre del hotel/apartamento",
    "address": "dirección completa",
    "checkIn": "YYYY-MM-DD o DD/MM/YYYY",
    "checkOut": "YYYY-MM-DD o DD/MM/YYYY",
    "bookingRef": "referencia de reserva (opcional)",
    "notes": "instrucciones, desayuno, etc. (opcional)",
    "coords": {"lat": número, "lng": número}
  }

- type: "DELETE_ACCOMMODATION"
  data: {
    "id": "id-del-alojamiento-a-eliminar"
  }

- type: "SAVE_DOCUMENT" (Añadir o Editar documento)
  data: {
    "id": "id-del-documento" (obligatorio solo para editar, omitir para añadir nuevo),
    "title": "nombre del documento",
    "category": "Identificación" | "Reserva" | "Seguro" | "Ticket" | "Otro",
    "reference": "número de referencia/documento (opcional)",
    "expiryDate": "YYYY-MM-DD o DD/MM/YYYY" (opcional),
    "notes": "notes adicionales (opcional)",
    "url": "enlace web (opcional)"
  }

- type: "DELETE_DOCUMENT"
  data: {
    "id": "id-del-documento-a-eliminar"
  }

- type: "SAVE_PLACE" (Añadir o Editar lugar de interés)
  data: {
    "id": "id-del-lugar" (obligatorio solo para editar, omitir para añadir nuevo),
    "name": "nombre del lugar",
    "category": "Actividad" | "Monumento" | "Comida" | "Naturaleza" | "Compras" | "Otros",
    "address": "dirección aproximada (opcional)",
    "visited": false,
    "notes": "comentarios sobre el sitio (opcional)",
    "coords": {"lat": número, "lng": número}
  }

- type: "DELETE_PLACE"
  data: {
    "id": "id-del-lugar-a-eliminar"
  }

- type: "CHANGE_DAY"
  data: {
    "date": "fecha exacta a seleccionar en formato 'YYYY-MM-DD' o 'DD/MM/YYYY' (ej: '2026-08-12'). Usa siempre este campo cuando conozcas la fecha exacta.",
    "day": "número de día relativo entero (ej: 3). Úsalo SOLO si no se conoce la fecha exacta."
  }`;

    const jsonSchema = {
      type: "OBJECT",
      properties: {
        actions: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              type: {
                type: "STRING",
                enum: [
                  "CREATE_TRIP",
                  "ADD_ACTIVITY", "SAVE_ACTIVITY", "DELETE_ACTIVITY",
                  "ADD_FLIGHT", "SAVE_FLIGHT", "DELETE_FLIGHT",
                  "ADD_ACCOMMODATION", "SAVE_ACCOMMODATION", "DELETE_ACCOMMODATION",
                  "ADD_DOCUMENT", "SAVE_DOCUMENT", "DELETE_DOCUMENT",
                  "ADD_PLACE", "SAVE_PLACE", "DELETE_PLACE",
                  "CHANGE_DAY"
                ]
              },
              data: {
                type: "OBJECT",
                properties: {
                  id: { type: "STRING" },
                  day: { type: "STRING" },
                  date: { type: "STRING" },
                  time: { type: "STRING" },
                  title: { type: "STRING" },
                  type: { type: "STRING" },
                  location: { type: "STRING" },
                  description: { type: "STRING" },
                  airline: { type: "STRING" },
                  flightNumber: { type: "STRING" },
                  departureAirport: { type: "STRING" },
                  arrivalAirport: { type: "STRING" },
                  departureTime: { type: "STRING" },
                  arrivalTime: { type: "STRING" },
                  bookingRef: { type: "STRING" },
                  notes: { type: "STRING" },
                  name: { type: "STRING" },
                  address: { type: "STRING" },
                  checkIn: { type: "STRING" },
                  checkOut: { type: "STRING" },
                  category: { type: "STRING" },
                  reference: { type: "STRING" },
                  expiryDate: { type: "STRING" },
                  url: { type: "STRING" },
                  visited: { type: "BOOLEAN" },
                  destination: { type: "STRING" },
                  startDate: { type: "STRING" },
                  endDate: { type: "STRING" },
                  coords: {
                    type: "OBJECT",
                    properties: {
                      lat: { type: "NUMBER" },
                      lng: { type: "NUMBER" }
                    }
                  }
                }
              }
            },
            required: ["type"]
          }
        },
        reply: { type: "STRING" }
      },
      required: ["actions", "reply"]
    };

    // Construct API Request Payload
    const payload = {
      contents: apiHistory,
      systemInstruction: {
        parts: [{ text: systemPrompt }]
      },
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: jsonSchema
      }
    };

    let modelName = 'gemini-2.5-flash';
    let response;

    try {
      response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        throw new Error(`Gemini API HTTP Error status: ${response.status}`);
      }
    } catch (err) {
      console.warn(`Failed fetch with ${modelName}, retrying with gemini-1.5-flash fallback...`, err);
      modelName = 'gemini-1.5-flash';
      response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    }

    if (!response.ok) {
      throw new Error(`Gemini API fallback error status: ${response.status}`);
    }

    const resJson = await response.json();
    const responseText = resJson.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!responseText) {
      throw new Error("No text response from Gemini API");
    }

    // Clean markdown code blocks from responseText if present
    let cleanText = responseText.trim();
    if (cleanText.startsWith("```")) {
      cleanText = cleanText.replace(/^```json\s*/i, "").replace(/^```\s*/, "").replace(/\s*```$/, "");
    }

    // Parse JSON Actions
    let resultObj;
    try {
      resultObj = JSON.parse(cleanText);
    } catch (parseErr) {
      console.error("SyntaxError parsing Gemini response:", cleanText, parseErr);
      throw new Error("La respuesta de la IA no tenía el formato JSON esperado.");
    }
    
    // Process Actions
    let lastTargetTab = null;
    let currentTrip = activeTrip;

    // Helper: Normalize date string to YYYY-MM-DD
    const normalizeDate = (dateStr, fallback) => {
      if (!dateStr) return fallback;
      let str = String(dateStr).trim();
      str = str.split(/[T\s]/)[0];
      
      if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
        return str;
      }
      if (/^\d{4}\/\d{2}\/\d{2}$/.test(str)) {
        return str.replace(/\//g, '-');
      }
      if (/^\d{2}\/\d{2}\/\d{4}$/.test(str)) {
        const parts = str.split('/');
        return `${parts[2]}-${parts[1]}-${parts[0]}`;
      }
      if (/^\d{2}-\d{2}-\d{4}$/.test(str)) {
        const parts = str.split('-');
        return `${parts[2]}-${parts[1]}-${parts[0]}`;
      }
      if (/^\d{4}-\d{2}$/.test(str)) {
        return str + "-01";
      }
      if (/^\d{4}\/\d{2}$/.test(str)) {
        return str.replace(/\//g, '-') + "-01";
      }
      
      const parsed = new Date(str);
      if (!isNaN(parsed.getTime())) {
        return parsed.toISOString().split('T')[0];
      }
      return fallback;
    };

    // Helper: Normalize datetime string to YYYY-MM-DDTHH:MM
    const normalizeDateTime = (dateTimeStr, fallback) => {
      if (!dateTimeStr) return fallback;
      let str = String(dateTimeStr).trim();
      
      if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(str)) {
        return str;
      }
      
      const timeMatch = str.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/);
      let timePart = "12:00";
      if (timeMatch) {
        let hour = timeMatch[1].padStart(2, '0');
        let minute = timeMatch[2];
        timePart = `${hour}:${minute}`;
      }
      
      let datePartStr = str;
      if (timeMatch) {
        datePartStr = str.replace(timeMatch[0], '');
      }
      datePartStr = datePartStr.replace(/a\s+las/gi, '')
                               .replace(/hs?/gi, '')
                               .replace(/@/g, '')
                               .replace(/\s+/g, ' ')
                               .trim();
                               
      const normalizedDate = normalizeDate(datePartStr, null);
      if (normalizedDate) {
        return `${normalizedDate}T${timePart}`;
      }
      
      const parsed = new Date(str);
      if (!isNaN(parsed.getTime())) {
        const yyyymmdd = parsed.toISOString().split('T')[0];
        const hh = String(parsed.getHours()).padStart(2, '0');
        const mm = String(parsed.getMinutes()).padStart(2, '0');
        return `${yyyymmdd}T${hh}:${mm}`;
      }
      return fallback;
    };

    // Helper: Resolve relative day integer from either a relative index or exact calendar date
    const resolveActivityDay = (dayVal, trip, fallbackDay) => {
      if (dayVal === undefined || dayVal === null || dayVal === '') {
        return fallbackDay;
      }
      
      const strVal = String(dayVal).trim();
      const parsedDateStr = normalizeDate(strVal, null);
      if (parsedDateStr && trip && trip.startDate) {
        const start = new Date(trip.startDate + 'T12:00:00');
        const current = new Date(parsedDateStr + 'T12:00:00');
        if (!isNaN(start.getTime()) && !isNaN(current.getTime())) {
          const diffTime = current - start;
          const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
          const relDay = diffDays + 1;
          const totalDays = getTripDaysCount(trip);
          if (relDay >= 1 && relDay <= totalDays) {
            return relDay;
          }
        }
      }
      
      const parsedInt = parseInt(dayVal);
      if (!isNaN(parsedInt)) {
        return parsedInt;
      }
      return fallbackDay;
    };

    // Helper: Safe date parser to prevent RangeError on Invalid Date toISOString()
    const parseDateSafe = (dateStr, fallbackDate) => {
      const norm = normalizeDate(dateStr, null);
      if (norm) {
        const parsed = new Date(norm + 'T12:00:00');
        if (!isNaN(parsed.getTime())) return parsed;
      }
      return fallbackDate;
    };

    // Helper: Save item to specified array in currentTrip (inserts or updates)
    const saveItem = (arrayName, itemData, idPrefix) => {
      if (!currentTrip) return;
      if (!currentTrip[arrayName]) currentTrip[arrayName] = [];
      
      const id = itemData.id || (idPrefix + '-' + Date.now() + Math.random().toString(36).substr(2, 5));
      const finalItem = { ...itemData, id };
      
      const idx = currentTrip[arrayName].findIndex(item => item.id === id);
      if (idx !== -1) {
        currentTrip[arrayName][idx] = { ...currentTrip[arrayName][idx], ...finalItem };
      } else {
        currentTrip[arrayName].push(finalItem);
      }
    };

    if (resultObj.actions && Array.isArray(resultObj.actions)) {
      resultObj.actions.forEach(action => {
        const type = action.type;
        const data = action.data;

        if (type === 'CREATE_TRIP') {
          const startD = parseDateSafe(data.startDate, new Date());
          const startDate = startD.toISOString().split('T')[0];
          
          let endD = parseDateSafe(data.endDate, null);
          
          if (!endD) {
            // Fail-safe 1: Parse end date from the query text using various patterns
            const endMatch = query.match(/(?:fecha\s+de\s+fin\s+del\s+viaje|fecha\s+fin|fin del viaje|regreso\s+final):\s*([\d/.-]+)/i);
            if (endMatch) {
              endD = parseDateSafe(endMatch[1].trim(), null);
            }
          }

          if (!endD) {
            // Fail-safe 2: Find all calendar dates in query, if we find two, treat second as end date
            const datePattern = /\b(\d{2})[/\-](\d{2})[/\-](\d{4})\b/g;
            const dateMatches = [...query.matchAll(datePattern)];
            if (dateMatches.length >= 2) {
              const d1 = normalizeDate(dateMatches[0][0]);
              const d2 = normalizeDate(dateMatches[dateMatches.length - 1][0]);
              if (d1 && d2) {
                const dt1 = new Date(d1 + 'T12:00:00');
                const dt2 = new Date(d2 + 'T12:00:00');
                if (dt2 > dt1) {
                  endD = dt2;
                }
              }
            }
          }

          if (!endD) {
            // Fail-safe 3: Parse duration in days from user query if present and endDate is missing
            const durationMatches = [...query.matchAll(/(\d+)\s+d[ií]as/gi)];
            let durationDays = 8;
            if (durationMatches.length > 0) {
              // Prefer the largest day count matched, or the one containing 'viaje'
              let bestMatch = durationMatches[0];
              for (const m of durationMatches) {
                const textAround = query.substring(Math.max(0, m.index - 30), Math.min(query.length, m.index + 30)).toLowerCase();
                if (textAround.includes('viaje') || textAround.includes('duración') || textAround.includes('duracion')) {
                  bestMatch = m;
                  break;
                }
              }
              durationDays = parseInt(bestMatch[1]);
            }
            endD = new Date(startD.getTime());
            endD.setDate(endD.getDate() + (durationDays - 1));
          }
          const endDate = endD.toISOString().split('T')[0];

          let tripTitle = data.title || `Viaje a ${data.destination || "Destino"}`;
          if (tripTitle.length > 50) tripTitle = tripTitle.substring(0, 47) + "...";
          let tripDest = data.destination || "Destino";
          if (tripDest.length > 50) tripDest = tripDest.substring(0, 47) + "...";

          const newTrip = {
            id: 'trip-' + Date.now() + Math.random().toString(36).substr(2, 5),
            title: tripTitle,
            destination: tripDest,
            startDate: startDate,
            endDate: endDate,
            flights: [],
            accommodations: [],
            itinerary: [],
            places: [],
            documents: []
          };
          const trips = window.WanderSync.getTrips();
          // Filter out default mock data so it doesn't mix with real imported data
          const cleanTrips = trips.filter(t => t.id !== 'trip-japan-2026' && t.id !== 'trip-japan-34-days');
          cleanTrips.push(newTrip);
          window.WanderSync.setTrips(cleanTrips);
          window.WanderSync.setActiveTripId(newTrip.id);
          window.WanderSync.setActiveDay(1);
          
          currentTrip = newTrip;
          lastTargetTab = 'section-home';

        } else if (type === 'ADD_ACTIVITY' || type === 'SAVE_ACTIVITY') {
          const actDay = resolveActivityDay(data.date || data.day, currentTrip, activeDay);
          const activityData = {
            day: actDay,
            time: data.time || "12:00",
            type: data.type || inferActivityType(data.title || ""),
            title: data.title || "Actividad",
            location: data.location || data.title || "",
            coords: data.coords || null,
            description: data.description || ""
          };
          if (data.id) activityData.id = data.id;
          saveItem('itinerary', activityData, 'act');
          window.WanderSync.setActiveDay(actDay);
          lastTargetTab = 'section-itinerary';

        } else if (type === 'DELETE_ACTIVITY') {
          if (currentTrip && currentTrip.itinerary && data.id) {
            currentTrip.itinerary = currentTrip.itinerary.filter(item => item.id !== data.id);
          }
          lastTargetTab = 'section-itinerary';

        } else if (type === 'ADD_FLIGHT' || type === 'SAVE_FLIGHT') {
          if (currentTrip) {
            const flightData = {
              airline: data.airline || "Aerolínea",
              flightNumber: data.flightNumber || "N/A",
              departureAirport: data.departureAirport || "Origen",
              arrivalAirport: data.arrivalAirport || "Destino",
              departureTime: normalizeDateTime(data.departureTime, currentTrip.startDate + "T12:00"),
              arrivalTime: normalizeDateTime(data.arrivalTime, currentTrip.startDate + "T14:00"),
              bookingRef: data.bookingRef || "",
              notes: data.notes || "",
              coords: data.coords || null
            };
            if (data.id) flightData.id = data.id;
            saveItem('flights', flightData, 'flight');
          }
          lastTargetTab = 'section-flights';

        } else if (type === 'DELETE_FLIGHT') {
          if (currentTrip && currentTrip.flights && data.id) {
            currentTrip.flights = currentTrip.flights.filter(item => item.id !== data.id);
          }
          lastTargetTab = 'section-flights';

        } else if (type === 'ADD_ACCOMMODATION' || type === 'SAVE_ACCOMMODATION') {
          if (currentTrip) {
            const accData = {
              name: data.name || "Alojamiento",
              address: data.address || "",
              checkIn: normalizeDate(data.checkIn, currentTrip.startDate),
              checkOut: normalizeDate(data.checkOut, currentTrip.endDate),
              bookingRef: data.bookingRef || "",
              notes: data.notes || "",
              coords: data.coords || null
            };
            if (data.id) accData.id = data.id;
            saveItem('accommodations', accData, 'acc');
          }
          lastTargetTab = 'section-accommodations';

        } else if (type === 'DELETE_ACCOMMODATION') {
          if (currentTrip && currentTrip.accommodations && data.id) {
            currentTrip.accommodations = currentTrip.accommodations.filter(item => item.id !== data.id);
          }
          lastTargetTab = 'section-accommodations';

        } else if (type === 'ADD_DOCUMENT' || type === 'SAVE_DOCUMENT') {
          if (currentTrip) {
            const docData = {
              title: data.title || "Documento",
              category: data.category || "Otro",
              reference: data.reference || "",
              expiryDate: normalizeDate(data.expiryDate, ""),
              notes: data.notes || "",
              url: data.url || ""
            };
            if (data.id) docData.id = data.id;
            saveItem('documents', docData, 'doc');
          }
          lastTargetTab = 'section-documents';

        } else if (type === 'DELETE_DOCUMENT') {
          if (currentTrip && currentTrip.documents && data.id) {
            currentTrip.documents = currentTrip.documents.filter(item => item.id !== data.id);
          }
          lastTargetTab = 'section-documents';

        } else if (type === 'ADD_PLACE' || type === 'SAVE_PLACE') {
          if (currentTrip) {
            const placeData = {
              name: data.name || "Lugar",
              category: data.category || "Otros",
              visited: typeof data.visited === 'boolean' ? data.visited : false,
              address: data.address || "",
              notes: data.notes || "",
              coords: data.coords || null
            };
            if (data.id) placeData.id = data.id;
            saveItem('places', placeData, 'place');
          }
          lastTargetTab = 'section-places';

        } else if (type === 'DELETE_PLACE') {
          if (currentTrip && currentTrip.places && data.id) {
            currentTrip.places = currentTrip.places.filter(item => item.id !== data.id);
          }
          lastTargetTab = 'section-places';

        } else if (type === 'CHANGE_DAY') {
          if (currentTrip) {
            const targetDay = resolveActivityDay(data.date || data.day, currentTrip, activeDay);
            const totalDays = getTripDaysCount(currentTrip);
            if (targetDay > 0 && targetDay <= totalDays) {
              window.WanderSync.setActiveDay(targetDay);
            }
          }
          lastTargetTab = 'section-itinerary';
        }
      });

      // Save changes and trigger UI refresh if any actions occurred
      if (resultObj.actions.length > 0) {
        window.WanderSync.saveAndRefresh();
        if (lastTargetTab) {
          window.WanderSync.switchTab(lastTargetTab);
        }
      }

      // Generate Import Summary & Validation Check
      if (currentTrip && resultObj.actions.some(act => act.type === 'CREATE_TRIP' || act.type === 'SAVE_ACTIVITY' || act.type === 'SAVE_FLIGHT' || act.type === 'SAVE_ACCOMMODATION')) {
        let totalNights = 0;
        if (currentTrip.accommodations) {
          currentTrip.accommodations.forEach(acc => {
            const inD = new Date(acc.checkIn + 'T12:00:00');
            const outD = new Date(acc.checkOut + 'T12:00:00');
            if (!isNaN(inD.getTime()) && !isNaN(outD.getTime())) {
              const diff = Math.round((outD - inD) / (1000 * 60 * 60 * 24));
              if (diff > 0) totalNights += diff;
            }
          });
        }
        const totalFlights = currentTrip.flights ? currentTrip.flights.length : 0;
        const totalHotels = currentTrip.accommodations ? currentTrip.accommodations.length : 0;
        const totalTransfers = currentTrip.itinerary ? currentTrip.itinerary.filter(a => a.type === 'transport').length : 0;
        const totalActivities = currentTrip.itinerary ? currentTrip.itinerary.filter(a => a.type !== 'transport').length : 0;
        const totalDays = getTripDaysCount(currentTrip);

        // Detect expected dates from the query to compare
        let expectedDays = 0;
        const startMatch = query.match(/(?:fecha\s+de\s+inicio\s+del\s+viaje|fecha\s+inicio|inicio del viaje):\s*([\d/.-]+)/i);
        const endMatch = query.match(/(?:fecha\s+de\s+fin\s+del\s+viaje|fecha\s+fin|fin del viaje):\s*([\d/.-]+)/i);
        if (startMatch && endMatch) {
          const sStr = normalizeDate(startMatch[1].trim(), null);
          const eStr = normalizeDate(endMatch[1].trim(), null);
          if (sStr && eStr) {
            const sD = new Date(sStr + 'T12:00:00');
            const eD = new Date(eStr + 'T12:00:00');
            if (!isNaN(sD.getTime()) && !isNaN(eD.getTime())) {
              expectedDays = Math.round(Math.abs(eD - sD) / (1000 * 60 * 60 * 24)) + 1;
            }
          }
        }

        let summary = `\n\n**Resumen del Itinerario Importado:**\n`;
        summary += `- **Fecha inicio detectada**: ${currentTrip.startDate}\n`;
        summary += `- **Fecha fin detectada**: ${currentTrip.endDate}\n`;
        summary += `- **Total de días generados**: ${totalDays}\n`;
        summary += `- **Total de noches de hotel**: ${totalNights}\n`;
        summary += `- **Total de vuelos**: ${totalFlights}\n`;
        summary += `- **Total de hoteles**: ${totalHotels}\n`;
        summary += `- **Total de actividades**: ${totalActivities}\n`;
        summary += `- **Total de traslados**: ${totalTransfers}\n`;

        if (expectedDays > 0 && totalDays !== expectedDays) {
          summary += `\n❌ **Error: el itinerario generado no cubre todas las fechas del viaje.**`;
        }

        resultObj.reply += summary;
      }
    }

    removeTypingIndicator();
    appendMessage('ai', resultObj.reply);
    chatHistory.push({ role: 'ai', text: resultObj.reply });
  };

  // Helper: Get specific date string (YYYY-MM-DD) for a day offset
  const getSpecificDateString = (startDateStr, dayNumber) => {
    const d = new Date(startDateStr + 'T12:00:00');
    d.setDate(d.getDate() + (dayNumber - 1));
    return d.toISOString().split('T')[0];
  };
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initChatbot);
} else {
  initChatbot();
}
