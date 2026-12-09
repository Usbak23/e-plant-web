import React from 'react'
import { ComponentProps } from "@app/model/ComponentProps";
import routes from "@app/presentation/Routes";
import Access from "@domain/utils/accesses";
import { withRouter } from 'next/router'

class TractionScreen extends React.Component<ComponentProps, any> {
  async componentDidMount() {
    // await this.props.router.push(routes.traction)
  }

  render(): React.ReactNode {
    return (
      <div id='traction' data-cy={'traction'} />
    )
  }
}

export default withRouter(TractionScreen)