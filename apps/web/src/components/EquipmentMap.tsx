import { useEffect, useRef, useState } from 'react'
import { loadGoogleMaps } from '../lib/googleMaps'

interface EquipmentMapProps {
  lat: number
  lng: number
  name: string
}

export function EquipmentMap({ lat, lng, name }: EquipmentMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    loadGoogleMaps()
      .then(maps => {
        if (cancelled || !containerRef.current) return
        const map = new maps.Map(containerRef.current, {
          center: { lat, lng },
          zoom: 12,
          disableDefaultUI: true,
          zoomControl: true,
        })
        new maps.Marker({ position: { lat, lng }, map, title: name })
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [lat, lng, name])

  if (failed) return null

  return <div ref={containerRef} className="w-full h-[180px] bg-agri-canvas" />
}
