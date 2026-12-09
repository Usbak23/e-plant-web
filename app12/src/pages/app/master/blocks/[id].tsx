import withSidebar from "@app/presentation/utils/with-sidebar";
import routes from "@presentation/Routes";
import withAppbar from "@app/presentation/utils/with-appbar";
import withSession from "@app/presentation/utils/with-session";
import withPageState from "@app/presentation/utils/with-page-state";
import BlockScreen from '@presentation/screens/app/master/blocks/block'
import { useRouter } from 'next/router'
import React, { useEffect } from 'react'
import { RootState } from '@domain/redux/store'
import events from '@domain/redux/events'
import { useSelector } from 'react-redux'


const ComponentWithAppbar = withAppbar(withPageState(BlockScreen))({})

const ComponentWithDynamicBreadcrumb = () => {
  const router = useRouter()
  const block = useSelector((db: RootState) => db?.ePlantation?.block?.blockDetail?.data)
  const query = router.query as { id: string }
  const blockId = query.id

  useEffect(() => {
    if (blockId) {
      events.ePlantation.block.getBlockDetail({ id: blockId })
    }
  }, [blockId])

  return (
    <ComponentWithAppbar
      breadcrumbs={[
        {
          key: 'master',
          name: 'Data Master',
          href: routes.master
        },
        {
          key: 'blocks',
          name: 'Blok',
          href: routes.blocks
        },
        {
          key: block?.id || '#',
          name: block?.code || 'Detail',
          href: routes.detailBlock
        }
      ]}
    />
  )
}
export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))