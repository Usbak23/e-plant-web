import theme from '@app/presentation/utils/theme'
import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider } from '@mui/material/styles'
import { createGenerateClassName, StylesProvider } from '@mui/styles'
import { NextComponentType } from 'next'
import App from 'next/app'
import React from 'react'
import * as Config from '@root/Config'

const withMui = (Component: NextComponentType | App | any) => {
  const displayName = `withMui(${Component.name || 'Component'})`
  const hasInitialProps = 'getInitialProps' in Component

  return class Wrapper extends React.Component<any, any> {
    static displayName = displayName
    static getInitialProps = hasInitialProps
      ? Component.getInitialProps
      : undefined
    generateClassName = createGenerateClassName({ seed: 'app' })

    constructor(props: any, context: any) {
      super(props, context)
    }

    componentDidMount() {
      // Don't remove Emotion styles - let them stay for proper hydration
      // The styles will be automatically managed by Emotion
    }

    render() {
      return (
        <>
          <StylesProvider generateClassName={this.generateClassName}>
            <ThemeProvider theme={theme}>
              <CssBaseline />
              <Component {...this.props} />
            </ThemeProvider>
          </StylesProvider>
        </>
      )
    }
  }
}

export default withMui
