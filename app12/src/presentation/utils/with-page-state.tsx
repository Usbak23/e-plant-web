import { AppDispatch, MyStore, RootState } from '@domain/redux/store'
import { NextComponentType } from 'next'
import App from 'next/app'
import { useRouter, withRouter } from 'next/router'
import React from 'react'
import { connect, useSelector, useStore } from 'react-redux'
import events from '@domain/redux/events'
import Head from 'next/head'

const withPageState = (Component: NextComponentType | App | any) => {
  const displayName = `withPageState(${Component?.name || 'Component'})`
  const hasInitialProps = 'getInitialProps' in Component
  const mapState = (state: RootState) => ({ db: state })
  const mapDispatch = (dispatch: AppDispatch) => ({ dispatch: events })

  // class Wrapper extends React.Component<any, any> {
  //   static displayName = displayName
  //   static getInitialProps = hasInitialProps ? Component.getInitialProps : undefined
  //
  //   constructor(props: any, context: any) {
  //     super(props, context)
  //   }
  //
  //   render(): JSX.Element {
  //     return <Component {...this.props} />
  //   }
  // }
  // connect(mapState, mapDispatch)(withRouter(Wrapper))

  const PageStateComponent: NextComponentType = props => {
    const router = useRouter()
    const db = useSelector((state: RootState) => state)
    return (
      <>
        <Head>
          <title>Eplantation - SAG</title>
          <meta name='description' content='Eplantation - SAG' />
        </Head>
        <Component {...props} router={router} db={db} dispatch={events} />
      </>
    )
  }

  PageStateComponent.displayName = displayName
  PageStateComponent.getInitialProps = hasInitialProps ? Component.getInitialProps : undefined
  return PageStateComponent
}

export default withPageState