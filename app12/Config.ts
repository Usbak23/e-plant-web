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

// Firebase web app "E-Plant-Web" (project e-plantation-sag-prod), used only for Analytics.
// These values are public by design: every visitor's browser receives them.
export const FIREBASE_WEB_CONFIG = {
  apiKey: 'AIzaSyD6PvKK3XDJv5vn1P1yA6XNRbr1Bk7HT4w',
  authDomain: 'e-plantation-sag-prod.firebaseapp.com',
  projectId: 'e-plantation-sag-prod',
  storageBucket: 'e-plantation-sag-prod.firebasestorage.app',
  messagingSenderId: '643199958313',
  appId: '1:643199958313:web:40f69dcd2c5038fc8e4b38',
  measurementId: 'G-LD2H8VZNSF',
}

// Analytics only counts the production web, so staging and local testing do not mix into the numbers.
export const ANALYTICS_HOST = new URL(BASE_URL_PROD).hostname
