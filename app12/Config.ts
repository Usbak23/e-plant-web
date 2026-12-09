export const stg = "staging"
export const dev = "development"
export const prod = "production"
export const BASE_URL_STG = "https://eplant.sahabatagro.net"
export const BASE_URL_DEV = "http://localhost:7000"
export const BASE_URL_PROD = "https://sahabatagrogroup.com"

// Get ENV from environment variable or default to production
export const ENV = process.env.NEXT_PUBLIC_ENV || prod

// Auto-select ROOT_DOMAIN based on ENV or use NEXT_PUBLIC_API_URL if provided
export const ROOT_DOMAIN = 
  process.env.NEXT_PUBLIC_API_URL ||
  (ENV === prod ? BASE_URL_PROD :
   ENV === stg ? BASE_URL_STG :
   BASE_URL_DEV)

export const MAX_IDLE_IN_SECONDS = 360000 // one hour
export const GOOGLE_MAP_API_KEY = 'AIzaSyBGcUicglY5Wkzpczbela_zznOqPGb35yU'