import { ComponentProps } from "@app/model/ComponentProps";
import routes from '@presentation/Routes'
import React from 'react'
import { withRouter } from "next/router";

class HarvestScreen extends React.Component<ComponentProps, any> {
  async componentDidMount() {
    await this.props.router.push(routes.bkm)
  }

  render() {
    return (
      <div id={'harvest'} data-cy={'harvest'} />
    )
  }
}

export default withRouter(HarvestScreen)