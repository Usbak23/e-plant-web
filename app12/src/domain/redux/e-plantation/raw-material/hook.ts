import {RawMaterialType} from "@app/model/RawMaterial"
import {OptionProps} from "@app/model/Base"
import {useEffect, useState} from "react"
import events from '@domain/redux/events'
import {AxiosResponse} from "axios"
import {HTTPErrorType, RESTAPIResponse} from "@app/model/ResponseType"

export const rawMaterialListToOptionsProps = (rawMaterialList: RawMaterialType[]): OptionProps<string, string, any>[] => {
  return rawMaterialList.map((rawMaterial) => ({
    id: rawMaterial.id,
    value: rawMaterial.id,
    displayValue: rawMaterial.name
  }))
}

export const useMaterialType = () => {
  const category = ['Pupuk', 'Non Pupuk']
  return category.map((e) => ({
    id: e,
    value: e,
    displayValue: e
  }))
}

/**
 * @description get all RawMaterialType[]
 * @returns {RawMaterialType[]}
 */

export const useRawMaterialList = () => {
  const [loaded, setLoaded] = useState(false)
  const [rawMaterials, setRawMaterials] = useState<RawMaterialType[]>([])
  useEffect(() => {
    if (!loaded) {
      events.ePlantation.rawMaterial.getRawMaterialList({}).unwrap()
        .then((resp: AxiosResponse<RESTAPIResponse<RawMaterialType[], HTTPErrorType>>) => {
          setRawMaterials(resp?.data?.response || [])
          setLoaded(true)
        }).catch((e) => {
          setLoaded(true)
        })
    }
  }, [])
  return rawMaterials
}

/**
 * @description get All OptionProps of RawMaterialType
 * @return {OptionProps[]} OptionProps of RawMaterialType
 */
export const useRawMaterialOptions = () => {
  const rawMaterials = useRawMaterialList()
  return rawMaterialListToOptionsProps(rawMaterials)
}


/**
 * @description get All RawMaterial Filter By OrganizationId 
*/

export const useRawMaterialOptionsByOrganization = (organization?: string) => {
  const rawMaterials = useRawMaterialList()
  if (organization && Array.isArray(rawMaterials)) {
    return rawMaterials.filter(e => e?.organization?.id === organization!)?.map(e => ({
      id: e.id,
      value: e.id,
      displayValue: e.name,
      uomId: e?.uom?.id,
      uomName: e?.uom?.name,
      unitPrice: e?.unitPrice,
      qty: e?.qty
    }))
  }
  return []
}

export const useRawMaterialOptionsByOrganizationAndType = (organization?: string, type?: string) => {
  const rawMaterials = useRawMaterialList()
  if (organization && Array.isArray(rawMaterials)) {
    return rawMaterials.filter(e => e?.organization?.id === organization! && e?.type === type)?.map(e => ({
      id: e.id,
      value: e.id,
      displayValue: e.name,
      uomId: e?.uom?.id,
      unitPrice: e?.unitPrice
    }))
  }
  return []
}