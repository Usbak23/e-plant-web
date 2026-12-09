import { GardenTonnageListParams, GardenTonnageType } from "@app/model/GardenTonnage";
import events from "@domain/redux/events";
import { AppRegistration } from "@mui/icons-material";
import { useEffect, useState } from "react";
import { useTonnagesList } from "../garden-pks/hooks";
import * as _ from 'lodash'


/**
 * @description get all GardenTonnageList[] filter by org, data
 * @param {GardenTonnageListParams} args
 * @returns {GardenTonnageType[]}
 */

export const useTonnageDataList = (args: GardenTonnageListParams) => {
    const [loaded, setLoaded] = useState(false)
    const [prevArgs, setPrevArgs] = useState<GardenTonnageListParams | null>(null)
    const [tonnages, setTonnages] = useState<GardenTonnageType[]>([])
    const [filteredData, setFilteredData] = useState<GardenTonnageType[]>([])

    useEffect(() => {
        events.ePlantation.gardenTonnage.getGardenTonnageList(args).unwrap().then((res) => {
            setTonnages(res?.data?.response || [])
            setFilteredData(res?.data?.response || [])
            setLoaded(true)
        }).catch((e) => {
            setLoaded(true)
        })
    }, [args.date, args.organizationId, args.type])
    useEffect(() => {
        if (!_.isEqual(args, prevArgs)) {
            const newData = tonnages.filter((d) => {
                return (d.organization === args.organizationId) || (d.date === args.date) || ("all" || "withPks" || "withoutPks" === args.type)
            })
            setFilteredData(newData)
            setPrevArgs(args)
        }
    }, [args])

    return filteredData
}

export const nomorPoDoForSPBModule = (args: GardenTonnageListParams) => {
    const tonaseKebun = useTonnageDataList(args)
    return tonaseKebun.map((tonase) => {
        return {
            id: tonase.id,
            value: tonase.id,
            label: tonase.poNumber || '-',
            driverName: tonase.driver || '-',
            item: tonase.item,
            blokTonaseKebun: tonase.gardenTonnageBlocks || []
        }
    }) || []
}

export const usePONumbersWithDrive = (args: GardenTonnageListParams) => {
    const tonnages = useTonnageDataList(args)
    return tonnages.map((e) => {
        return {
            id: e?.id,
            value: e?.id,
            label: e?.poNumber || '-',
            driver: e?.driver || '-',
            itemName: `${e?.item?.name} - ${e?.item?.serialNumber}` || '-',
            item: e?.item?.id
        } || []
    })
}