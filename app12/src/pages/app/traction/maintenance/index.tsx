import routes from "@app/presentation/Routes";
import Maintenance from "@app/presentation/screens/app/traction/maintenance";
import withAppbar from "@app/presentation/utils/with-appbar";
import withPageState from "@app/presentation/utils/with-page-state";
import withSession from "@app/presentation/utils/with-session";
import withSidebar from "@app/presentation/utils/with-sidebar";

const ComponentWithAppbar = withAppbar(withPageState(Maintenance))({
  breadcrumbs: [
    {
      key: 'traction',
      name: 'Traksi',
      href: routes.traction
    },
    {
      key: 'maintenance',
      name: 'Maintenance',
      href: routes.maintenance
    }
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))