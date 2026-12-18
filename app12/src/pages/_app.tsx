import withMui from '@app/presentation/utils/with-mui'
import { MyStore, wrapper } from '@domain/redux/store'
import { AppProps } from 'next/app'
import '../../styles/globals.css'
import { fromEvent, merge, mapTo, interval, timer, takeUntil, startWith, throttleTime, switchMapTo } from 'rxjs';
import * as Config from '@root/Config'
import React from 'react'
import events from '@domain/redux/events'
import { CacheProvider, EmotionCache } from '@emotion/react'
import createEmotionCache from '@app/presentation/utils/createEmotionCache'
import ErrorBoundary from '@app/presentation/components/error-boundary'
import Router from 'next/router'
import { logPageView } from '@app/presentation/utils/analytics'

// Client-side cache, shared for the whole session of the user in the browser.
const clientSideEmotionCache = createEmotionCache()

interface MyAppProps extends AppProps {
  emotionCache?: EmotionCache
}

let IDLE$: any = null
const MAX_IDLE_TIME = Config.MAX_IDLE_IN_SECONDS
if (process.browser) {
  const move$ = fromEvent(document, 'mousemove');
  const down$ = fromEvent(document, 'mousedown');
  const up$ = fromEvent(document, 'mouseup');
  const keydown$ = fromEvent(document, 'keydown');
  const keypress$ = fromEvent(document, 'keypress');
  const keyup$ = fromEvent(document, 'keyup');

  const activity$ = merge(
    move$.pipe(mapTo('Mouse Move!')),
    down$.pipe(mapTo('Mose Down!')),
    up$.pipe(mapTo('Mouse Up!')),
    keydown$.pipe(mapTo('Key Down!')),
    keypress$.pipe(mapTo('Key Press!')),
    keyup$.pipe(mapTo('Key Up!'))
  )

  const THROTTLE_MS = 250
  const maxIdleTime$ = timer(MAX_IDLE_TIME * 1000)

  const newTimer = () => interval(1000).pipe(
    takeUntil(maxIdleTime$)
  )

  const events$ = activity$.pipe(
    startWith("START!"),
    throttleTime(THROTTLE_MS)
  )

  const idle$ = events$.pipe(
    switchMapTo(newTimer())
  )
  IDLE$ = idle$
}

if (process.env.NEXT_PUBLIC_ENV === 'testing' && process.env.NODE_ENV === 'development') {
  if (typeof window === 'undefined') {
    try {
      const { server } = require('../mocks/server')
      server.listen()
    } catch (e) {
      console.log('Mock server not available')
    }
  } else {
    try {
      const { worker } = require('../mocks/browser')
      worker.start()
    } catch (e) {
      console.log('Mock worker not available')
    }
  }
}

const MyAppProd = ({ Component, pageProps, emotionCache = clientSideEmotionCache }: MyAppProps) => {

  // Debug: pastikan MyAppProd jalan di production
  React.useEffect(() => {
    // console.log('🚀 MyAppProd is running in production mode')
  }, [])

  // Firebase Analytics: one page view on load and one per client-side navigation
  React.useEffect(() => {
    logPageView(Router.pathname)
    const handleRouteChange = () => logPageView(Router.pathname)
    Router.events.on('routeChangeComplete', handleRouteChange)
    return () => {
      Router.events.off('routeChangeComplete', handleRouteChange)
    }
  }, [])

  // Force logout user when idle for given time.
  // Keep the idle seconds out of React state: setting state every second re-rendered the whole app every second.
  React.useEffect(() => {
    let subscription: any = null
    if (IDLE$) {
      subscription = IDLE$.subscribe((val: number) => {
        const sec = val + 1
        if (sec === MAX_IDLE_TIME - 1) {
          // TODO: Logout Function here
          events.user.auth.logOut({})
        }
      })
    }
    return () => {
      if (subscription) {
        subscription.unsubscribe()
      }
    }
  }, [])

  return (
    <CacheProvider value={emotionCache}>
      <ErrorBoundary>
        <Component {...pageProps} />
      </ErrorBoundary>
    </CacheProvider>
  )
}

function MyAppDev({ Component, pageProps, emotionCache = clientSideEmotionCache }: MyAppProps) {
  // Debug: pastikan MyAppDev jalan di dev mode
  React.useEffect(() => {
    // console.log('🔧 MyAppDev is running in dev mode')
  }, [])
  
  return (
    <CacheProvider value={emotionCache}>
      <ErrorBoundary>
        <Component {...pageProps} />
      </ErrorBoundary>
    </CacheProvider>
  )
}

// Use production version in production, dev version in development
const MyApp = process.env.NODE_ENV === 'production' ? MyAppProd : MyAppDev
const AppWithRedux = wrapper.withRedux(MyApp)
const AppWithMui = withMui(AppWithRedux)
export default AppWithMui

