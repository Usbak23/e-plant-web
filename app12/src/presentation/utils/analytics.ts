import { ANALYTICS_HOST, FIREBASE_WEB_CONFIG } from '@root/Config'
import type { Analytics } from 'firebase/analytics'

let analyticsPromise: Promise<Analytics | null> | null = null

const isProductionHost = () => {
  const host = window.location.hostname
  return host === ANALYTICS_HOST || host === `www.${ANALYTICS_HOST}`
}

// Loads Firebase only in the browser, only on the production host, and only once.
const getAnalytics = (): Promise<Analytics | null> => {
  if (typeof window === 'undefined' || !isProductionHost()) {
    return Promise.resolve(null)
  }
  if (!analyticsPromise) {
    analyticsPromise = (async () => {
      const [{ initializeApp, getApps }, analytics] = await Promise.all([
        import('firebase/app'),
        import('firebase/analytics'),
      ])
      if (!(await analytics.isSupported())) {
        return null
      }
      const app = getApps()[0] ?? initializeApp(FIREBASE_WEB_CONFIG)
      // Page views are sent by logPageView, so the automatic one would count each page twice.
      return analytics.initializeAnalytics(app, { config: { send_page_view: false } })
    })().catch(() => null)
  }
  return analyticsPromise
}

/**
 * Records a page view under the route pattern (e.g. /app/harvest/bpbks/[id]),
 * so pages that differ only by an id are counted as one page.
 */
export const logPageView = async (routePattern: string) => {
  const analytics = await getAnalytics()
  if (!analytics) return
  const { logEvent } = await import('firebase/analytics')
  logEvent(analytics, 'page_view', {
    page_title: routePattern,
    page_path: routePattern,
    page_location: `${window.location.origin}${routePattern}`,
  })
}
