import withSidebar from "@app/presentation/utils/with-sidebar";
import routes from "@presentation/Routes"
import withAppbar from "@app/presentation/utils/with-appbar";
import withSession from "@app/presentation/utils/with-session";
import withPageState from "@app/presentation/utils/with-page-state";
import EmployeeScreen from '@presentation/screens/app/master/employees/employee'
import {useRouter} from 'next/router'
import React, {useEffect} from 'react'
import {RootState} from '@domain/redux/store'
import events from '@domain/redux/events'
import {useSelector} from 'react-redux'

const ComponentWithAppbar = withAppbar(withPageState(EmployeeScreen))({})

const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const q = router.query as {userId: string}
  const employeeId = q.userId
  const employee = db.ePlantation.employee.employeeDetail.data
  useEffect(() => {
    if (employeeId) {
      events.ePlantation.employee.getEmployeeDetail({userId: employeeId})
    }
  }, [q?.userId])

  return (
    <ComponentWithAppbar
      breadcrumbs={[
        {
          key: 'master',
          name: 'Data Master',
          href: routes.master
        },
        {
          key: 'employees',
          name: 'Karyawan',
          href: routes.employees
        },
        {
          key: employee?.id || '#',
          name: employee?.name || 'Detail',
          href: routes.detailEmployee
        }
      ]}
    />
  )
}
export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))