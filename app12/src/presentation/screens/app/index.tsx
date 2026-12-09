import { ComponentProps } from '@app/model/ComponentProps'
import routes from '@presentation/Routes'
import { withRouter } from 'next/router'
import React from 'react'

class AppScreen extends React.Component<ComponentProps, any> {

  async componentDidMount() {
    try {
      await this.props.router.push(routes.dashboard)
    } catch (e) {
    }
  }

  render() {
    return (
      <div id={'app'} data-cy={'app-1502250921'} />
    )
  }
}

export default withRouter(AppScreen)