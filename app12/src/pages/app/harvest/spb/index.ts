import withPageState from "@app/presentation/utils/with-page-state";
import withSession from "@app/presentation/utils/with-session";
import withSidebar from "@app/presentation/utils/with-sidebar";
import routes from '@presentation/Routes'
import withAppbar from "@app/presentation/utils/with-appbar";
import SPBScreen from "@app/presentation/screens/app/harvest/spb";

const ComponentWithAppbar = withAppbar(withPageState(SPBScreen))({
    breadcrumbs: [
        {
            key: 'harvest',
            name: 'Panen',
            href: routes.harvest
        },
        {
            key: 'spb',
            name: 'Surat Pengantar Buah',
            href: routes.spb
        }
    ]
})

export default withSession(withSidebar(ComponentWithAppbar))