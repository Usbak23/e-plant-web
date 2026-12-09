/* eslint-disable react-hooks/rules-of-hooks */
import { ComponentProps } from "@app/model/ComponentProps";
import routes from '@presentation/Routes'
import React from 'react'
import { withRouter } from "next/router";
import { RoleModuleAccess } from "@app/model/Role";
import { useAccessValue } from "@domain/utils/hooks/access";
import Access from "@domain/utils/accesses";

class ScheduleScreen extends React.Component<ComponentProps, any> {
  async componentDidMount() {
    let curUserModules;
    const localDataRoleModules = localStorage.getItem("roleModules")
    if (localDataRoleModules) {
      curUserModules = JSON.parse(localDataRoleModules)
    } else {
      const curUser = await this.props.dispatch.user.profile.getCurrentUser({}).unwrap()
      curUserModules = curUser?.data?.response?.role?.roleModules || []
    }
    if (curUserModules) {
      const access = {
        readAKP: useAccessValue(curUserModules, Access.AKP_READ),
        // eslint-disable-next-line react-hooks/rules-of-hooks
        readTaxation: useAccessValue(curUserModules, Access.TAXATION_READ),
        readCensus: useAccessValue(curUserModules, Access.CENSUS_READ),
        readRKT: useAccessValue(curUserModules, Access.RKT_READ),
        readRKB: useAccessValue(curUserModules, Access.RKB_READ),
        readRKH: useAccessValue(curUserModules, Access.RKH_READ)
      }
      if (access.readAKP === true) {
        await this.props.router.push(routes.akp)
      } else if (access.readTaxation === true) {
        await this.props.router.push(routes.taxations)
      } else if (access.readCensus === true) {
        await this.props.router.push(routes.censuses)
      } else if (access.readRKT === true) {
        await this.props.router.push(routes.rkt)
      } else if (access.readRKB === true) {
        await this.props.router.push(routes.rkb)
      } else if (access.readRKH === true) {
        await this.props.router.push(routes.rkh)
      } else {
        await this.props.router.push(routes.app)
      }
    }
  }
  render() {
    return (
      <div id={'schedule'} data-cy={'schedule'} />
    )
  }
}

export default withRouter(ScheduleScreen)