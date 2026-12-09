import { MyStore } from '@domain/redux/store'
import { clearStateAuthRequest, getCurrentUser } from '@domain/redux/user/actions'
import Typography from '@mui/material/Typography'
import routes from '@presentation/Routes'
import Cookies from 'js-cookie'
import { NextComponentType } from 'next'
import App from 'next/app'
import { NextRouter, withRouter } from 'next/router'
import React from 'react'
import { AxiosResponse } from 'axios'
import { RESTAPIResponse } from '@app/model/ResponseType'
import { AuthResponse, User } from '@app/model/User'
import { System } from '@domain/services/System'
import Link from "@components/link"
import { CircularProgress } from '@mui/material'

const withSession = (Component: NextComponentType | App | any) => {
  const displayName = `withSession(${Component.name || 'Component'})`
  const hasInitialProps = 'getInitialProps' in Component
  type SessionWrapperProps = { router: NextRouter }
  class SessionWrapper extends React.Component<SessionWrapperProps | any, any> {
    static displayName = displayName
    static getInitialProps = hasInitialProps ? Component.getInitialProps : undefined
    static subscription = null

    constructor(props: SessionWrapperProps | any, context: any) {
      super(props, context)
    }

    async componentDidMount() {
      const store = MyStore.getStore()
      const state = store.getState()
      const props = this.props as SessionWrapperProps

      if (state.user.currentUser.data) return
      try {
        // const refreshToken = Cookies.get('refreshToken')
        // if (refreshToken) {
        //   const resp: AxiosResponse<RESTAPIResponse<AuthResponse>> = await store.dispatch(checkSession({idToken: refreshToken})).unwrap()
        //   const data = resp?.data?.response
        //   Cookies.set('idToken', data?.idToken || '')
        //   Cookies.set('refreshToken', data?.refreshToken || '')
        //   // await props.router.push(routes.signIn)
        // }
        if (Cookies.get("idToken")) {
          // const user: AxiosResponse<RESTAPIResponse<User>> = await store.dispatch(getCurrentUser({})).unwrap()?
          await store.dispatch(getCurrentUser({})).unwrap()?.then((resp) => {
            if (resp.status >= 200 && resp.status < 300) {
              const dataRoleModules = resp?.data?.response?.role?.roleModules
              if (Array.isArray(dataRoleModules)) {
                localStorage.setItem("roleModules", JSON.stringify(dataRoleModules))
              }
            }
          });
        } else {
          props.router.push(routes.signIn)
          // store.dispatch(clearStateAuthRequest())
        }
      } catch (e) {
        // await props.router.push(routes.signIn)
        // store.dispatch(clearStateAuthRequest())
      }
    }

    render() {
      const store = MyStore.getStore()
      const { data, error, loading } = store.getState().user.currentUser
      if (error) {
        // TODO: CHANGE WITH ERROR PAGE
        return (
          <div style={{ height: '100vh', display: 'flex', justifyContent: 'center', flexDirection: 'column', alignItems: 'center' }}>
            <Typography variant={'h1'}>Something went wrong</Typography>
            <Typography variant={'subtitle1'}>{error?.message}</Typography>
            <Typography variant={'subtitle1'}><Link href={routes.signIn}>Go to Sign In</Link></Typography>
          </div>
        )
      }
      return (
        <>
          <Component {...this.props} />
        </>
      )
    }
    // render() {
    //   const store = MyStore.getStore()
    //   const { data, error, loading } = store.getState().user.currentUser
    //   if (loading) {
    //     return (
    //       <>
    //         <div style={{ minHeight: "100vh", alignItems: "center", display: "flex", justifyContent: "center", flexDirection: "column" }}>
    //           <div>
    //             <CircularProgress />
    //           </div>
    //           <div>
    //             Loading...
    //           </div>
    //         </div>
    //       </>
    //     )
    //   } else if (error && loading === false) {
    //     // TODO: CHANGE WITH ERROR PAGE
    //     return (
    //       <>
    //         <Typography variant={'h1'}>Something went wrong</Typography>
    //         <Typography variant={'subtitle1'}>{error?.message}</Typography>
    //         <Typography variant={'subtitle1'}><Link href={routes.signIn}>Go to Sign In</Link></Typography>
    //       </>
    //     )
    //   } else {
    //     return (
    //       <>
    //         <Component {...this.props} />
    //       </>
    //     )
    //   }
    // }
  }

  return withRouter(SessionWrapper)
}

export default withSession