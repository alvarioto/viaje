const defaultTrips = [
  {
    id: "trip-japan-2026",
    title: "Aventura en Japón",
    destination: "Tokio y Kioto",
    startDate: "2026-10-10",
    endDate: "2026-10-17",
    flights: [
      {
        id: "flight-1",
        airline: "Iberia / JAL",
        flightNumber: "IB6801",
        departureAirport: "MAD (Madrid Barajas)",
        arrivalAirport: "HND (Tokio Haneda)",
        departureTime: "2026-10-10T12:00",
        arrivalTime: "2026-10-11T09:30",
        bookingRef: "JP83KD7",
        notes: "Terminal 4S en Barajas. Vuelo directo de 14 horas.",
        coords: { lat: 35.5494, lng: 139.7798 }
      },
      {
        id: "flight-2",
        airline: "JAL / Iberia",
        flightNumber: "IB6802",
        departureAirport: "HND (Tokio Haneda)",
        arrivalAirport: "MAD (Madrid Barajas)",
        departureTime: "2026-10-17T11:45",
        arrivalTime: "2026-10-17T18:20",
        bookingRef: "JP83KD7",
        notes: "Terminal 3 en Haneda. Llegar al aeropuerto 3 horas antes.",
        coords: { lat: 35.5494, lng: 139.7798 }
      }
    ],
    accommodations: [
      {
        id: "hotel-1",
        name: "Shinjuku Granbell Hotel",
        address: "2-14-5 Kabukicho, Shinjuku, Tokyo",
        checkIn: "2026-10-11",
        checkOut: "2026-10-14",
        bookingRef: "GRB-98122",
        notes: "Check-in a las 15:00. Muy cerca de Golden Gai y estación Shinjuku.",
        coords: { lat: 35.6976, lng: 139.7056 }
      },
      {
        id: "hotel-2",
        name: "Gion Ouan Machiya Hotel",
        address: "18-5 Gionmachi Minamigawa, Higashiyama, Kyoto",
        checkIn: "2026-10-14",
        checkOut: "2026-10-17",
        bookingRef: "MCHY-0291",
        notes: "Casa tradicional tipo Machiya restaurada. Desayuno tradicional incluido.",
        coords: { lat: 34.9961, lng: 135.7779 }
      }
    ],
    itinerary: [
      { id: "itinerary-1", day: 1, time: "10:30", title: "Llegada al Aeropuerto de Haneda", description: "Recoger la tarjeta Suica virtual, el pocket WiFi de alquiler y tomar el tren Tokyo Monorail hacia la ciudad.", location: "Haneda Airport Terminal 3", coords: { lat: 35.5494, lng: 139.7798 }, type: "transport" },
      { id: "itinerary-2", day: 1, time: "15:00", title: "Check-in en Shinjuku Hotel", description: "Llegada al Shinjuku Granbell Hotel, dejar el equipaje en recepción y hacer el check-in oficial.", location: "Shinjuku Granbell Hotel", coords: { lat: 35.6976, lng: 139.7056 }, type: "lodging" },
      { id: "itinerary-3", day: 1, time: "19:00", title: "Cena en Omoide Yokocho", description: "Paseo por los callejones estrechos e históricos de Shinjuku llenos de linternas rojas. Degustación de brochetas yakitori.", location: "Omoide Yokocho, Shinjuku", coords: { lat: 35.6931, lng: 139.6997 }, type: "food" },
      { id: "itinerary-4", day: 2, time: "09:30", title: "Templo Senso-ji", description: "El templo budista más antiguo de Tokio.", location: "Senso-ji, Asakusa", coords: { lat: 35.7148, lng: 139.7967 }, type: "sightseeing" },
      { id: "itinerary-5", day: 2, time: "14:00", title: "Tarde en Akihabara", description: "Explorar el barrio de la electrónica, el manga y anime.", location: "Akihabara Station", coords: { lat: 35.6983, lng: 139.7715 }, type: "sightseeing" },
      { id: "itinerary-6", day: 3, time: "10:00", title: "Santuario Meiji Jingu", description: "Caminar por el frondoso bosque urbano que rodea el gran torii de madera del santuario.", location: "Meiji Jingu Shrine", coords: { lat: 35.6764, lng: 139.6993 }, type: "sightseeing" },
      { id: "itinerary-7", day: 3, time: "16:00", title: "Cruce de Shibuya y Shibuya Sky", description: "Atravesar el famoso paso de peatones más concurrido del mundo.", location: "Shibuya Crossing", coords: { lat: 35.6580, lng: 139.7016 }, type: "sightseeing" },
      { id: "itinerary-8", day: 4, time: "08:30", title: "Tren Bala (Shinkansen) hacia Kioto", description: "Tomar el Shinkansen desde la estación de Tokio.", location: "Tokyo Station", coords: { lat: 35.6812, lng: 139.7671 }, type: "transport" },
      { id: "itinerary-9", day: 4, time: "14:30", title: "Santuario Fushimi Inari Taisha", description: "Subir parte de la montaña sagrada pasando bajo los miles de toriis rojos.", location: "Fushimi Inari Taisha, Kyoto", coords: { lat: 34.9671, lng: 135.7727 }, type: "sightseeing" }
    ],
    places: [
      { id: "place-1", name: "TeamLab Planets", address: "6-1-16 Toyosu, Koto City, Tokyo", category: "Actividad", visited: false, notes: "Museo interactivo de arte digital.", coords: { lat: 35.6491, lng: 139.7911 } },
      { id: "place-2", name: "Kinkaku-ji (Pabellón Dorado)", address: "1 Kinkakujicho, Kita Ward, Kyoto", category: "Monumento", visited: false, notes: "Estructura zen de 3 pisos cubiertos de pan de oro.", coords: { lat: 35.0394, lng: 135.7292 } },
      { id: "place-3", name: "Bosque de Bambú de Arashiyama", address: "Arashiyama, Ukyo Ward, Kyoto", category: "Naturaleza", visited: false, notes: "Sendero natural rodeado de bambú.", coords: { lat: 35.0156, lng: 135.6715 } },
      { id: "place-4", name: "Ichiran Ramen Shinjuku", address: "3-34-11 Shinjuku, Tokyo", category: "Comida", visited: true, notes: "Ramen tonkotsu personalizado en cabinas privadas.", coords: { lat: 35.6900, lng: 139.7029 } }
    ],
    documents: [
      { id: "doc-1", title: "Pasaporte Español", category: "Identificación", reference: "PAE987212", expiryDate: "2031-12-15", notes: "Llevar siempre encima.", url: "https://www.interior.gob.es" },
      { id: "doc-2", title: "Seguro de Viaje IATI", category: "Seguro", reference: "IATI-2026-098", expiryDate: "2026-10-18", notes: "Teléfono emergencias: +34 93 487 30 20.", url: "https://www.iatiseguros.com" },
      { id: "doc-3", title: "Japan Rail Pass Voucher", category: "Reserva", reference: "JR-WEST-9812", expiryDate: "2026-10-15", notes: "Canjear en oficina JR del aeropuerto de Haneda.", url: "https://www.japanrailpass.net" }
    ]
  },

  {
    id: "trip-japan-34-days",
    title: "Gran Aventura en Japón: 34 Días",
    destination: "Japón",
    startDate: "2026-11-01",
    endDate: "2026-12-04",
    flights: [
      {
        id: "j34-flight-1",
        airline: "Iberia / JAL",
        flightNumber: "IB6801",
        departureAirport: "MAD (Madrid Barajas)",
        arrivalAirport: "HND (Tokio Haneda)",
        departureTime: "2026-11-01T12:00",
        arrivalTime: "2026-11-02T09:30",
        bookingRef: "JP34KD7",
        notes: "Terminal 4S en Barajas. Escala en Helsinki o vuelo directo 14h. Llegar 3h antes.",
        coords: { lat: 35.5494, lng: 139.7798 }
      },
      {
        id: "j34-flight-2",
        airline: "JAL / Iberia",
        flightNumber: "IB6802",
        departureAirport: "FUK (Fukuoka Hakata)",
        arrivalAirport: "MAD (Madrid Barajas)",
        departureTime: "2026-12-04T13:00",
        arrivalTime: "2026-12-04T19:45",
        bookingRef: "JP34KD7",
        notes: "Vuelo de vuelta desde Fukuoka con escala. Llegar 3h antes.",
        coords: { lat: 33.5856, lng: 130.4511 }
      }
    ],
    accommodations: [
      {
        id: "j34-hotel-1",
        name: "Shinjuku Granbell Hotel",
        address: "2-14-5 Kabukicho, Shinjuku, Tokyo",
        checkIn: "2026-11-02",
        checkOut: "2026-11-07",
        bookingRef: "GRB-T0KY01",
        notes: "5 noches en Tokio. Check-in a las 15:00.",
        coords: { lat: 35.6976, lng: 139.7056 }
      },
      {
        id: "j34-hotel-2",
        name: "Nikko Kanaya Hotel",
        address: "1300 Kami-Hatsuishi, Nikko, Tochigi",
        checkIn: "2026-11-07",
        checkOut: "2026-11-08",
        bookingRef: "NKK-21093",
        notes: "Hotel histórico cerca del santuario Toshogu.",
        coords: { lat: 36.7488, lng: 139.6003 }
      },
      {
        id: "j34-hotel-3",
        name: "Enoshima Seaside Hotel",
        address: "2-1-13 Katasekaigan, Fujisawa, Kanagawa",
        checkIn: "2026-11-08",
        checkOut: "2026-11-09",
        bookingRef: "ENO-3312",
        notes: "1 noche cerca de Kamakura, vistas al mar.",
        coords: { lat: 35.3024, lng: 139.4800 }
      },
      {
        id: "j34-hotel-4",
        name: "Hakone Kowakien Tenyu Ryokan",
        address: "1297 Ninotaira, Hakone, Kanagawa",
        checkIn: "2026-11-09",
        checkOut: "2026-11-11",
        bookingRef: "HAK-KWT-881",
        notes: "Ryokan tradicional con onsen privado y vistas al Fuji. Cena y desayuno kaiseki incluidos.",
        coords: { lat: 35.2506, lng: 139.0244 }
      },
      {
        id: "j34-hotel-5",
        name: "Rickshaw Inn Takayama",
        address: "54 Suehirocho, Takayama, Gifu",
        checkIn: "2026-11-11",
        checkOut: "2026-11-13",
        bookingRef: "TKY-RCK-221",
        notes: "2 noches en casco histórico de Takayama. Desayuno incluido.",
        coords: { lat: 36.1407, lng: 137.2525 }
      },
      {
        id: "j34-hotel-6",
        name: "Yoshinoya Ryokan Kanazawa",
        address: "37-1 Higashiyama, Kanazawa, Ishikawa",
        checkIn: "2026-11-13",
        checkOut: "2026-11-15",
        bookingRef: "KNZ-YSN-991",
        notes: "2 noches junto al barrio Higashi Chaya de geishas.",
        coords: { lat: 36.5640, lng: 136.6729 }
      },
      {
        id: "j34-hotel-7",
        name: "Gion Hatanaka Ryokan",
        address: "505 Washio-cho, Gion, Kyoto",
        checkIn: "2026-11-15",
        checkOut: "2026-11-21",
        bookingRef: "KYT-HTK-442",
        notes: "6 noches en el corazón de Gion. Experiencias de geishas disponibles.",
        coords: { lat: 35.0034, lng: 135.7784 }
      },
      {
        id: "j34-hotel-8",
        name: "Cross Hotel Osaka",
        address: "2-5-15 Shinsaibashi-suji, Chuo-ku, Osaka",
        checkIn: "2026-11-21",
        checkOut: "2026-11-26",
        bookingRef: "OSK-CRS-773",
        notes: "5 noches en Osaka. Excelente acceso al metro, cerca de Dotonbori.",
        coords: { lat: 34.6717, lng: 135.5001 }
      },
      {
        id: "j34-hotel-9",
        name: "Koyasan Sekishoin Temple Lodge",
        address: "776-3 Koyasan, Koya, Wakayama",
        checkIn: "2026-11-26",
        checkOut: "2026-11-28",
        bookingRef: "KYS-SKS-101",
        notes: "Shukubo (alojamiento en templo budista). Despertarse con el rezo matutino de los monjes.",
        coords: { lat: 34.2143, lng: 135.5869 }
      },
      {
        id: "j34-hotel-10",
        name: "Hakata Excel Hotel Tokyu",
        address: "1-1-2 Nakasukawabata, Hakata-ku, Fukuoka",
        checkIn: "2026-11-28",
        checkOut: "2026-12-04",
        bookingRef: "FUK-EXC-555",
        notes: "6 noches en Fukuoka para explorar Kyushu. Cerca de la estación JR Hakata.",
        coords: { lat: 33.5898, lng: 130.4200 }
      }
    ],
    itinerary: [
      // ===== DÍA 1: Vuelo & Llegada a Tokio =====
      { id: "j34-a-1-1", day: 1, time: "12:00", title: "Vuelo Madrid → Tokio Haneda", description: "Embarcar en Barajas Terminal 4S. Vuelo IB6801. Snacks y películas durante las 14 horas de vuelo. No olvidar hidratarse bien.", location: "MAD (Madrid Barajas)", coords: { lat: 40.4719, lng: -3.5626 }, type: "transport" },
      // ===== DÍA 2: Llegada a Tokio =====
      { id: "j34-a-2-1", day: 2, time: "09:30", title: "Llegada al Aeropuerto de Haneda", description: "Pasar inmigración, recoger equipaje y canjear el JR Pass en la oficina JR. Activar la tarjeta Suica. Recoger el Pocket WiFi alquilado.", location: "HND (Tokio Haneda)", coords: { lat: 35.5494, lng: 139.7798 }, type: "transport" },
      { id: "j34-a-2-2", day: 2, time: "13:00", title: "Check-in en Shinjuku Granbell Hotel", description: "Dejar el equipaje y descansar un poco tras el largo vuelo.", location: "Shinjuku Granbell Hotel", coords: { lat: 35.6976, lng: 139.7056 }, type: "lodging" },
      { id: "j34-a-2-3", day: 2, time: "17:00", title: "Primer paseo por Shinjuku", description: "Orientarse en el barrio, visitar la zona de Kabukicho y el gran parque Shinjuku Gyoen (cierra a las 16:30 en invierno, ver desde fuera). Cena en Omoide Yokocho (callejones de yakitori).", location: "Shinjuku, Tokyo", coords: { lat: 35.6938, lng: 139.7036 }, type: "sightseeing" },
      // ===== DÍA 3: Tokio - Asakusa y Akihabara =====
      { id: "j34-a-3-1", day: 3, time: "09:00", title: "Templo Senso-ji (Asakusa)", description: "El templo budista más antiguo de Tokio. Cruzar la puerta Kaminarimon y pasear por la calle Nakamise. Llegar pronto para evitar aglomeraciones.", location: "Senso-ji, Asakusa", coords: { lat: 35.7148, lng: 139.7967 }, type: "sightseeing" },
      { id: "j34-a-3-2", day: 3, time: "12:00", title: "Crucero por el río Sumida", description: "Crucero turístico desde el muelle Asakusa hasta Hamarikyu Gardens. Vistas del skyline de Tokio desde el agua.", location: "Sumida River Cruise", coords: { lat: 35.6756, lng: 139.7658 }, type: "sightseeing" },
      { id: "j34-a-3-3", day: 3, time: "15:00", title: "Akihabara — Electrónica y Anime", description: "Paraíso de la tecnología, manga y cultura pop japonesa. Visitar Yodobashi Camera, Animate y tiendas de figuras coleccionables.", location: "Akihabara Electric Town", coords: { lat: 35.6983, lng: 139.7715 }, type: "sightseeing" },
      { id: "j34-a-3-4", day: 3, time: "20:00", title: "Cena en un Maid Café", description: "Experiencia icónica de la cultura pop de Akihabara. Maid Café At-Home o Maidreamin.", location: "At Home Cafe Akihabara", coords: { lat: 35.6996, lng: 139.7712 }, type: "food" },
      // ===== DÍA 4: Tokio - Harajuku, Omotesando y Shibuya =====
      { id: "j34-a-4-1", day: 4, time: "10:00", title: "Santuario Meiji Jingu", description: "El gran santuario sintoísta rodeado de bosque en el corazón de la ciudad. Calma y recogimiento.", location: "Meiji Jingu Shrine", coords: { lat: 35.6764, lng: 139.6993 }, type: "sightseeing" },
      { id: "j34-a-4-2", day: 4, time: "12:00", title: "Calle Takeshita (Harajuku)", description: "Pasear por la famosa calle extravagante llena de moda kawaii, crepas de colores y tiendas de ropa alternativa.", location: "Takeshita Street, Harajuku", coords: { lat: 35.6701, lng: 139.7028 }, type: "sightseeing" },
      { id: "j34-a-4-3", day: 4, time: "14:00", title: "Omotesando — Moda de Lujo", description: "Paseo por el 'Champs-Élysées de Tokio'. Ver arquitectura de Zaha Hadid y tiendas de diseñadores internacionales.", location: "Omotesando Hills, Tokyo", coords: { lat: 35.6655, lng: 139.7067 }, type: "sightseeing" },
      { id: "j34-a-4-4", day: 4, time: "17:00", title: "Cruce de Shibuya + Shibuya Sky", description: "Cruzar el paso de peatones más famoso del mundo al atardecer. Subida al mirador Shibuya Sky (reserva previa obligatoria). Vistas 360° de Tokio.", location: "Shibuya Crossing", coords: { lat: 35.6580, lng: 139.7016 }, type: "sightseeing" },
      // ===== DÍA 5: Tokio - Roppongi y Ginza =====
      { id: "j34-a-5-1", day: 5, time: "10:00", title: "Museo de Arte Mori (Roppongi Hills)", description: "Arte contemporáneo en el piso 53 de Roppongi Hills con panorámica de Tokio. Combinado con el mirador Tokyo City View.", location: "Mori Art Museum, Roppongi Hills", coords: { lat: 35.6604, lng: 139.7292 }, type: "sightseeing" },
      { id: "j34-a-5-2", day: 5, time: "14:00", title: "Tsukiji Outer Market", description: "Pasear por el mercado exterior de Tsukiji, degustar sushi fresco, onigiri y takoyaki de los puestos callejeros.", location: "Tsukiji Outer Market", coords: { lat: 35.6654, lng: 139.7706 }, type: "food" },
      { id: "j34-a-5-3", day: 5, time: "16:00", title: "Ginza — Shopping y Arquitectura", description: "El barrio más exclusivo de Tokio. Ruta por las galerías de arte gratuitas (Ginza Six), Apple Store y los grandes almacenes Mitsukoshi.", location: "Ginza, Tokyo", coords: { lat: 35.6717, lng: 139.7654 }, type: "sightseeing" },
      // ===== DÍA 6: Tokio - Odaiba y TeamLab =====
      { id: "j34-a-6-1", day: 6, time: "10:00", title: "Odaiba — Isla Artificial", description: "Cruzar el Puente del Arco Iris o llegar en el tren Yurikamome. Ver el Robot Restaurant (ya cerrado, pero la zona sigue siendo impresionante) y la réplica de la Estatua de la Libertad.", location: "Odaiba, Tokyo", coords: { lat: 35.6268, lng: 139.7738 }, type: "sightseeing" },
      { id: "j34-a-6-2", day: 6, time: "14:00", title: "TeamLab Planets (Arte Digital Inmersivo)", description: "Uno de los museos más únicos del mundo. Recorrer salas de arte digital interactivo descalzo. Reserva previa obligatoria.", location: "TeamLab Planets, Toyosu", coords: { lat: 35.6491, lng: 139.7911 }, type: "sightseeing" },
      // ===== DÍA 7: Excursión a Nikko =====
      { id: "j34-a-7-1", day: 7, time: "08:00", title: "Tren a Nikko (Shinkansen + Tren Local)", description: "Salida temprana de Shinjuku hacia Nikko. Cambio de tren en Utsunomiya.", location: "Shinjuku Station", coords: { lat: 35.6896, lng: 139.7006 }, type: "transport" },
      { id: "j34-a-7-2", day: 7, time: "11:00", title: "Santuario Toshogu de Nikko", description: "El grandioso mausoleo del shogun Tokugawa Ieyasu. Famoso por la talla 'No escuches, no veas, no hables' (los tres monos sabios). Declarado Patrimonio de la Humanidad.", location: "Toshogu Shrine, Nikko", coords: { lat: 36.7584, lng: 139.5990 }, type: "sightseeing" },
      { id: "j34-a-7-3", day: 7, time: "14:00", title: "Cascadas de Kegon y Lago Chuzenji", description: "Tomar el funicular hasta el mirador de las cascadas más famosas de Japón (97 metros de caída). El lago es espectacular en otoño con los colores de los momiji.", location: "Kegon Falls, Nikko", coords: { lat: 36.7414, lng: 139.4980 }, type: "sightseeing" },
      { id: "j34-a-7-4", day: 7, time: "17:30", title: "Check-in en Nikko Kanaya Hotel", description: "Hotel histórico de 1873, el más antiguo de Japón que sigue en activo. Cena con ambiente clásico.", location: "Nikko Kanaya Hotel", coords: { lat: 36.7488, lng: 139.6003 }, type: "lodging" },
      // ===== DÍA 8: Kamakura =====
      { id: "j34-a-8-1", day: 8, time: "09:00", title: "Tren de Nikko a Kamakura", description: "Vía Tokyo. Trayecto de aproximadamente 3 horas con cambios en Tokyo.", location: "Nikko Station", coords: { lat: 36.7488, lng: 139.6010 }, type: "transport" },
      { id: "j34-a-8-2", day: 8, time: "13:00", title: "Gran Buda de Kamakura (Kotoku-in)", description: "El Gran Buda de bronce de 13 metros, construido en 1252. Se puede entrar dentro de la estatua (pequeña tarifa extra).", location: "Kotoku-in, Kamakura", coords: { lat: 35.3167, lng: 139.5352 }, type: "sightseeing" },
      { id: "j34-a-8-3", day: 8, time: "15:00", title: "Santuario Tsurugaoka Hachimangu", description: "El santuario sintoísta más importante de Kamakura. Subir la gran escalinata para las vistas de la ciudad.", location: "Tsurugaoka Hachimangu, Kamakura", coords: { lat: 35.3265, lng: 139.5556 }, type: "sightseeing" },
      { id: "j34-a-8-4", day: 8, time: "17:00", title: "Check-in en Enoshima Seaside Hotel", description: "Hotel a pie de playa para una noche. Relajarse y ver el atardecer sobre el mar.", location: "Enoshima Seaside Hotel", coords: { lat: 35.3024, lng: 139.4800 }, type: "lodging" },
      // ===== DÍA 9: Hakone y Onsen =====
      { id: "j34-a-9-1", day: 9, time: "09:00", title: "Ruta del Hakone Open-Air Museum", description: "Viaje en el tren de montaña Hakone Tozan Railway hasta el museo al aire libre con esculturas de Picasso, Moore y Rodin entre los cedros.", location: "Hakone Open Air Museum", coords: { lat: 35.2371, lng: 139.0488 }, type: "sightseeing" },
      { id: "j34-a-9-2", day: 9, time: "13:00", title: "Monte Fuji desde el Lago Ashi", description: "Crucero en el lago volcánico Ashi con vistas al Monte Fuji (si el clima lo permite). Después, ruta en el teleférico Hakone Ropeway.", location: "Lake Ashi, Hakone", coords: { lat: 35.1958, lng: 138.9937 }, type: "sightseeing" },
      { id: "j34-a-9-3", day: 9, time: "17:00", title: "Check-in en Ryokan + Onsen Privado", description: "Check-in en el Ryokan Tenyu. Bañarse en el onsen privado de agua termal con vistas al jardín japonés. Cena tradicional kaiseki servida en la habitación.", location: "Hakone Kowakien Tenyu Ryokan", coords: { lat: 35.2506, lng: 139.0244 }, type: "lodging" },
      // ===== DÍA 10: Hakone - Día libre de descanso =====
      { id: "j34-a-10-1", day: 10, time: "07:30", title: "Desayuno Kaiseki y Rezo Matutino", description: "Desayuno kaiseki completo en el ryokan. Aprender técnicas de preparación del té matcha con el personal del hotel.", location: "Hakone Kowakien Tenyu Ryokan", coords: { lat: 35.2506, lng: 139.0244 }, type: "lodging" },
      { id: "j34-a-10-2", day: 10, time: "11:00", title: "Onsen al Aire Libre (Rotenburo)", description: "Baño en las piscinas termales de agua volcánica al aire libre. Contemplar los colores del otoño entre el vapor.", location: "Hakone Kowakien Onsen", coords: { lat: 35.2506, lng: 139.0244 }, type: "other" },
      // ===== DÍA 11: Takayama =====
      { id: "j34-a-11-1", day: 11, time: "09:00", title: "Viaje en Autobús Expreso a Takayama", description: "Ruta escénica de montaña por los Alpes Japoneses. El autobús Nohi tarda unas 2.5h desde Shin-Matsumoto o Hirayu Onsen.", location: "Hakone / Matsumoto → Takayama", coords: { lat: 36.1407, lng: 137.2525 }, type: "transport" },
      { id: "j34-a-11-2", day: 11, time: "13:00", title: "Sanmachi Suji — Barrio Histórico", description: "Las tres calles históricas de Takayama con breweries de sake tradicionales, tiendas de artesanía y casas de madera del periodo Edo.", location: "Sanmachi Suji, Takayama", coords: { lat: 36.1427, lng: 137.2527 }, type: "sightseeing" },
      { id: "j34-a-11-3", day: 11, time: "15:30", title: "Mercado Jinya-mae Mornings (Jinya)", description: "El histórico edificio del gobierno de Hida Takayama (Takayama Jinya). Bien conservado, con salas de tortura y de audiencias.", location: "Takayama Jinya", coords: { lat: 36.1391, lng: 137.2524 }, type: "sightseeing" },
      { id: "j34-a-11-4", day: 11, time: "18:00", title: "Check-in Rickshaw Inn + Cena Hida Beef", description: "Check-in en el acogedor Rickshaw Inn. Cena con la famosa ternera Hida (equivalente a Wagyu) en un restaurante local.", location: "Rickshaw Inn Takayama", coords: { lat: 36.1407, lng: 137.2525 }, type: "lodging" },
      // ===== DÍA 12: Shirakawa-go =====
      { id: "j34-a-12-1", day: 12, time: "10:00", title: "Excursión a Shirakawa-go", description: "Bus de 50 minutos a la aldea de casas con tejados de paja gassho-zukuri. Patrimonio de la Humanidad de la UNESCO. Impresionante en otoño con las hojas rojas.", location: "Shirakawa-go Village", coords: { lat: 36.2560, lng: 136.9061 }, type: "sightseeing" },
      { id: "j34-a-12-2", day: 12, time: "13:00", title: "Almuerzo en Shirakawa-go", description: "Probar el tofu de sésamo y el sake caliente local en uno de los restaurantes de la aldea.", location: "Shirakawa-go Village", coords: { lat: 36.2560, lng: 136.9061 }, type: "food" },
      { id: "j34-a-12-3", day: 12, time: "16:00", title: "Vuelta a Takayama + Mercado Nocturno", description: "Regreso en bus. Visitar el mercado de artesanías local por la tarde.", location: "Takayama", coords: { lat: 36.1407, lng: 137.2525 }, type: "sightseeing" },
      // ===== DÍA 13: Kanazawa =====
      { id: "j34-a-13-1", day: 13, time: "09:00", title: "Tren Thunderbird a Kanazawa", description: "Tren limitado de JR desde Takayama a Kanazawa (con cambio en Toyama). Aproximadamente 2 horas.", location: "Takayama Station", coords: { lat: 36.1398, lng: 137.2540 }, type: "transport" },
      { id: "j34-a-13-2", day: 13, time: "12:00", title: "Jardín Kenroku-en", description: "Uno de los tres jardines más bellos de Japón. En otoño (noviembre) los colores son espectaculares. La entrada es de 320¥.", location: "Kenroku-en Garden, Kanazawa", coords: { lat: 36.5609, lng: 136.6615 }, type: "sightseeing" },
      { id: "j34-a-13-3", day: 13, time: "14:30", title: "Barrio de Geishas Higashi Chaya", description: "El mejor barrio de casas de té (ochaya) preservado de Japón. Museos de geishas, tiendas de hoja de oro y cafés con tatami.", location: "Higashi Chaya District, Kanazawa", coords: { lat: 36.5640, lng: 136.6729 }, type: "sightseeing" },
      { id: "j34-a-13-4", day: 13, time: "18:00", title: "Check-in Yoshinoya Ryokan + Cena Kaiseki", description: "Ryokan en el barrio de Higashi Chaya. Cena kaiseki con mariscos del Mar de Japón.", location: "Yoshinoya Ryokan Kanazawa", coords: { lat: 36.5640, lng: 136.6729 }, type: "lodging" },
      // ===== DÍA 14: Kanazawa - Museo de Arte =====
      { id: "j34-a-14-1", day: 14, time: "10:00", title: "Museo de Arte del Siglo XXI (Kanazawa)", description: "El museo de arte contemporáneo más innovador de Japón con la famosa piscina de cristal (Swimming Pool de Leandro Erlich). Exposiciones temporales únicas.", location: "21st Century Museum, Kanazawa", coords: { lat: 36.5608, lng: 136.6560 }, type: "sightseeing" },
      { id: "j34-a-14-2", day: 14, time: "13:00", title: "Mercado Omicho (Pescado y Marisco)", description: "El mercado cubierto más grande de Kanazawa con puestos de langosta de nieve (zuwaigani) y fruta local. Almuerzo de sushi Kaisen-don.", location: "Omicho Market, Kanazawa", coords: { lat: 36.5752, lng: 136.6564 }, type: "food" },
      // ===== DÍA 15: Llegada a Kioto =====
      { id: "j34-a-15-1", day: 15, time: "09:30", title: "Shinkansen Kanazawa → Kioto", description: "El nuevo Hokuriku Shinkansen conecta Kanazawa con Kioto. Trayecto de 1h15min.", location: "Kanazawa Station", coords: { lat: 36.5766, lng: 136.6480 }, type: "transport" },
      { id: "j34-a-15-2", day: 15, time: "12:00", title: "Llegada y Check-in en Gion Hatanaka Ryokan", description: "Ryokan en el corazón de Gion. Prepararse para explorar el barrio más emblemático de Japón.", location: "Gion Hatanaka Ryokan, Kyoto", coords: { lat: 35.0034, lng: 135.7784 }, type: "lodging" },
      { id: "j34-a-15-3", day: 15, time: "17:00", title: "Paseo por Gion al Atardecer", description: "La mejor hora para caminar por las calles de piedra de Gion y quizás ver a una maiko (aprendiz de geisha) yendo a trabajar.", location: "Gion District, Kyoto", coords: { lat: 35.0038, lng: 135.7753 }, type: "sightseeing" },
      // ===== DÍA 16: Kioto - Templos del Sur =====
      { id: "j34-a-16-1", day: 16, time: "08:00", title: "Fushimi Inari Taisha (Antes de las Multitudes)", description: "Ir muy temprano para subir los caminos con los miles de toriis naranjas en paz. Los puestos de comida abren desde las 8.", location: "Fushimi Inari Taisha, Kyoto", coords: { lat: 34.9671, lng: 135.7727 }, type: "sightseeing" },
      { id: "j34-a-16-2", day: 16, time: "12:00", title: "Nishiki Market (Mercado Cubierto)", description: "El 'Nishiki Ichiba' o mercado cubierto del centro de Kioto. Probar tsukemono, tofu y takoyaki típico.", location: "Nishiki Market, Kyoto", coords: { lat: 35.0046, lng: 135.7641 }, type: "food" },
      { id: "j34-a-16-3", day: 16, time: "15:00", title: "Kiyomizudera Temple", description: "Templo del siglo VIII encaramado a la montaña. La plataforma de madera ofrece vistas panorámicas de Kioto. Especialmente bello en otoño.", location: "Kiyomizudera, Kyoto", coords: { lat: 34.9948, lng: 135.7850 }, type: "sightseeing" },
      // ===== DÍA 17: Kioto - Arashiyama =====
      { id: "j34-a-17-1", day: 17, time: "09:00", title: "Bosque de Bambú de Arashiyama", description: "Caminar entre los inmensos cañaverales de bambú de Sagano. Ir muy temprano (antes de las 9) para la experiencia más mágica.", location: "Arashiyama Bamboo Grove, Kyoto", coords: { lat: 35.0156, lng: 135.6715 }, type: "sightseeing" },
      { id: "j34-a-17-2", day: 17, time: "11:00", title: "Templo Tenryuji y Jardín Zen", description: "El templo más importante de Arashiyama con un jardín zen del siglo XIV. Patrimonio de la Humanidad. Los koi se pueden alimentar en el estanque.", location: "Tenryuji Temple, Arashiyama", coords: { lat: 35.0170, lng: 135.6747 }, type: "sightseeing" },
      { id: "j34-a-17-3", day: 17, time: "14:00", title: "Paseo en Barca por el Río Hozugawa", description: "Descenso en barca tradicional por el río Hozugawa con guías que navegan con pértigas. Paisaje otoñal espectacular.", location: "Hozugawa River, Arashiyama", coords: { lat: 35.0106, lng: 135.6418 }, type: "sightseeing" },
      // ===== DÍA 18: Kioto - Templos Dorado y Plateado =====
      { id: "j34-a-18-1", day: 18, time: "09:30", title: "Kinkaku-ji (Pabellón Dorado)", description: "El templo zen cubierto de pan de oro puro que se refleja en el estanque. Imprescindible. Ir antes de las 10 para evitar las aglomeraciones.", location: "Kinkakuji Temple, Kyoto", coords: { lat: 35.0394, lng: 135.7292 }, type: "sightseeing" },
      { id: "j34-a-18-2", day: 18, time: "11:30", title: "Ryoan-ji — Jardín de Piedras Zen", description: "El más famoso de los jardines de piedra seco de Japón. 15 rocas dispuestas de forma que nunca puedes ver más de 14 al mismo tiempo.", location: "Ryoanji Temple, Kyoto", coords: { lat: 35.0341, lng: 135.7181 }, type: "sightseeing" },
      { id: "j34-a-18-3", day: 18, time: "14:00", title: "Ninnaji Temple", description: "Templo con pagoda de 5 pisos y jardines. Muy tranquilo comparado con Kinkakuji.", location: "Ninnaji Temple, Kyoto", coords: { lat: 35.0368, lng: 135.7132 }, type: "sightseeing" },
      { id: "j34-a-18-4", day: 18, time: "16:00", title: "Ginkaku-ji (Pabellón Plateado) y Camino del Filósofo", description: "Caminar por el Camino del Filósofo, un sendero junto al canal bordeado de cerezos (nakamura-roji). Terminar en el Pabellón Plateado.", location: "Ginkakuji Temple, Kyoto", coords: { lat: 35.0267, lng: 135.7982 }, type: "sightseeing" },
      // ===== DÍA 19: Nara =====
      { id: "j34-a-19-1", day: 19, time: "09:00", title: "Excursión a Nara (JR desde Kioto)", description: "Tren local JR Nara Line desde Kioto. 50 minutos. Activar JR Pass.", location: "Kyoto Station", coords: { lat: 34.9854, lng: 135.7588 }, type: "transport" },
      { id: "j34-a-19-2", day: 19, time: "10:00", title: "Ciervos Libres del Parque de Nara", description: "Dar de comer galletas de arroz (shika senbei) a los 1.200 ciervos que vagan libres por el parque. Fauna sorprendentemente dócil.", location: "Nara Deer Park", coords: { lat: 34.6827, lng: 135.8391 }, type: "sightseeing" },
      { id: "j34-a-19-3", day: 19, time: "11:30", title: "Todai-ji — El Gran Buda de Nara", description: "El edificio de madera más grande del mundo alberga el Gran Buda de bronce más grande de Japón (Daibutsu, 15 metros). Pasar por el agujero del pilar para suerte.", location: "Todaiji Temple, Nara", coords: { lat: 34.6888, lng: 135.8398 }, type: "sightseeing" },
      { id: "j34-a-19-4", day: 19, time: "14:00", title: "Kasuga Taisha — Santuario de los Mil Faroles", description: "El santuario sintoísta más sagrado de Nara, con miles de linternas de bronce y piedra iluminadas en los festivales. Ruta por el bosque primario.", location: "Kasuga Taisha, Nara", coords: { lat: 34.6810, lng: 135.8448 }, type: "sightseeing" },
      // ===== DÍA 20: Kioto - Día libre para compras =====
      { id: "j34-a-20-1", day: 20, time: "10:00", title: "Teramachi Street — Compras y Antigüedades", description: "La calle comercial cubierta más larga de Kioto. Tiendas de antigüedades japonesas, arte, abanicos y kimono de segunda mano.", location: "Teramachi Street, Kyoto", coords: { lat: 35.0073, lng: 135.7679 }, type: "sightseeing" },
      { id: "j34-a-20-2", day: 20, time: "13:00", title: "Almuerzo de Ramen Kioto (Shio Ramen)", description: "El ramen de caldo transparente de pollo es especialidad de Kioto. Probar en Fuuka o Honke Daiichiasahi.", location: "Central Kyoto", coords: { lat: 35.0116, lng: 135.7681 }, type: "food" },
      { id: "j34-a-20-3", day: 20, time: "15:00", title: "Ceremonia del Té Privada", description: "Participar en una ceremonia del té en una casa de madera tradicional. Aprender el significado del wabi-sabi y la filosofía Zen detrás del matcha.", location: "Gion, Kyoto", coords: { lat: 35.0038, lng: 135.7753 }, type: "other" },
      // ===== DÍA 21: Osaka =====
      { id: "j34-a-21-1", day: 21, time: "09:00", title: "Shinkansen Kioto → Osaka (14 min)", description: "La conexión más corta por shinkansen del mundo. Solo 14 minutos entre Kioto y Osaka.", location: "Kyoto Station", coords: { lat: 34.9854, lng: 135.7588 }, type: "transport" },
      { id: "j34-a-21-2", day: 21, time: "10:30", title: "Castillo de Osaka", description: "El castillo más visitado de Japón con sus jardines y el museo interior que cuenta la historia del shogun Toyotomi Hideyoshi.", location: "Osaka Castle", coords: { lat: 34.6873, lng: 135.5262 }, type: "sightseeing" },
      { id: "j34-a-21-3", day: 21, time: "14:00", title: "Check-in Cross Hotel Osaka", description: "Hotel bien situado cerca de Shinsaibashi para explorar Osaka.", location: "Cross Hotel Osaka", coords: { lat: 34.6717, lng: 135.5001 }, type: "lodging" },
      { id: "j34-a-21-4", day: 21, time: "18:00", title: "Dotonbori — La Noche de Osaka", description: "El corazón de la vida nocturna de Osaka. El letrero del hombre del cangrejo gigante de Kani Doraku, el puente Dotonbori lleno de neones. Probar takoyaki en Aizuya y okonomiyaki en Okonomiyaki Mizuno.", location: "Dotonbori, Osaka", coords: { lat: 34.6687, lng: 135.5035 }, type: "food" },
      // ===== DÍA 22: Osaka - Universal Studios Japan =====
      { id: "j34-a-22-1", day: 22, time: "09:00", title: "Universal Studios Japan (USJ)", description: "El parque temático más popular de Japón. Wizarding World of Harry Potter, Super Nintendo World y Minion Park. Reservar tickets y colas Express con antelación.", location: "Universal Studios Japan, Osaka", coords: { lat: 34.6653, lng: 135.4323 }, type: "sightseeing" },
      // ===== DÍA 23: Himeji =====
      { id: "j34-a-23-1", day: 23, time: "09:30", title: "Shinkansen Osaka → Himeji (30 min)", description: "Tren Shinkansen Sakura o Kodama desde Osaka. El castillo se ve desde la estación.", location: "Osaka Station", coords: { lat: 34.7024, lng: 135.4959 }, type: "transport" },
      { id: "j34-a-23-2", day: 23, time: "10:30", title: "Castillo de Himeji (Garza Blanca)", description: "El castillo más hermoso y mejor conservado de Japón. El único castillo original de 5 plantas que queda en pie. Patrimonio UNESCO. Espectacular en otoño.", location: "Himeji Castle", coords: { lat: 34.8394, lng: 134.6939 }, type: "sightseeing" },
      { id: "j34-a-23-3", day: 23, time: "14:00", title: "Jardín Koko-en de Himeji", description: "9 jardines japoneses adosados al castillo, cada uno con un estilo diferente: jardín de ciruelas, jardín de pinos, jardín con cascadas...", location: "Koko-en Garden, Himeji", coords: { lat: 34.8394, lng: 134.6895 }, type: "sightseeing" },
      { id: "j34-a-23-4", day: 23, time: "17:00", title: "Vuelta a Osaka + Noche en Amerikamura", description: "Regreso a Osaka. Noche en el barrio americano (Amerikamura), lleno de moda alternativa y cultura underground. Probar el yakiniku (carne a la brasa).", location: "Amerikamura, Osaka", coords: { lat: 34.6724, lng: 135.4973 }, type: "sightseeing" },
      // ===== DÍA 24: Kobe =====
      { id: "j34-a-24-1", day: 24, time: "10:00", title: "Tren a Kobe (Línea Hankyu, 30 min)", description: "Viaje desde Osaka Umeda a Kobe Sannomiya.", location: "Osaka Umeda Station", coords: { lat: 34.7024, lng: 135.4959 }, type: "transport" },
      { id: "j34-a-24-2", day: 24, time: "11:00", title: "Carne de Kobe (Wagyu Legítimo)", description: "Almuerzo con la famosa carne de Kobe Wagyu en un restaurante con certificación. Una experiencia gastronómica única en el mundo.", location: "Kobe Beef Kaiseki 511, Kobe", coords: { lat: 34.6901, lng: 135.1956 }, type: "food" },
      { id: "j34-a-24-3", day: 24, time: "14:00", title: "Kitano-cho — Barrio de las Embajadas Históricas", description: "Barrio con casas de estilo occidental y japonés (ijinkan) de la época Meiji cuando Kobe era el mayor puerto internacional de Japón.", location: "Kitano-cho, Kobe", coords: { lat: 34.7001, lng: 135.1893 }, type: "sightseeing" },
      // ===== DÍA 25: Osaka - Acuario Kaiyukan =====
      { id: "j34-a-25-1", day: 25, time: "10:00", title: "Acuario Kaiyukan", description: "Uno de los acuarios más grandes del mundo. El tanque central de 8 metros de profundidad alberga tiburones ballena. Espectacular para todas las edades.", location: "Osaka Aquarium Kaiyukan", coords: { lat: 34.6548, lng: 135.4286 }, type: "sightseeing" },
      { id: "j34-a-25-2", day: 25, time: "13:00", title: "Templo Shitennoji (El más Antiguo de Japón)", description: "El primer templo budista de Japón, fundado en el año 593 por el Príncipe Shotoku. Muy tranquilo comparado con los de Kioto.", location: "Shitennoji Temple, Osaka", coords: { lat: 34.6539, lng: 135.5159 }, type: "sightseeing" },
      { id: "j34-a-25-3", day: 25, time: "16:00", title: "Abeno Harukas 300 (Mirador)", description: "El rascacielos más alto de Japón. El mirador en la planta 58 a 300 metros da una vista de 360° de Osaka y Osaka Bay.", location: "Abeno Harukas, Osaka", coords: { lat: 34.6464, lng: 135.5138 }, type: "sightseeing" },
      // ===== DÍA 26: Koyasan — Templo Budista =====
      { id: "j34-a-26-1", day: 26, time: "09:00", title: "Viaje a Koyasan (Tren + Funicular)", description: "Desde Osaka Namba en tren Nankai, luego el famoso funicular de montaña hasta la ciudad sagrada budista de Koyasan.", location: "Osaka Namba → Koyasan", coords: { lat: 34.2143, lng: 135.5869 }, type: "transport" },
      { id: "j34-a-26-2", day: 26, time: "12:00", title: "Cementerio Okunoin (El Más Grande de Japón)", description: "Caminar 2km por el cementerio bosque más místico de Japón, con 200.000 tumbas y monumentos cubiertos de musgo entre cedros de 1000 años. El mausoleo de Kobo Daishi al fondo.", location: "Okunoin Cemetery, Koyasan", coords: { lat: 34.2162, lng: 135.5953 }, type: "sightseeing" },
      { id: "j34-a-26-3", day: 26, time: "15:00", title: "Kongobuji — El Templo Principal de Koyasan", description: "El templo sede de la secta budista Shingon fundada por Kobo Daishi. Jardín de arena Banryutei y puertas decoradas con pintura en oro.", location: "Kongobuji Temple, Koyasan", coords: { lat: 34.2139, lng: 135.5860 }, type: "sightseeing" },
      { id: "j34-a-26-4", day: 26, time: "18:00", title: "Shukubo — Alojamiento en Templo Budista", description: "Dormir en el templo Sekishoin. Cena vegetariana Shojin Ryori (cocina budista). Al amanecer asistir al rezo matutino de los monjes.", location: "Koyasan Sekishoin Temple Lodge", coords: { lat: 34.2143, lng: 135.5869 }, type: "lodging" },
      // ===== DÍA 27: Hiroshima =====
      { id: "j34-a-27-1", day: 27, time: "07:30", title: "Rezo Matutino con los Monjes de Koyasan", description: "Levantarse antes del amanecer y asistir a la ceremonia budista goma (fuego ritual) con los monjes. Desayuno vegetariano incluido.", location: "Koyasan Sekishoin Temple Lodge", coords: { lat: 34.2143, lng: 135.5869 }, type: "other" },
      { id: "j34-a-27-2", day: 27, time: "10:00", title: "Shinkansen Osaka → Hiroshima", description: "Tren desde Shin-Osaka. El Nozomi tarda solo 60 minutos. Ruta cubierta por el JR Pass (solo Hikari o Sakura, no Nozomi).", location: "Shin-Osaka Station", coords: { lat: 34.7334, lng: 135.5001 }, type: "transport" },
      { id: "j34-a-27-3", day: 27, time: "13:00", title: "Parque Memorial de la Paz y Museo", description: "El Genbaku Dome (Cúpula de la Bomba A), único edificio superviviente del bombardeo. El museo transmite un mensaje de paz universal. Visita muy emotiva y necesaria.", location: "Hiroshima Peace Memorial Park", coords: { lat: 34.3955, lng: 132.4536 }, type: "sightseeing" },
      { id: "j34-a-27-4", day: 27, time: "17:00", title: "Okonomiyaki de Hiroshima (Cena)", description: "El okonomiyaki de Hiroshima es diferente al de Osaka. Tiene capas de fideos soba bajo la masa. Comer en Okonomimura, el edificio de 4 pisos dedicado exclusivamente a este plato.", location: "Okonomimura, Hiroshima", coords: { lat: 34.3917, lng: 132.4548 }, type: "food" },
      // ===== DÍA 28: Miyajima (Isla del Torii Flotante) =====
      { id: "j34-a-28-1", day: 28, time: "09:00", title: "Ferry a la Isla de Miyajima", description: "Tren JR a Miyajimaguchi y ferry de 10 minutos. El ferry está cubierto por el JR Pass. Llegar con la marea alta para ver el torii flotando.", location: "Miyajima Ferry Terminal", coords: { lat: 34.2976, lng: 132.3198 }, type: "transport" },
      { id: "j34-a-28-2", day: 28, time: "10:00", title: "Torii Flotante de Itsukushima", description: "El torii de madera roja de 16 metros dentro del mar. Uno de los paisajes más icónicos de Japón. Al bajar la marea se puede caminar hasta él.", location: "Itsukushima Shrine, Miyajima", coords: { lat: 34.2960, lng: 132.3196 }, type: "sightseeing" },
      { id: "j34-a-28-3", day: 28, time: "13:00", title: "Monte Misen por Teleférico", description: "Subir al monte Misen (535m) en teleférico y caminar hasta la cima para ver todo el Mar Interior de Seto. En la cima hay un fuego que lleva ardiendo 1.200 años.", location: "Mount Misen, Miyajima", coords: { lat: 34.2882, lng: 132.3261 }, type: "sightseeing" },
      { id: "j34-a-28-4", day: 28, time: "16:30", title: "Vuelta a Hiroshima", description: "Regreso en ferry y tren a Hiroshima. Check-in en hotel de Hiroshima.", location: "Hiroshima", coords: { lat: 34.3853, lng: 132.4553 }, type: "transport" },
      // ===== DÍA 29: Viaje a Fukuoka =====
      { id: "j34-a-29-1", day: 29, time: "09:00", title: "Shinkansen Hiroshima → Fukuoka (1h)", description: "Shinkansen Nozomi (60 min) o Sakura (75 min, cubierto por JR Pass) hasta Hakata/Fukuoka.", location: "Hiroshima Station", coords: { lat: 34.3970, lng: 132.4750 }, type: "transport" },
      { id: "j34-a-29-2", day: 29, time: "11:00", title: "Check-in Hakata Excel Hotel Tokyu", description: "Hotel cerca de la estación JR Hakata. Base para explorar Fukuoka y la región de Kyushu.", location: "Hakata Excel Hotel Tokyu", coords: { lat: 33.5898, lng: 130.4200 }, type: "lodging" },
      { id: "j34-a-29-3", day: 29, time: "14:00", title: "Templo Kushida-jinja", description: "El templo sintoísta más antiguo de Fukuoka y su símbolo. Sede del famoso festival Hakata Gion Yamakasa. El mikoshi (carro festival) se expone durante todo el año.", location: "Kushida Shrine, Fukuoka", coords: { lat: 33.5984, lng: 130.4112 }, type: "sightseeing" },
      { id: "j34-a-29-4", day: 29, time: "19:00", title: "Ramen de Tonkotsu en una Yatai", description: "Los puestos callejeros 'yatai' de Fukuoka son famosos en todo Japón. El ramen tonkotsu de Fukuoka es el original. Sentarse en el puesto de Nakasu o Tenjin.", location: "Nakasu, Fukuoka", coords: { lat: 33.5919, lng: 130.4018 }, type: "food" },
      // ===== DÍA 30: Beppu (Onsen con Géiseres) =====
      { id: "j34-a-30-1", day: 30, time: "08:30", title: "Tren a Beppu (Aguas Termales del Infierno)", description: "Tren Ltd. Express Sonic desde Hakata hasta Beppu. 2 horas. Ciudad famosa por sus 'jigoku' (infiernos), estanques de agua termal hirviendo de distintos colores.", location: "Hakata Station", coords: { lat: 33.5902, lng: 130.4207 }, type: "transport" },
      { id: "j34-a-30-2", day: 30, time: "11:00", title: "Los 8 Infiernos de Beppu (Jigoku Meguri)", description: "Ruta por los 8 infiernos: el rojo de barro (Chinoike Jigoku), el azul cobalto (Umi Jigoku), el gris hirviendo (Tatsumaki Jigoku) y los más turísticos con caimanes.", location: "Beppu Jigoku, Oita", coords: { lat: 33.3156, lng: 131.4979 }, type: "sightseeing" },
      { id: "j34-a-30-3", day: 30, time: "15:00", title: "Onsen de Arena Caliente (Sunayu)", description: "Enterrarse en la arena volcánica caliente de la playa de Beppu, una experiencia de onsen única en Japón. Salen beneficios para la circulación.", location: "Beppu Beach Sand Bath", coords: { lat: 33.2844, lng: 131.5019 }, type: "other" },
      { id: "j34-a-30-4", day: 30, time: "20:00", title: "Vuelta a Fukuoka en tren", description: "Regreso en tren nocturno a Fukuoka.", location: "Beppu Station", coords: { lat: 33.2792, lng: 131.5000 }, type: "transport" },
      // ===== DÍA 31: Nagasaki =====
      { id: "j34-a-31-1", day: 31, time: "09:00", title: "Shinkansen Hakata → Nagasaki (2h)", description: "El nuevo Shinkansen Nagasaki (Nishi Kyushu) desde Hakata hasta Nagasaki, con cambio en Takeo-Onsen.", location: "Hakata Station", coords: { lat: 33.5902, lng: 130.4207 }, type: "transport" },
      { id: "j34-a-31-2", day: 31, time: "11:30", title: "Parque de la Paz de Nagasaki y Museo", description: "Al igual que Hiroshima, Nagasaki también fue víctima de la bomba atómica. El Museo de la Bomba Atómica y el Parque de la Paz son monumentos a la memoria y la paz.", location: "Nagasaki Peace Park", coords: { lat: 32.7745, lng: 129.8673 }, type: "sightseeing" },
      { id: "j34-a-31-3", day: 31, time: "14:00", title: "Barrio de Dejima y Shimabara — Influencia Holandesa", description: "Dejima fue el único punto de contacto entre Japón y Occidente durante el aislamiento Edo. Muy interesante históricamente. Luego reconstruido como museo.", location: "Dejima, Nagasaki", coords: { lat: 32.7473, lng: 129.8726 }, type: "sightseeing" },
      { id: "j34-a-31-4", day: 31, time: "17:00", title: "Monte Inasa — Las Vistas Nocturnas Más Bonitas", description: "El mirador del Monte Inasa ofrece las vistas nocturnas más espectaculares de Japón (junto a Hakodate y Kobe). Teleferíco hasta la cima.", location: "Mt. Inasa, Nagasaki", coords: { lat: 32.7614, lng: 129.8595 }, type: "sightseeing" },
      // ===== DÍA 32: Fukuoka - Dazaifu y Canal City =====
      { id: "j34-a-32-1", day: 32, time: "10:00", title: "Dazaifu Tenmangu Shrine", description: "El santuario dedicado al dios del estudio, visitado por estudiantes que piden pasar sus exámenes. Los umegae mochi (pasteles de arroz con ciruela) son la especialidad local.", location: "Dazaifu Tenmangu, Fukuoka", coords: { lat: 33.5212, lng: 130.5993 }, type: "sightseeing" },
      { id: "j34-a-32-2", day: 32, time: "13:00", title: "Canal City Hakata — Shopping en Fukuoka", description: "El centro comercial más espectacular de Fukuoka, con un canal de agua artificial que recorre el interior. Tiendas, cine y restaurantes.", location: "Canal City Hakata, Fukuoka", coords: { lat: 33.5904, lng: 130.4098 }, type: "sightseeing" },
      { id: "j34-a-32-3", day: 32, time: "19:00", title: "Cena Final en Yatai — Gyoza de Fukuoka", description: "Los gyoza (dumplings de carne) de Fukuoka tienen fama nacional. Probar en un yatai callejero en la zona de Tenjin o Nakasu.", location: "Tenjin, Fukuoka", coords: { lat: 33.5903, lng: 130.3985 }, type: "food" },
      // ===== DÍA 33: Día Libre en Fukuoka / Compras =====
      { id: "j34-a-33-1", day: 33, time: "10:00", title: "Hakata Bay y Momochi Beach", description: "Pasear por la costa de Fukuoka. Ver el Fukuoka Tower y el Fukuoka PayPay Dome (estadio de béisbol).", location: "Momochi Beach, Fukuoka", coords: { lat: 33.5955, lng: 130.3505 }, type: "sightseeing" },
      { id: "j34-a-33-2", day: 33, time: "14:00", title: "Último Recado: Compras en Tenjin y Solaria Plaza", description: "Las últimas compras: ropa, souvenirs, cosméticos japoneses y Kit-Kats de sabores únicos para llevar de vuelta.", location: "Tenjin Underground City, Fukuoka", coords: { lat: 33.5903, lng: 130.3985 }, type: "sightseeing" },
      { id: "j34-a-33-3", day: 33, time: "20:00", title: "Última Cena — Kaiseki de Despedida", description: "Cena de despedida en un restaurante kaiseki. Recordar los platos favoritos del viaje y brindar con sake.", location: "Central Fukuoka", coords: { lat: 33.5898, lng: 130.4018 }, type: "food" },
      // ===== DÍA 34: Vuelo de Vuelta =====
      { id: "j34-a-34-1", day: 34, time: "10:00", title: "Traslado al Aeropuerto de Fukuoka", description: "Tomar el metro hasta el aeropuerto de Fukuoka (10 minutos, muy conveniente). Check-in 3 horas antes.", location: "Fukuoka Airport (FUK)", coords: { lat: 33.5856, lng: 130.4511 }, type: "transport" },
      { id: "j34-a-34-2", day: 34, time: "13:00", title: "Vuelo de Vuelta Fukuoka → Madrid", description: "Vuelo IB6802 desde FUK. Escala posible en Helsinki, Paris o Ámsterdam. ¡Hasta la próxima Japón! 🇯🇵", location: "Fukuoka Airport (FUK)", coords: { lat: 33.5856, lng: 130.4511 }, type: "transport" }
    ],
    places: [
      { id: "j34-place-1", name: "TeamLab Planets (Tokio)", address: "6-1-16 Toyosu, Koto City, Tokyo", category: "Actividad", visited: false, notes: "Museo de arte digital inmersivo. Reserva online obligatoria con semanas de antelación.", coords: { lat: 35.6491, lng: 139.7911 } },
      { id: "j34-place-2", name: "Shibuya Sky (Mirador)", address: "2-24-12 Shibuya, Tokyo", category: "Actividad", visited: false, notes: "Mirador 360° al atardecer. Reservar ticket online con antelación. Prohibidas las maletas grandes.", coords: { lat: 35.6580, lng: 139.7016 } },
      { id: "j34-place-3", name: "Ichiran Ramen (Tokio Shinjuku)", address: "3-34-11 Shinjuku, Tokyo", category: "Comida", visited: false, notes: "El ramen tonkotsu más famoso de Japón. Pedido por máquina de tickets. Cabinas individuales para comer solo.", coords: { lat: 35.6900, lng: 139.7029 } },
      { id: "j34-place-4", name: "Don Quijote (Donki) — Shinjuku", address: "1-16-5 Kabukicho, Shinjuku, Tokyo", category: "Compras", visited: false, notes: "La tienda de todo. Costméticos, electrónica, souvenirs, comida y ropa 24h. Tax-free para turistas.", coords: { lat: 35.6967, lng: 139.7023 } },
      { id: "j34-place-5", name: "Kinkaku-ji (Pabellón Dorado)", address: "1 Kinkakujicho, Kita Ward, Kyoto", category: "Monumento", visited: false, notes: "Ir antes de las 10am. El reflejo en el estanque es lo más fotogénico. No se puede entrar al interior.", coords: { lat: 35.0394, lng: 135.7292 } },
      { id: "j34-place-6", name: "Bosque de Bambú de Arashiyama", address: "Sagano, Ukyo Ward, Kyoto", category: "Naturaleza", visited: false, notes: "Llegar antes de las 8am para tenerlo casi solo. Gratis, 24h.", coords: { lat: 35.0156, lng: 135.6715 } },
      { id: "j34-place-7", name: "Dotonbori (Noche en Osaka)", address: "Dotonbori, Chuo-ku, Osaka", category: "Comida", visited: false, notes: "Mejor de noche con los neones. Probar takoyaki en Aizuya y ramen en Kinryu. Los precios son turísticos pero la experiencia vale.", coords: { lat: 34.6687, lng: 135.5035 } },
      { id: "j34-place-8", name: "Cementerio Okunoin (Koyasan)", address: "Koyasan, Koya, Wakayama", category: "Monumento", visited: false, notes: "El lugar más misterioso de Japón. Mejor de noche con los faroles encendidos. Es gratis y accesible las 24h.", coords: { lat: 34.2162, lng: 135.5953 } },
      { id: "j34-place-9", name: "Parque Memorial de la Paz (Hiroshima)", address: "1-2 Nakajimacho, Naka Ward, Hiroshima", category: "Monumento", visited: false, notes: "Visita muy emocionante. El museo es más duro que el de Nagasaki. Llevar agua y pañuelos.", coords: { lat: 34.3955, lng: 132.4536 } },
      { id: "j34-place-10", name: "Torii Flotante de Miyajima", address: "Miyajima, Hatsukaichi, Hiroshima", category: "Monumento", visited: false, notes: "Mejor con marea alta (torii flotando) o baja (caminar hasta él). Consultar tablas de mareas antes de ir.", coords: { lat: 34.2960, lng: 132.3196 } }
    ],
    documents: [
      { id: "j34-doc-1", title: "Pasaporte Español / DNI UE", category: "Identificación", reference: "PAE987212", expiryDate: "2031-12-15", notes: "Japón no requiere visado para ciudadanos españoles hasta 90 días. Llevar siempre encima.", url: "https://www.interior.gob.es" },
      { id: "j34-doc-2", title: "Japan Rail Pass 21 Días", category: "Reserva", reference: "JRP-21-9921", expiryDate: "2026-11-22", notes: "Canjear en la oficina JR del aeropuerto de Haneda al llegar. El pase empieza el día de canje, NO el día de compra. Cubre: Shinkansen (excepto Nozomi y Mizuho), trenes JR, ferry Miyajima.", url: "https://www.japanrailpass.net" },
      { id: "j34-doc-3", title: "Pocket WiFi — Japan Wireless (34 días)", category: "Reserva", reference: "JW-34-2026-881", expiryDate: "2026-12-04", notes: "Recoger en mostrador Japan Wireless en Haneda T3 a la llegada. Devolver en sobre de correos al final del viaje o en el mostrador del aeropuerto de salida.", url: "https://www.japan-wireless.com" },
      { id: "j34-doc-4", title: "Seguro de Viaje IATI Estrella", category: "Seguro", reference: "IATI-2026-J34", expiryDate: "2026-12-05", notes: "Teléfono asistencia internacional 24h: +34 93 487 30 20. Cubre cancelación, equipaje, asistencia médica y evacuación. Imprescindible en Japón.", url: "https://www.iatiseguros.com" }
    ]
  }
];
