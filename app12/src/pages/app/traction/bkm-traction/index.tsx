import routes from "@app/presentation/Routes";
import BKMTractionScreen from "@app/presentation/screens/app/traction/bkm-traction";
import withAppbar from "@app/presentation/utils/with-appbar";
import withPageState from "@app/presentation/utils/with-page-state";
import withSession from "@app/presentation/utils/with-session";
import withSidebar from "@app/presentation/utils/with-sidebar";

const ComponentWithAppbar = withAppbar(withPageState(BKMTractionScreen))({
  breadcrumbs: [
    {
      key: 'traction',
      name: 'Traksi',
      href: routes.traction
    },
    {
      key: 'bkm-traction',
      name: 'BKM Traksi',
      href: routes.bkmTraction
    }
  ]
})

export default withSession(withSidebar(ComponentWithAppbar))