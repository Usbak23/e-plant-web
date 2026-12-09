import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'
import CostHarvestPerKgScreen from '@app/presentation/screens/app/report/r-cost-harvest-per-kg'

const ComponentWithAppbar = withAppbar(withPageState(CostHarvestPerKgScreen))({ 
    breadcrumbs: [ 
        { 
            key: 'report',
            name: 'Laporan',
            href: routes.report
        },
        {
            key: 'r-cost-harvest-per-kg',
            name: 'Biaya Kebun',
            href: routes.rCostHarvestPerKg
        }
    ]
})

export default withSession(withSidebar(ComponentWithAppbar))