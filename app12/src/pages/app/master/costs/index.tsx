import CostsScreen from '@presentation/screens/app/master/costs'
import withPageState from '@app/presentation/utils/with-page-state'
import withSidebar from '@presentation/utils/with-sidebar'
import withSession from '@presentation/utils/with-session'
import routes from '@app/presentation/Routes'
import withAppbar, { AppbarBreadcrumb } from '@app/presentation/utils/with-appbar'

const ComponentWithAppbar = withAppbar(withPageState(CostsScreen))({
  breadcrumbs: [
    {
      key: 'master',
      name: 'Data Master',
      href: routes.master
    },
    {
      key: 'biaya',
      name: 'Biaya',
      href: routes.costs
    }
  ],
  breadcrumbsPromise: new Promise<AppbarBreadcrumb[]>((resolve, reject) => {
    if (typeof window !== "undefined") {
      const urlSearchParams = new URLSearchParams(window.location.search)
      const params = Object.fromEntries(urlSearchParams.entries())
      const year = params?.year || ''
      const id = params?.id || ''

      resolve([
        {
          key: 'master',
          name: 'Data Master',
          href: routes.master
        },
        {
          key: 'biaya',
          name: 'Biaya',
          href: routes.costs
        }
      ])
    }

    resolve([
      {
        key: 'master',
        name: 'Data Master',
        href: routes.master
      },
      {
        key: 'biaya',
        name: 'Biaya',
        href: routes.costs
      }
    ])
  })
})

export default withSession(withSidebar(ComponentWithAppbar))
