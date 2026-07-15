import React, { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

interface RouteMapProps {
  origen:  string
  destino: string
}

interface RouteInfo {
  distance: string // formatted km
  duration: string // formatted hours/mins
}

const RouteMap: React.FC<RouteMapProps> = ({ origen, destino }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const routeLayerRef = useRef<L.Polyline | null>(null)
  const markersRef = useRef<L.Marker[]>([])

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null)

  // Geocoding function using Nominatim OSM
  const geocodeCity = async (cityQuery: string): Promise<[number, number]> => {
    // Clean query (extract main city name before dash or slash)
    const cleanCity = cityQuery.split(/[-/]/)[0].trim()
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(cleanCity + ', Peru')}`

    const res = await fetch(url, {
      headers: {
        'Accept-Language': 'es'
      }
    })
    if (!res.ok) throw new Error('Error al geolocalizar la ciudad.')
    const data = await res.json()
    if (!data || data.length === 0) {
      // Fallback search without country tag
      const fallbackUrl = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(cleanCity)}`
      const fallbackRes = await fetch(fallbackUrl)
      const fallbackData = await fallbackRes.json()
      if (!fallbackData || fallbackData.length === 0) {
        throw new Error(`No se encontró la ubicación de "${cleanCity}".`)
      }
      return [parseFloat(fallbackData[0].lat), parseFloat(fallbackData[0].lon)]
    }
    return [parseFloat(data[0].lat), parseFloat(data[0].lon)]
  }

  // Format OSRM stats
  const formatRouteStats = (meters: number, seconds: number): RouteInfo => {
    const km = (meters / 1000).toFixed(1)
    const hours = Math.floor(seconds / 3600)
    const mins = Math.round((seconds % 3600) / 60)
    const duration = hours > 0 ? `${hours} h ${mins} min` : `${mins} min`
    return { distance: `${km} km`, duration }
  }

  useEffect(() => {
    // 1. Initialize map if not already done
    if (mapContainerRef.current && !mapRef.current) {
      mapRef.current = L.map(mapContainerRef.current, {
        zoomControl: true,
        attributionControl: false // keep it clean
      }).setView([-12.046374, -77.042793], 6) // Center of Peru roughly

      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        maxZoom: 19
      }).addTo(mapRef.current)
    }

    const loadRoute = async () => {
      if (!mapRef.current) return
      setIsLoading(true)
      setError(null)

      try {
        // 2. Geocode start and end
        const startCoords = await geocodeCity(origen)
        const endCoords = await geocodeCity(destino)

        // 3. Get route from OSRM
        const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${startCoords[1]},${startCoords[0]};${endCoords[1]},${endCoords[0]}?overview=full&geometries=geojson`
        const osrmRes = await fetch(osrmUrl)
        if (!osrmRes.ok) throw new Error('Error al trazar la ruta vial.')
        const osrmData = await osrmRes.json()

        if (!osrmData.routes || osrmData.routes.length === 0) {
          throw new Error('No se pudo trazar una ruta transitable entre los puntos.')
        }

        const route = osrmData.routes[0]
        const stats = formatRouteStats(route.distance, route.duration)
        setRouteInfo(stats)

        // Convert OSRM GeoJSON [lon, lat] to Leaflet [lat, lon]
        const latLons: L.LatLngExpression[] = route.geometry.coordinates.map((coord: [number, number]) => [coord[1], coord[0]])

        // 4. Remove previous route layer and markers
        if (routeLayerRef.current) {
          mapRef.current.removeLayer(routeLayerRef.current)
        }
        markersRef.current.forEach(m => mapRef.current?.removeLayer(m))
        markersRef.current = []

        // 5. Draw Polyline
        routeLayerRef.current = L.polyline(latLons, {
          color: '#10b981', // Emerald 500
          weight: 4,
          opacity: 0.8,
          lineJoin: 'round'
        }).addTo(mapRef.current)

        // 6. Draw Custom Pin Markers
        const startIcon = L.divIcon({
          html: `<div class="w-6 h-6 bg-emerald-500 border-2 border-white rounded-full shadow-lg flex items-center justify-center text-[10px] font-bold text-white">A</div>`,
          className: '',
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        })

        const endIcon = L.divIcon({
          html: `<div class="w-6 h-6 bg-blue-500 border-2 border-white rounded-full shadow-lg flex items-center justify-center text-[10px] font-bold text-white">B</div>`,
          className: '',
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        })

        const startMarker = L.marker(startCoords, { icon: startIcon }).addTo(mapRef.current)
          .bindPopup(`<strong>Origen:</strong> ${origen}`)
        const endMarker = L.marker(endCoords, { icon: endIcon }).addTo(mapRef.current)
          .bindPopup(`<strong>Destino:</strong> ${destino}`)

        markersRef.current = [startMarker, endMarker]

        // 7. Fit bounds to route
        const bounds = L.latLngBounds([startCoords, endCoords])
        mapRef.current.fitBounds(bounds, { padding: [40, 40] })

      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error desconocido de geolocalización.')
      } finally {
        setIsLoading(false)
      }
    }

    void loadRoute()
  }, [origen, destino])

  return (
    <div className="flex flex-col h-full min-h-[300px] border border-neutral-100 rounded-2xl overflow-hidden relative bg-neutral-50">
      
      {/* Route Stats HUD Overlay */}
      {routeInfo && !isLoading && !error && (
        <div className="absolute top-3 left-3 z-[400] bg-white/95 backdrop-blur-sm shadow-md rounded-xl p-3 border border-neutral-100/50 flex gap-4 text-xs font-semibold text-neutral-800">
          <div>
            <p className="text-[9px] uppercase tracking-wider text-neutral-400 font-bold">Distancia</p>
            <p className="text-sm font-black text-neutral-900 mt-0.5">{routeInfo.distance}</p>
          </div>
          <div className="w-px bg-neutral-200" />
          <div>
            <p className="text-[9px] uppercase tracking-wider text-neutral-400 font-bold">Tiempo Est.</p>
            <p className="text-sm font-black text-emerald-600 mt-0.5">{routeInfo.duration}</p>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 z-[400] bg-white/70 backdrop-blur-[1px] flex flex-col items-center justify-center gap-2">
          <div className="w-8 h-8 border-3 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
          <p className="text-xs font-bold text-neutral-500">Trazando ruta vial...</p>
        </div>
      )}

      {/* Error Overlay */}
      {error && (
        <div className="absolute inset-0 z-[400] bg-red-50/90 flex flex-col items-center justify-center p-6 text-center gap-2">
          <span className="text-2xl">⚠️</span>
          <p className="text-xs font-bold text-red-700">{error}</p>
          <p className="text-[10px] text-neutral-400">Verifica que los nombres de origen y destino sean válidos.</p>
        </div>
      )}

      {/* Map DOM Element */}
      <div ref={mapContainerRef} className="flex-1 w-full h-full z-10" />
    </div>
  )
}

export default RouteMap
