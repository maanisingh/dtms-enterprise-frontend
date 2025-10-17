import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

interface UKMapProps {
  center?: { lat: number; lng: number }
  incidents?: any[]
  weatherOverlay?: any
}

export default function UKMap({ center, incidents = [], weatherOverlay }: UKMapProps) {
  const mapRef = useRef<L.Map | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return

    // Initialize map
    const map = L.map(containerRef.current).setView(
      center ? [center.lat, center.lng] : [54.5, -2.0], // Default: Center of UK
      center ? 10 : 6
    )

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map)

    // Add dark overlay for command center aesthetic
    L.tileLayer('https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png', {
      attribution: '© Stadia Maps',
      maxZoom: 18,
      opacity: 0.7
    }).addTo(map)

    mapRef.current = map

    // Add center marker if provided
    if (center) {
      const marker = L.marker([center.lat, center.lng], {
        icon: L.divIcon({
          className: 'custom-div-icon',
          html: `<div style="background: #ef4444; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(239, 68, 68, 0.8);"></div>`,
          iconSize: [30, 30],
          iconAnchor: [15, 15]
        })
      }).addTo(map)

      marker.bindPopup(`
        <div style="color: #1e293b; font-weight: 600;">
          <div style="font-size: 14px; margin-bottom: 4px;">Incident Location</div>
          <div style="font-size: 12px; color: #64748b;">${center.lat.toFixed(4)}, ${center.lng.toFixed(4)}</div>
        </div>
      `)
    }

    // Add incident markers
    incidents.forEach((incident) => {
      if (incident.lat && incident.lng) {
        const incidentMarker = L.circleMarker([incident.lat, incident.lng], {
          radius: 8,
          fillColor: '#f59e0b',
          color: '#fff',
          weight: 2,
          opacity: 1,
          fillOpacity: 0.8
        }).addTo(map)

        incidentMarker.bindPopup(`
          <div style="color: #1e293b;">
            <div style="font-weight: 600; margin-bottom: 4px;">${incident.type || 'Incident'}</div>
            <div style="font-size: 12px; color: #64748b;">${incident.description || 'No details'}</div>
          </div>
        `)
      }
    })

    // Add weather overlay if provided
    if (weatherOverlay && weatherOverlay.warnings) {
      weatherOverlay.warnings.forEach((warning: any) => {
        // Draw a semi-transparent circle for weather warning area
        if (center) {
          L.circle([center.lat, center.lng], {
            radius: 15000, // 15km radius
            fillColor: warning.severity === 'red' ? '#ef4444' : '#f59e0b',
            color: '#fff',
            weight: 2,
            opacity: 0.8,
            fillOpacity: 0.2
          }).addTo(map).bindPopup(`
            <div style="color: #1e293b;">
              <div style="font-weight: 600; margin-bottom: 4px;">
                ${warning.severity?.toUpperCase() || 'UNKNOWN'} Weather Warning
              </div>
              <div style="font-size: 12px;">${warning.type}: ${warning.area}</div>
            </div>
          `)
        }
      })
    }

    // Cleanup
    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [center, incidents, weatherOverlay])

  return (
    <div
      ref={containerRef}
      className="w-full h-[500px] rounded-lg overflow-hidden border border-slate-700"
      style={{ background: '#0f172a' }}
    />
  )
}
