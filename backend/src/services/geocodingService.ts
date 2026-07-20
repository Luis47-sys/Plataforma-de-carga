/**
 * CargaYa — Servicio de Geolocalización y Distancia
 *
 * Proporciona:
 * 1. Cálculo de distancia ortodrómica por Fórmula de Haversine.
 * 2. Diccionario pre-cargado de coordenadas de ciudades del Perú.
 * 3. Geocodificación asíncrona con caché en memoria y fallback a Nominatim (OSM).
 */

import http from 'https'

export interface Coordinates {
  lat: number
  lng: number
}

// ─── Diccionario de Ciudades de Perú (Caché Inicial) ─────────
const PERU_CITIES_COORDS: Record<string, Coordinates> = {
  cusco:             { lat: -13.5319, lng: -71.9675 },
  urcos:             { lat: -13.6861, lng: -71.6225 }, // ~40 km de Cusco
  sicuani:           { lat: -14.2694, lng: -71.2261 }, // ~118 km de Cusco
  calca:             { lat: -13.3333, lng: -71.9500 }, // ~50 km de Cusco
  pisac:             { lat: -13.4222, lng: -71.8489 }, // ~33 km de Cusco
  anta:              { lat: -13.4706, lng: -72.1481 }, // ~26 km de Cusco
  urubamba:          { lat: -13.3050, lng: -72.1164 }, // ~50 km de Cusco
  ollantaytambo:     { lat: -13.2583, lng: -72.2633 }, // ~60 km de Cusco
  arequipa:          { lat: -16.4090, lng: -71.5375 },
  camaná:            { lat: -16.6239, lng: -72.7111 },
  camana:            { lat: -16.6239, lng: -72.7111 },
  mollendo:          { lat: -17.0231, lng: -72.0147 },
  juliaca:           { lat: -15.4984, lng: -70.1311 },
  puno:              { lat: -15.8402, lng: -70.0219 },
  ilave:             { lat: -16.0850, lng: -69.6667 },
  desaguadero:       { lat: -16.5656, lng: -69.0417 },
  lima:              { lat: -12.0464, lng: -77.0428 },
  callao:            { lat: -12.0566, lng: -77.1181 },
  cañete:            { lat: -13.0768, lng: -76.3835 },
  canete:            { lat: -13.0768, lng: -76.3835 },
  huacho:            { lat: -11.1067, lng: -77.6050 },
  barranca:          { lat: -10.7500, lng: -77.7667 },
  chincha:           { lat: -13.4099, lng: -76.1324 },
  ica:               { lat: -14.0678, lng: -75.7286 },
  pisco:             { lat: -13.7103, lng: -76.2051 },
  nazca:             { lat: -14.8309, lng: -74.9386 },
  trujillo:          { lat: -8.1160,  lng: -79.0300 },
  chimbote:          { lat: -9.0853,  lng: -78.5783 },
  chiclayo:          { lat: -6.7714,  lng: -79.8409 },
  piura:             { lat: -5.1945,  lng: -80.6328 },
  sullana:           { lat: -4.9039,  lng: -80.6853 },
  tumbes:            { lat: -3.5669,  lng: -80.4515 },
  huancayo:          { lat: -12.0651, lng: -75.2049 },
  tarma:             { lat: -11.4189, lng: -75.6897 },
  jauja:             { lat: -11.7758, lng: -75.4964 },
  ayacucho:          { lat: -13.1588, lng: -74.2239 },
  huanta:            { lat: -12.9333, lng: -74.2500 },
  abancay:           { lat: -13.6339, lng: -72.8814 },
  andahuaylas:       { lat: -13.6556, lng: -73.3872 },
  moquegua:          { lat: -17.1983, lng: -70.9357 },
  ilo:               { lat: -17.6394, lng: -71.3375 },
  tacna:             { lat: -18.0146, lng: -70.2526 },
  cajamarca:         { lat: -7.1638,  lng: -78.5003 },
  jaen:              { lat: -5.7081,  lng: -78.8078 },
  huaraz:            { lat: -9.5261,  lng: -77.5288 },
  iquitos:           { lat: -3.7491,  lng: -73.2538 },
  pucallpa:          { lat: -8.3791,  lng: -74.5539 },
  tarapoto:          { lat: -6.4869,  lng: -76.3653 },
  moyobamba:         { lat: -6.0342,  lng: -76.9734 },
  huanuco:           { lat: -9.9306,  lng: -76.2422 },
  tingo_maria:       { lat: -9.2986,  lng: -76.0006 },
  'tingo maria':     { lat: -9.2986,  lng: -76.0006 },
  pasco:             { lat: -10.6833, lng: -76.2567 },
  'cerro de pasco':  { lat: -10.6833, lng: -76.2567 },
  'puerto maldonado':{ lat: -12.5933, lng: -69.1891 },
}


// In-memory cache for dynamically geocoded locations
const geocodeCache = new Map<string, Coordinates>()

/**
 * Normaliza nombres de ciudades para la búsqueda en diccionario (minúsculas, sin guiones ni distritos adicionales).
 */
export const normalizeCityName = (city: string): string => {
  if (!city) return ''
  // Extraer el nombre principal antes de '-' o '/' o ','
  const mainPart = city.split(/[-/,]/)[0]!.trim().toLowerCase()
  // Normalizar acentos
  return mainPart
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}

/**
 * Calcula la distancia en kilómetros entre dos coordenadas geográficas
 * utilizando la Fórmula de Haversine.
 */
export const haversineDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371 // Radio medio de la Tierra en kilómetros
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  const distance = R * c

  // Redondear a 1 decimal
  return Math.round(distance * 10) / 10
}

/**
 * Obtiene las coordenadas geográficas de una ciudad o dirección.
 * Busca primero en el diccionario local y caché, y de no encontrarlo realiza un fallback HTTP a OSM Nominatim.
 */
export const geocodeLocation = async (locationName: string): Promise<Coordinates | null> => {
  if (!locationName || !locationName.trim()) return null
  const normalized = normalizeCityName(locationName)

  // 1. Probar en diccionario local pre-cargado
  if (PERU_CITIES_COORDS[normalized]) {
    return PERU_CITIES_COORDS[normalized]!
  }

  // 2. Probar sin desacentuar en diccionario por si acaso
  const rawLower = locationName.split(/[-/,]/)[0]!.trim().toLowerCase()
  if (PERU_CITIES_COORDS[rawLower]) {
    return PERU_CITIES_COORDS[rawLower]!
  }

  // 3. Probar en el caché dinámico en memoria
  if (geocodeCache.has(normalized)) {
    return geocodeCache.get(normalized)!
  }

  // 4. Fallback: Consulta asíncrona a OpenStreetMap Nominatim
  try {
    const coords = await fetchNominatimCoords(normalized)
    if (coords) {
      geocodeCache.set(normalized, coords)
      return coords
    }
  } catch (err) {
    console.warn(`[Geocoding] Fallback HTTP Nominatim falló para "${locationName}":`, err)
  }

  return null
}

/**
 * Helper HTTP interno para Nominatim (OSM)
 */
const fetchNominatimCoords = (queryStr: string): Promise<Coordinates | null> => {
  return new Promise((resolve) => {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(queryStr + ', Peru')}`
    
    const req = http.get(
      url,
      {
        headers: {
          'User-Agent': 'CargaYa-Logistics/1.0',
          'Accept-Language': 'es'
        },
        timeout: 4000
      },
      (res) => {
        let rawData = ''
        res.on('data', (chunk) => { rawData += chunk })
        res.on('end', () => {
          try {
            const data = JSON.parse(rawData)
            if (Array.isArray(data) && data.length > 0 && data[0].lat && data[0].lon) {
              resolve({
                lat: parseFloat(data[0].lat),
                lng: parseFloat(data[0].lon)
              })
              return
            }
          } catch {
            // Error al parsear JSON
          }
          resolve(null)
        })
      }
    )

    req.on('error', () => resolve(null))
    req.on('timeout', () => {
      req.destroy()
      resolve(null)
    })
  })
}
