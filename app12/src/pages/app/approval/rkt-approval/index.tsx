import RKTApprovalScreen from '@app/presentation/screens/app/approval/rkt-approval'
import withPageState from '@app/presentation/utils/with-page-state'
import withSession from '@presentation/utils/with-session'
import withSidebar from '@presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@app/presentation/utils/with-appbar'

const ComponentWithAppbar = withAppbar(withPageState(RKTApprovalScreen))({})

const ComponentWithBreadcrumb = () => {
  return (
    <ComponentWithAppbar
      breadcrumbs={[
        {
          key: 'approval',
          name: 'Persetujuan',
          href: routes.approval
        },
        {
          key: 'rkt-approval',
          name: 'Persetujuan RKT',
          href: routes.rktApproval
        }
      ]}
    />
  )
}

export default withSession(withSidebar(ComponentWithBreadcrumb))