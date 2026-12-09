import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'
import CostRawatScreen from '@app/presentation/screens/app/report/r-cost-rawat'

const ComponentWithAppbar = withAppbar(withPageState(CostRawatScreen))({ 
    breadcrumbs: [ 
        { 
            key: 'report',
            name: 'Laporan',
            href: routes.report
        },
        {
            key: 'r-cost-rawat',
            name: 'Biaya Rawat',
            href: routes.rCostRawat
        }
    ]
})

export default withSession(withSidebar(ComponentWithAppbar))