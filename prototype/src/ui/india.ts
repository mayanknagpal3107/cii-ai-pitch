import { INDIA } from './india-outline'

function inside(p: [number, number], poly: [number, number][]) {
  let c = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j]
    if ((yi > p[1]) !== (yj > p[1]) && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c
  }
  return c
}

export const LON0 = 66, LON1 = 99, LAT0 = 6, LAT1 = 37.5
export const project = (lon: number, lat: number, w: number, h: number): [number, number] => [
  ((lon - LON0) / (LON1 - LON0)) * w,
  ((LAT1 - lat) / (LAT1 - LAT0)) * h,
]

export function indiaDots(step = 0.62): [number, number][] {
  const out: [number, number][] = []
  for (let lat = LAT0; lat <= LAT1; lat += step)
    for (let lon = LON0; lon <= LON1; lon += step)
      if (INDIA.some(poly => inside([lon, lat], poly))) out.push([lon, lat])
  return out
}

/** SVG path of the outline, in the same projection as project() */
export function indiaPath(w: number, h: number) {
  return INDIA.map(poly => poly.map(([lon, lat], i) => { const [x, y] = project(lon, lat, w, h); return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1) }).join(' ') + ' Z').join(' ')
}

export const PLACES = {
  home: { name: 'Faridabad', lon: 77.31, lat: 28.41 },
  links: [
    { name: 'Gurugram', kind: 'Buyer', lon: 77.03, lat: 28.46 },
    { name: 'New Delhi', kind: 'CII Northern Region', lon: 77.21, lat: 28.61 },
    { name: 'Ludhiana', kind: 'Mentor', lon: 75.85, lat: 30.9 },
    { name: 'Ahmedabad', kind: 'Supplier', lon: 72.57, lat: 23.02 },
    { name: 'Pune', kind: 'Buyer', lon: 73.85, lat: 18.52 },
    { name: 'Mumbai', kind: 'Export desk', lon: 72.88, lat: 19.07 },
    { name: 'Chennai', kind: 'Buyer', lon: 80.27, lat: 13.08 },
    { name: 'Bengaluru', kind: 'Event', lon: 77.59, lat: 12.97 },
    { name: 'Coimbatore', kind: 'Peer', lon: 76.96, lat: 11.02 },
    { name: 'Jamshedpur', kind: 'Supplier', lon: 86.2, lat: 22.8 },
    { name: 'Kolkata', kind: 'Tender', lon: 88.36, lat: 22.57 },
    { name: 'Rajkot', kind: 'Peer', lon: 70.8, lat: 22.3 },
    { name: 'Hosur', kind: 'Buyer', lon: 77.83, lat: 12.74 },
    { name: 'Lucknow', kind: 'Policy', lon: 80.95, lat: 26.85 },
  ],
}
