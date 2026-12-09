import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'
import TotalProductionScreen from '@app/presentation/screens/app/report/r-total-production'

const ComponentWithAppbar = withAppbar(withPageState(TotalProductionScreen))({ 
    breadcrumbs: [ 
        { 
            key: 'report',
            name: 'Laporan',
            href: routes.report
        },
        {
            key: 'r-total-production',
            name: 'Total Produksi',
            href: routes.rTotalProduction
        }
    ]
})

export default withSession(withSidebar(ComponentWithAppbar))