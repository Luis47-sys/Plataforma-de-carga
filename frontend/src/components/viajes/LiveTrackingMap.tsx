import React, { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { ViajeEstado } from '@/types'

interface LiveTrackingMapProps {
  origen:  string
  destino: string
  estado:  ViajeEstado
  latitudActual?:  number | null
  longitudActual?: number | null
}

const LiveTrackingMap: React.FC<LiveTrackingMapProps> = ({
  origen,
  destino,
  estado,
  latitudActual,
  longitudActual,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapRef            = useRef<L.Map | null>(null)
  const routePolylineRef  = useRef<L.Polyline | null>(null)
  const truckMarkerRef    = useRef<L.Marker | null>(null)
  const markersRef        = useRef<L.Marker[]>([])
  const animFrameRef      = useRef<number | null>(null)

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [progressPercent, setProgressPercent] = useState<number>(
    estado === 'completada' ? 100 : estado === 'en_transito' ? 35 : 0
  )

  // Geocodificador Nominatim helper
  const geocodeCity = async (cityQuery: string): Promise<[number, number]> => {
    const cleanCity = cityQuery.split(/[-/]/)[0]!.trim()
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(cleanCity + ', Peru')}`
    const res = await fetch(url, { headers: { 'Accept-Language': 'es' } })
    if (!res.ok) throw new Error('Error al consultar geocodificación.')
    const data = await res.json()
    if (Array.isArray(data) && data.length > 0) {
      return [parseFloat(data[0].lat), parseFloat(data[0].lon)]
    }
    throw new Error(`No se encontró ubicación de "${cleanCity}".`)
  }

  useEffect(() => {
    // 1. Inicializar mapa
    if (mapContainerRef.current && !mapRef.current) {
      mapRef.current = L.map(mapContainerRef.current, {
        zoomControl: true,
        attributionControl: false,
      }).setView([-12.046374, -77.042793], 6)

      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
      }).addTo(mapRef.current)
    }

    const initTracking = async () => {
      if (!mapRef.current) return
      setIsLoading(true)
      setError(null)

      try {
        const startCoords = await geocodeCity(origen)
        const endCoords   = await geocodeCity(destino)

        // Trazar ruta OSRM
        const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${startCoords[1]},${startCoords[0]};${endCoords[1]},${endCoords[0]}?overview=full&geometries=geojson`
        const osrmRes = await fetch(osrmUrl)
        if (!osrmRes.ok) throw new Error('Error al obtener la ruta vial.')
        const osrmData = await osrmRes.json()

        if (!osrmData.routes || osrmData.routes.length === 0) {
          throw new Error('No se pudo trazar la ruta entre origen y destino.')
        }

        const coordsPath: [number, number][] = osrmData.routes[0].geometry.coordinates.map(
          (c: [number, number]) => [c[1], c[0]]
        )

        // Limpiar capas previas
        if (routePolylineRef.current) mapRef.current.removeLayer(routePolylineRef.current)
        markersRef.current.forEach((m) => mapRef.current?.removeLayer(m))
        if (truckMarkerRef.current) mapRef.current.removeLayer(truckMarkerRef.current)
        markersRef.current = []

        // Dibujar polilínea de ruta
        routePolylineRef.current = L.polyline(coordsPath, {
          color: estado === 'en_transito' ? '#f59e0b' : '#10b981',
          weight: 5,
          opacity: 0.8,
          lineJoin: 'round',
        }).addTo(mapRef.current)

        // Iconos Origen y Destino
        const startIcon = L.divIcon({
          html: `<div class="w-7 h-7 bg-emerald-500 border-2 border-white rounded-full shadow-lg flex items-center justify-center text-xs font-black text-white">A</div>`,
          className: '',
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        })

        const endIcon = L.divIcon({
          html: `<div class="w-7 h-7 bg-blue-600 border-2 border-white rounded-full shadow-lg flex items-center justify-center text-xs font-black text-white">B</div>`,
          className: '',
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        })

        const mStart = L.marker(startCoords, { icon: startIcon }).addTo(mapRef.current).bindPopup(`<b>Origen:</b> ${origen}`)
        const mEnd   = L.marker(endCoords,   { icon: endIcon }).addTo(mapRef.current).bindPopup(`<b>Destino:</b> ${destino}`)
        markersRef.current = [mStart, mEnd]

        // Ajustar encuadre de la ruta
        const bounds = L.latLngBounds([startCoords, endCoords])
        mapRef.current.fitBounds(bounds, { padding: [50, 50] })

        // Posicionar marcador interactivo del camión (🚛)
        const truckIcon = L.divIcon({
          html: `<div class="relative flex items-center justify-center">
                   <div class="w-10 h-10 bg-amber-500 border-2 border-white rounded-full shadow-xl flex items-center justify-center text-xl text-white animate-bounce">🚛</div>
                   <div class="absolute -bottom-1 w-4 h-1.5 bg-black/30 rounded-full blur-[1px]"></div>
                 </div>`,
          className: '',
          iconSize: [40, 40],
          iconAnchor: [20, 20],
        })

        let initialTruckPos: [number, number] = startCoords
        if (latitudActual && longitudActual) {
          initialTruckPos = [latitudActual, longitudActual]
        } else if (estado === 'completada') {
          initialTruckPos = endCoords
        } else if (estado === 'en_transito' && coordsPath.length > 0) {
          const midIdx = Math.floor(coordsPath.length * 0.45)
          initialTruckPos = coordsPath[midIdx]!
        }

        truckMarkerRef.current = L.marker(initialTruckPos, { icon: truckIcon })
          .addTo(mapRef.current)
          .bindPopup(`<b>Seguimiento GPS:</b> Camión en tránsito hacia ${destino}`)

        // Simulación de movimiento GPS para MVP en estado 'en_transito'
        if (estado === 'en_transito' && coordsPath.length > 1) {
          let step = Math.floor(coordsPath.length * 0.3)
          const animateTruck = () => {
            if (step < coordsPath.length) {
              const currentPos = coordsPath[step]!
              truckMarkerRef.current?.setLatLng(currentPos)
              const pct = Math.round((step / coordsPath.length) * 100)
              setProgressPercent(pct)
              step++
              animFrameRef.current = window.setTimeout(animateTruck, 1800)
            }
          }
          animateTruck()
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al cargar mapa de seguimiento.')
      } finally {
        setIsLoading(false)
      }
    }

    void initTracking()

    return () => {
      if (animFrameRef.current) clearTimeout(animFrameRef.current)
    }
  }, [origen, destino, estado, latitudActual, longitudActual])

  return (
    <div className="flex flex-col h-full min-h-[380px] border border-neutral-100 rounded-3xl overflow-hidden relative bg-neutral-50 shadow-sm">
      {/* Live Status Overlay */}
      {!isLoading && !error && (
        <div className="absolute top-4 left-4 z-[400] bg-white/95 backdrop-blur-sm shadow-lg rounded-2xl p-3.5 border border-neutral-100/60 flex items-center gap-4 text-xs font-semibold">
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${estado === 'en_transito' ? 'bg-amber-400' : 'bg-emerald-400'}`} />
              <span className={`relative inline-flex rounded-full h-3 w-3 ${estado === 'en_transito' ? 'bg-amber-500' : 'bg-emerald-500'}`} />
            </span>
            <div>
              <p className="text-[9px] uppercase font-bold text-neutral-400">Seguimiento en Vivo</p>
              <p className="text-xs font-black text-neutral-900 mt-0.5">
                {estado === 'en_transito' ? '🚛 Camión en ruta' : estado === 'completada' ? '✅ Entregado' : '📋 Asignado'}
              </p>
            </div>
          </div>
          <div className="w-px h-7 bg-neutral-200" />
          <div>
            <p className="text-[9px] uppercase font-bold text-neutral-400">Progreso Ruta</p>
            <p className="text-xs font-black text-amber-600 mt-0.5">{progressPercent}%</p>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 z-[400] bg-white/80 backdrop-blur-[1px] flex flex-col items-center justify-center gap-2">
          <div className="w-8 h-8 border-3 border-amber-200 border-t-amber-500 rounded-full animate-spin" />
          <p className="text-xs font-bold text-neutral-600">Cargando mapa de seguimiento vial...</p>
        </div>
      )}

      {/* Error Overlay */}
      {error && (
        <div className="absolute inset-0 z-[400] bg-red-50/90 flex flex-col items-center justify-center p-6 text-center gap-2">
          <span className="text-2xl">⚠️</span>
          <p className="text-xs font-bold text-red-700">{error}</p>
        </div>
      )}

      {/* Map DOM Element */}
      <div ref={mapContainerRef} className="flex-1 w-full h-full z-10" />
    </div>
  )
}

export default LiveTrackingMap
