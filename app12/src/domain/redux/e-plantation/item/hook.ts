import { ItemType, TypeOwnership, ItemTakeCareTypeParams, ItemTypeParams, ItemListParams, categoryService } from "@app/model/Item";
import { OptionProps } from "@app/model/Base";
import { useEffect, useState } from "react";
import events from "@domain/redux/events";
import { TypeItem } from "@app/model/Item";
import { AxiosResponse } from "axios"
import { HTTPErrorType, RESTAPIResponse } from "@app/model/ResponseType"
import * as _ from 'lodash'
import { AnyAaaaRecord } from "dns";

export const useTypeItemRequestOptions = (): OptionProps<TypeItem, TypeItem, TypeItem>[] => {
  return [
    { id: 'Peralatan', value: 'Peralatan', displayValue: 'Peralatan' },
    { id: 'Perlengkapan', value: 'Perlengkapan', displayValue: 'Perlengkapan' }
  ]
}

export const useTypeItemOptions = (): OptionProps<TypeItem, TypeItem, TypeItem>[] => {
  return [
    { id: 'Kendaraan', value: 'Kendaraan', displayValue: 'Kendaraan' },
    { id: 'Peralatan', value: 'Peralatan', displayValue: 'Peralatan' },
    { id: 'Perlengkapan', value: 'Perlengkapan', displayValue: 'Perlengkapan' }
  ]
}

export const useTypeItemFilterParamsOptions = (): OptionProps<any, any, any>[] => {
  return [
    { id: null, value: null, displayValue: 'Pilih Tipe Item' },
    { id: 'Kendaraan', value: 'Kendaraan', displayValue: 'Kendaraan' },
    { id: 'Peralatan', value: 'Peralatan', displayValue: 'Peralatan' },
    { id: 'Perlengkapan', value: 'Perlengkapan', displayValue: 'Perlengkapan' }
  ]
}

export const useTypeServiceCategoryOptions = (): OptionProps<any, any, any>[] => {
  return [
    { id: 'Workshop Perusahaan', value: 'Workshop Perusahaan', displayValue: 'Workshop Perusahaan' },
    { id: 'Bengkel Luar', value: 'Bengkel Luar', displayValue: 'Bengkel Luar' }
  ]
}

export const useTypeOwnerShipItemOptions = (): OptionProps<TypeOwnership, TypeOwnership, TypeOwnership>[] => {

  return [
    { id: "Milik sendiri", value: 'Milik sendiri', displayValue: 'Milik sendiri' },
    { id: 'Sewa', value: 'Sewa', displayValue: 'Sewa' },
  ]
}

export const itemListToOptionProps = (itemList: ItemType[]): OptionProps<any, any, any>[] => {
  return itemList.map((org) => ({
    id: org.id,
    value: org.id,
    displayValue: org.name,
  }))
}

export const useItemList = () => {
  const [loaded, setLoaded] = useState(false)
  const [itemList, setItemList] = useState<ItemType[]>([])
  const [filteredData, setFilteredData] = useState<ItemType[]>([])

  useEffect(() => {
    if (!loaded) {
      events.ePlantation.item.getItemList({}).unwrap()
        .then((resp: AxiosResponse<RESTAPIResponse<ItemType[], HTTPErrorType>>) => {
          setItemList(_.orderBy((resp.data?.response || []), [r => (r?.name || '').toLowerCase()], ['asc']) || [])
          setLoaded(true)
        }).catch(() => {
          setLoaded(true)
        })
    }
  }, [])
  return itemList
}

export const useItemOptionsItem = () => {
  const items = useItemList()
  return itemListToOptionProps(items)
}

export const useItemByCategoryOptionsItem = (args: ItemTakeCareTypeParams) => {
  const items = useItemList() || []
  if (Array.isArray(items) && args.orgId) {
    const itemOrgs = items.filter((e) => e.organizationId === args.orgId)
    return itemOrgs.filter((e) => e.typeItem === args.categoryType)?.map((e) => {
      return {
        id: e.id,
        value: e.id,
        displayValue: e.name
      }
    })
  }
}

export const useItemOptionsAutobox = (orgId?: string) => {
  const items = useItemList() || []
  if (orgId) {
    const data = items.filter((e) => e?.organizationId === orgId)?.filter((e) => e.typeItem === 'Kendaraan')?.map((e) => ({
      id: e?.id! || "",
      value: e?.id || "",
      label: e?.name! + "-" + e?.serialNumber || ""
    }))
    return data || []
  } else {
    return items.map((e) => {
      return {
        id: e.id,
        value: e.id,
        label: e?.name + ' - ' + e.serialNumber,
      }
    })
  }
}

export const useItemOptionsAutoboxTwo = (orgId?: string) => {
  const items = useItemList() || []
  if (orgId) {
    const data = items.filter((e) => e?.organizationId === orgId)?.filter((e) => e.typeItem === 'Kendaraan')?.map((e) => ({
      id: e?.id! || "",
      value: e?.id || "",
      displayValue: e?.name! + "-" + e?.serialNumber || ""
    }))
    return data || []
  } else {
    return items.map((e) => {
      return {
        id: e.id,
        value: e.id,
        displayValue: e?.name + ' - ' + e.serialNumber,
      }
    })
  }
}

export const useItemOptions = (args: ItemTypeParams) => {
  const items = useItemList() || []
  if (args?.organization) {
    const data = items.filter((e) => e?.organizationId === args?.organization)?.filter((e) => e.typeItem !== 'Kendaraan')?.map((e) => ({
      id: e.id,
      value: e.id,
      displayValue: e.name
    }))
    return data || []
  }
}

export const useItemTransportOptions = (args: ItemTypeParams) => {
  const items = useItemList() || []
  if (args?.organization) {
    const data = items.filter((e) => e?.organizationId === args?.organization)?.filter((e) => e.typeItem === 'Kendaraan')?.map((e) => ({
      id: e.id,
      value: e.id,
      displayValue: e.name
    }))
    return data || []
  }
}

export const useItemByTransportationOptions = (args: ItemTypeParams) => {
  const items = useItemList() || []
  if (args.organization) {
    const data = items.filter((e) => e.organizationId === args.organization)
      ?.filter((e) => e.itemMaster?.categoryItem?.name === 'Transportasi')
      ?.map((e) => ({
        id: e.id,
        value: e.id,
        displayValue: e.name
      }))
    return data
  }
}

export const useItemListWithParams = (args: ItemListParams): ItemType[] => {
  const [filteredData, setFilteredData] = useState<ItemType[]>([])
  useEffect(() => {
    events.ePlantation.item.getItemList(args).unwrap()
      .then((resp: AxiosResponse<RESTAPIResponse<ItemType[], HTTPErrorType>>) => {
        let newData = resp.data?.response?.filter((d) => {
          return ((d?.itemMaster?.id === args?.masterId) && (d?.itemMaster?.categoryItem?.id === args.categoryId))
        }) || []
        if (!!args?.organizationId) {
          newData = newData.filter(e => e.organizationId === args.organizationId || e.organization?.id === args.organizationId)
        }
        setFilteredData(newData)
      })
      .catch((e) => {
      })
  }, [args.categoryId, args.masterId, args.organizationId])

  return filteredData
}

export const useItemListParams = (args: ItemListParams): ItemType[] => {
  const data = useItemListWithParams(args)
  return itemListToOptionProps(data)
}