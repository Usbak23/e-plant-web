import withSidebar from "@app/presentation/utils/with-sidebar";
import routes from '@presentation/Routes'
import withAppbar from "@app/presentation/utils/with-appbar";
import withSession from '@app/presentation/utils/with-session'
import withPageState from "@app/presentation/utils/with-page-state";
import { useSelector } from "react-redux";
import events from "@domain/redux/events";
import toNumber from 'lodash/toNumber'
import DetailScreen from "@app/presentation/screens/app/harvest/spb/_components/detail-spb/index";
import { useRouter } from "next/router";
import { RootState } from "@domain/redux/store";
import React, { useEffect } from 'react'
import { months } from "@app/presentation/utils/data";

const ComponentWithAppbar = withAppbar(withPageState(DetailScreen))({})

const ComponentWithDynamicBreadcrumb = () => {
    const router = useRouter()
    const db = useSelector((db: RootState) => db)
    const query = router.query as { spbId: string }
    const spbID = query.spbId || ''
    const spbDataDetail = db.ePlantation.spb?.spbDetail?.data
    useEffect(() => {
        if (spbID) {
            events.ePlantation.spb?.getSPBDetail({id: spbID})
        }
    }, [spbID])

    return (
        <ComponentWithAppbar
            breadcrumbs={
                [
                    {
                        key: 'harvest',
                        name: 'Panen',
                        href: routes.harvest
                    },
                    {
                        key: 'spb',
                        name: 'Surat Pengantar Buah',
                        href: routes.spb
                    },
                    {
                        key: spbDataDetail?.id || '#',
                        name: `Detail Surat Pengantar Buah`,
                        href: routes.getDetailSPB(spbID || spbDataDetail?.id)
                    }
                ]}
        />
    )
}

export default withSession(withSidebar(ComponentWithDynamicBreadcrumb))
