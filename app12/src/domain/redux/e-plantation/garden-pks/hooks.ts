import {
  DecisionType,
  GardenTonnageListParams,
  GardenTonnageType,
  longStalkType,
  etcType
} from "@app/model/GardenTonnage";
import { OptionProps } from '@app/model/Base'
import { useEffect, useState } from 'react'
import events from '@domain/redux/events'
import { AxiosResponse } from 'axios'
import { HTTPErrorType, RESTAPIResponse } from '@app/model/ResponseType'
import * as _ from 'lodash'
import { SPBListParams, SPBType } from "@app/model/Spb";

// eslint-disable-next-line valid-jsdoc
/**
 * @description get all GardenTonnageType[]
 * @param {GardenTonnageListParams} args
 * @return {GardenTonnageType[]}
 */
export const useTonnagesList = (args: GardenTonnageListParams) => {
  const [loaded, setLoaded] = useState(false)
  const [tonnages, setTonnages] = useState<GardenTonnageType[]>([])
  const [prevArgs, setPrevArgs] = useState<GardenTonnageListParams | null>(null)
  const [filteredData, setFilteredData] = useState<GardenTonnageType[]>([])
  useEffect(() => {
    if (!loaded) {
      events.ePlantation.gardenTonnage.getGardenTonnageList(args).unwrap()
        .then((resp: AxiosResponse<RESTAPIResponse<GardenTonnageType[], HTTPErrorType>>) => {
          setTonnages(_.orderBy((resp.data?.response || []), [r => (r?.poNumber || '').toLowerCase()], ['asc']) || [])
          setFilteredData(_.orderBy((resp.data?.response || []), [r => (r?.poNumber || '').toLowerCase()], ['asc']) || [])
          setLoaded(true)
        })
        .catch((e) => {
          setLoaded(true)
        })
    }
  }, [])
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


export const useTonnagesListBySPB = (args: SPBListParams) => { 
  const [stateLoaded, setStateLoaded] = useState(false)
  const [stateSucces, setStateSuccess] = useState(false)
  const [stateError, setStateError] = useState(false)
  const [spbTonnages, setSPBTonnages] = useState<SPBType[]>([])
  const [stateFilteredData, setStateFilteredData] = useState<SPBType[]>([])

  useEffect(() => { 
    if (!args?.organizationId) {
      setSPBTonnages([])
      setStateFilteredData([])
      setStateLoaded(true)
      return
    }
    events?.ePlantation?.spb?.getSPBList(args).unwrap()
      .then((resp: AxiosResponse<RESTAPIResponse<SPBType[], HTTPErrorType>>) => { 
        const sorted = _.orderBy((resp?.data?.response || []), [r => (r?.po?.poNumber || '')?.toLowerCase()], ['asc']) || []
        setSPBTonnages(sorted)
        setStateFilteredData(sorted.filter((d) => d?.organization?.id === args?.organizationId))
        setStateLoaded(true)
      })
      .catch(() => { 
        setStateLoaded(true)
      })
  }, [args?.organizationId])

  useEffect(() => { 
    const newData = spbTonnages?.filter((d) => { 
      return (d?.organization?.id === args?.organizationId)
    })
    setStateFilteredData(newData)
  }, [args?.organizationId, spbTonnages])
  return stateFilteredData;
}


export const useItemTonnagesOptionsAutobox = (args: GardenTonnageListParams) => {
  const employees = useTonnagesList(args) || []
  const dataEmployes = _.uniqBy(employees, 'item.id')
  return dataEmployes.map((e, i) => {
    return {
      id: `${e?.item?.id}`,
      value: `${e?.item?.id}`,
      label: e?.item?.name + ' - ' + e.item?.serialNumber,
    }
  })
}

export const useItemTonnagesPKSOptionsAutobox = (args: GardenTonnageListParams) => {
  const employees = useTonnagesList(args) || []
  const employeeByOrg = employees.filter((e) => e.organization?.id === args)
  const dataEmployess = _.uniqBy(employeeByOrg, 'item.id')
  return dataEmployess.map((e, i) => {
    return {
      id: `${e?.item?.id}`,
      value: `${e?.item?.id}`,
      label: e?.item?.name + ' - ' + e.item?.serialNumber,
    }
  })
}

export const usePoBoNumberOptionsByItemVehicles = (args: GardenTonnageListParams) => {
  const tonnages = useTonnagesList(args) || []
  return tonnages.filter((e) => e.item?.id === args.itemId)?.map(e => {
    return {
      id: e.id,
      value: e.id,
      label: e.poNumber,
      driver: e.driver
    }
  })
}

export const usePoBoNumberOptionsBySPB = (args: GardenTonnageListParams & {itemId: string}) => { 
  const tonnages = useTonnagesListBySPB(args) || []  
  return tonnages.filter((e) => e.item?.id === args.itemId)?.map(e => {
    return {
      id: e?.id || '',
      value: e?.id || '',
      displayValue: e?.po?.poNumber || '',
      driver: e?.driver || e?.po?.driver || ''
    }
  })
}

export const useDecisionOptions = (): OptionProps<DecisionType, DecisionType, DecisionType>[] => {
  return [
    {
      id: "Diterima",
      value: "Diterima",
      displayValue: "Diterima",
    },
    {
      id: "Ditolak",
      value: "Ditolak",
      displayValue: "Ditolak",
    },
  ]
}

export const useLongStalkOptions = (): OptionProps<longStalkType, longStalkType, longStalkType>[] => {
  return [
    {
      id: "Panjang",
      value: "Panjang",
      displayValue: "Panjang",
    },
    {
      id: "Pendek",
      value: "Pendek",
      displayValue: "Pendek",
    },
  ]
}

export const useEtcOptions = (): OptionProps<etcType, etcType, etcType>[] => {
  return [
    {
      id: "Restan",
      value: "Restan",
      displayValue: "Restan",
    },
    {
      id: "Pasir",
      value: "Pasir",
      displayValue: "Pasir",
    },
    {
      id: "Basah",
      value: "Basah",
      displayValue: "Basah",
    },
    {
      id: "Kotor",
      value: "Kotor",
      displayValue: "Kotor",
    },
  ]
}

// export const useDriversOptionsByIdItem = (itemId?: string, tonnageId?: string): OptionProps<string, string, string>[] => {
//   const tonnages = useTonnagesList(args)
//   const [data, setData] = useState([])
//   useEffect(() => {
//     if (itemId && Array.isArray(tonnages)) {
//       const data = tonnages.filter(e => (e?.item?.id === itemId && e.id === tonnageId))?.map(e => ({
//         id: e.driver || "",
//         value: e.driver || "",
//         displayValue: e.driver || ""
//       }))
//     }
//     setData(data)
//   }, [itemId, tonnageId])

//   return data || []
// }


