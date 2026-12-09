/* eslint-disable react-hooks/rules-of-hooks */
import { ComponentProps } from '@app/model/ComponentProps'
import routes from '@presentation/Routes'
import React from 'react'
import { withRouter } from 'next/router'
import { RoleModuleAccess } from '@app/model/Role'
import { useAccessValue } from '@domain/utils/hooks/access'
import Access from '@domain/utils/accesses'

class MasterScreen extends React.Component<ComponentProps, any> {
  async componentDidMount() {
    let curUserModules;
    const localDataRoleModules = localStorage.getItem("roleModules")
    if (!localDataRoleModules) {
      const curUser = await this.props.dispatch.user.profile.getCurrentUser({}).unwrap()
      curUserModules = curUser?.data?.response?.role?.roleModules || []
    } else {
      curUserModules = JSON.parse(localDataRoleModules)
    }
    if (curUserModules) {
      const access = {
        readOrganization: useAccessValue(curUserModules, Access.ORGANIZATION_READ),
        readDivision: useAccessValue(curUserModules, Access.DIVISION_READ),
        readBlock: useAccessValue(curUserModules, Access.BLOCK_READ),
        readTPH: useAccessValue(curUserModules, Access.TPH_READ),
        readRoles: useAccessValue(curUserModules, Access.ROLE_READ),
        readEmployees: useAccessValue(curUserModules, Access.EMPLOYEE_READ),
        readRawMaterial: useAccessValue(curUserModules, Access.MATERIAL_READ),
        readToolsEquipments: useAccessValue(curUserModules, Access.TOOL_AND_EQUIPMENT_READ),
        readSubActivity: useAccessValue(curUserModules, Access.SUBACTIVITY_READ),
        readBaseAndNorm: useAccessValue(curUserModules, Access.BASE_AND_NORM_READ),
      }
      if (access.readOrganization === true) {
        await this.props.router.push(routes.organizations)
      } else if (access.readDivision === true) {
        await this.props.router.push(routes.divisions)
      } else if (access.readBlock === true) {
        await this.props.router.push(routes.blocks)
      } else if (access.readTPH === true) {
        await this.props.router.push(routes.tph)
      } else if (access.readRoles === true) {
        await this.props.router.push(routes.roles)
      } else if (access.readEmployees === true) {
        await this.props.router.push(routes.employees)
      } else if (access.readRawMaterial === true) {
        await this.props.router.push(routes.rawMaterials)
      } else if (access.readToolsEquipments === true) {
        await this.props.router.push(routes.toolsAndEquipment)
      } else if (access.readSubActivity === true) {
        await this.props.router.push(routes.subActivities)
      } else if (access.readBaseAndNorm === true) {
        await this.props.router.push(routes.baseAndNorm)
      } else {
        await this.props.router.push(routes.app)
      }
    }
  }
  render() {
    return (
      <div id={'app'} data-cy={'app'} />
    )
  }
}

export default withRouter(MasterScreen);