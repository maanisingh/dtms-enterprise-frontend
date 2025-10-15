/// <reference types="vite/client" />

// Allow importing CSS files
declare module '*.css' {
  const content: string
  export default content
}

// Allow importing Leaflet CSS
declare module 'leaflet/dist/leaflet.css' {
  const content: string
  export default content
}
