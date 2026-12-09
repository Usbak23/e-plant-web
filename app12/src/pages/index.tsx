import * as React from 'react'
import Cookies from 'js-cookie'
import { useRouter } from 'next/router'
import { ComponentProps } from '@app/model/ComponentProps'
import withPageState from '@presentation/utils/with-page-state'
import SignInScreen from '@presentation/screens/sign-in'
import FastRefreshTest from '@presentation/FastRefreshTestComponent'

const Component = (props: ComponentProps) => {
  const router = useRouter()
  const loaded = Cookies.get('loaded')

  const [success, setSuccess] = React.useState(false)
  const [error, setError] = React.useState(false)

  React.useEffect(() => {
  }, [props.db, props.router, props.dispatch])

  React.useEffect(() => {
    const lastPath = window.location.pathname
    const search = window.location.search
    const uri = lastPath + search


    if (router && (loaded !== uri)) {
      if (window.location.pathname !== '/') {
        Cookies.set("loaded", uri)
        router.push(uri)
          .then((res) => {
            setSuccess(true)
          })
          .catch((err) => {
            setError(true)
          })
      }
    }
    return () => {
      Cookies.remove('loaded')
    }
  }, [router, loaded])

  return (
    <>
      <FastRefreshTest />
      <SignInScreen {...props} />
    </>
  )
}

export default withPageState(Component)
