import { ComponentProps } from '@app/model/ComponentProps'
import routes from '@presentation/Routes'
import React from 'react'
import { withRouter } from 'next/router'

class TakeCareScreen extends React.Component<ComponentProps, any> {
  async componentDidMount() {
    await this.props.router.push(routes.officalReport)
  }

  render(): React.ReactNode {
    return (
      <div id={'take-care'} data-cy={'take-care'}></div>
    )
  }
}

export default withRouter(TakeCareScreen)