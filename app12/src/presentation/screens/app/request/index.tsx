import { ComponentProps } from '@app/model/ComponentProps'
import routes from '@presentation/Routes'
import React from 'react'
import { withRouter } from 'next/router'

class RequestScreen extends React.Component<ComponentProps, any> {
  async componentDidMount() {
    await this.props.router.push(routes.myRequest)
  }

  render(): React.ReactNode {
    return (
      <div id={'request'} data-cy={'request'}></div>
    )
  }
}

export default withRouter(RequestScreen)