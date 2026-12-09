import EmployeeAttendanceScreen from '@app/presentation/screens/app/attendance/employee-attendance/employee-attendances'
import withSidebar from "@app/presentation/utils/with-sidebar";
import routes from "@presentation/Routes"
import withAppbar from "@app/presentation/utils/with-appbar";
import withSession from "@app/presentation/utils/with-session";
import withPageState from "@app/presentation/utils/with-page-state";
import { useRouter } from 'next/router'
import React, { useEffect } from 'react'
import { RootState } from '@domain/redux/store'
import events from '@domain/redux/events'
import { useSelector } from 'react-redux'
import { getDateTimeArrayIndo } from '@app/presentation/utils/data';
import { isNull, isUndefined } from 'lodash';

const ComponentWithAppbar = withAppbar(withPageState(EmployeeAttendanceScreen))({})

const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const db = useSelector((db: RootState) => db)
  const query = router.query as { id: string }
  const organizationId = query.id
  const organization = db.ePlantation.organization.organizationDetail?.data
  const q = router?.query as { dateAttendance: string }
  const date = q?.dateAttendance ? getDateTimeArrayIndo(q?.dateAttendance)[1] : ""
  const breadName = `${organization?.name || ""} - ${date || ""}`
  useEffect(() => {
    if (organizationId) {
      events.ePlantation.organization.getOrganizationDetail({ id: organizationId })
    }
  }, [organizationId])

  const titleBreadcrumb = () => {
    if (isNull(organization)) {
      return `${date}`
    } else {
      if (isUndefined(organization?.name) || isNull(organization?.name)) {
        return `${date}`
      } else {
        return `${organization.name} -  ${date}`
      }
    }
  }

  return (
    <ComponentWithAppbar
      breadcrumbs={[
        {
          key: 'attendance',
          name: 'Panen',
          href: routes.attendance
        },
        {
          key: 'employee-attendance',
          name: 'Pilih Absensi',
          href: routes.employeeAttendance
        },
        {
          key: organization?.id || '#',
          name: `${titleBreadcrumb()}` || 'Organization Detail',
          href: routes.employeeAttendances
        }
      ]}
    />
  )
}

export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))

/**
 * This function gets called at build time
 * export async function getStaticPaths() {
 * We'll pre-render only these paths at build time.
 * { fallback: false } means other routes should 404.
 * return { paths: [], fallback: false }
 * }
 *
 *  export async function getStaticProps(context: GetStaticPropsContext) {
   return {
     props: {},  will be passed to the page component as props
   }
 }
 */
