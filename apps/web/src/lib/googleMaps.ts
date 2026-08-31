export interface LatLngLiteral {
  lat: number
  lng: number
}

interface GeocoderResult {
  geometry: { location: { lat(): number; lng(): number } }
}

interface GoogleMapsNamespace {
  Map: new (el: HTMLElement, opts: Record<string, unknown>) => unknown
  Marker: new (opts: Record<string, unknown>) => unknown
  Geocoder: new () => {
    geocode(
      request: { address: string },
      callback: (results: GeocoderResult[] | null, status: string) => void
    ): void
  }
}

declare global {
  interface Window {
    google?: { maps: GoogleMapsNamespace }
  }
}

let loadPromise: Promise<GoogleMapsNamespace> | null = null

/** Injects the Maps JS API script once and resolves when window.google.maps is ready. */
export function loadGoogleMaps(): Promise<GoogleMapsNamespace> {
  if (window.google?.maps) return Promise.resolve(window.google.maps)
  if (loadPromise) return loadPromise

  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined
  if (!apiKey) return Promise.reject(new Error('VITE_GOOGLE_MAPS_API_KEY is not set'))

  loadPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}`
    script.async = true
    script.onload = () => {
      if (window.google?.maps) resolve(window.google.maps)
      else reject(new Error('Google Maps failed to load'))
    }
    script.onerror = () => reject(new Error('Google Maps script failed to load'))
    document.head.appendChild(script)
  })
  return loadPromise
}

/** Resolves a district/province to town-level coordinates — not a precise street address, by design. */
export async function geocodeLocation(
  district: string,
  province: string
): Promise<LatLngLiteral | null> {
  try {
    const maps = await loadGoogleMaps()
    const geocoder = new maps.Geocoder()
    return await new Promise(resolve => {
      geocoder.geocode({ address: `${district}, ${province}, Zambia` }, (results, status) => {
        if (status === 'OK' && results && results[0]) {
          const loc = results[0].geometry.location
          resolve({ lat: loc.lat(), lng: loc.lng() })
        } else {
          resolve(null)
        }
      })
    })
  } catch {
    return null
  }
}
