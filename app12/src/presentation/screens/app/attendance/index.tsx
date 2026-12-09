import { ComponentProps } from "@app/model/ComponentProps";
import routes from '@presentation/Routes'
import React from 'react'
import { withRouter } from "next/router";
import { RoleModuleAccess } from "@app/model/Role";

class AttendanceScreen extends React.Component<ComponentProps, any> {
  async componentDidMount() {
    let roleModules;
    const localDataRoleModules = localStorage.getItem("roleModules")
    if (!localDataRoleModules) {
      const curUser = await this.props.dispatch.user.profile.getCurrentUser({}).unwrap()
      const curUserModules: RoleModuleAccess[] = curUser?.data?.response?.role?.roleModules || []
      if (curUserModules) {
        await this.props.router.push(routes.employeeAttendance)
      }
    } else {
      roleModules = JSON.parse(localDataRoleModules)
      if (roleModules) {
        await this.props.router.push(routes.employeeAttendance)
      }
    }
  }

  render() {
    return (
      <div id={'attendance'} data-cy={'attendance'} />
    )
  }
}

export default withRouter(AttendanceScreen)