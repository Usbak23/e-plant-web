import { OptionProps, AutoCompleteOptionProps } from "@app/model/Base";
import { RootState } from "@domain/redux/store";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ManagerType } from '@app/model/Manager'
import { getManagerList } from "@domain/redux/e-plantation/manager/actions";


export const useRawManagers = (): ManagerType[] => {
  const dispatch = useDispatch()
  const listUser = useSelector((state: RootState) => state.ePlantation?.manager?.managers.data || [])
  useEffect(() => {
    if (listUser.length === 0) {
      dispatch(getManagerList({}))
    }
  }, [])

  return listUser
}

export const useManagerOptions = (): OptionProps[] => {
  const managers = useRawManagers()
  return managers.map((manager) => ({
    id: manager.id,
    value: manager.id,
    displayValue: manager?.name + ' - ' + manager?.nip + ' - ' + manager?.role?.name
  }))
}

export const useManagerById = (managerId: string): ManagerType | undefined => {
  const managers = useRawManagers()
  return managers.find((manager) => manager.id === managerId)
}

export const useManagerOptionsAutoComplete = (): AutoCompleteOptionProps[] => {
  const managers = useRawManagers() || []
  return managers.map((manager) => ({
    id: manager.id,
    value: manager.id,
    orgId: manager?.organization,
    label: manager?.name + ' - ' + manager?.nip + ' - ' + manager?.role?.name
  }))
}

export const useManagerOptionsDefaultAutoComplete = (): [] => {
  return []
}


