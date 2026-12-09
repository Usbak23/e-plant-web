import React from 'react'


import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@app/presentation/utils/with-sidebar'
import routes from '@presentation/Routes'
import withAppbar from '@presentation/utils/with-appbar'
import withSession from '@presentation/utils/with-session'
import DashboardPerOrganisasi from '@app/presentation/screens/app/dashboard/per-organisasi'

const ComponentWithAppbar = withAppbar(withPageState(DashboardPerOrganisasi))({
    title: 'Dashboard Per Organisasi',
    isDashboard: true,
    breadcrumbs: [
        {
            key: 'dashboard',
            name: 'Dashboard',
            href: routes.dashboard
        },
        {
            key: 'perOrganisasi',
            name: 'Dashboard Per Organisasi',
            href: routes.dashboardPerOrganisasi
        },
    ]
})

export default withSession(withSidebar(ComponentWithAppbar))