import { OptionProps } from '@app/model/Base'
import { DistrictType, ProvinceType } from '@app/model/Master'
import { RootState } from '@domain/redux/store'
import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { getProvinceList } from '@domain/redux/e-plantation/master/actions'
import { OrganizationListParams, OrganizationType } from '@app/model/Organization'
import { getOrganizationList } from '@domain/redux/e-plantation/organization/actions'
import { DivisionType } from '@app/model/Division'
import { getDivisionList } from '@domain/redux/e-plantation/division/actions'
import { getEmployeeList } from '@domain/redux/e-plantation/employee/actions'

// eslint-disable-next-line valid-jsdoc
/**
 * Provinces
 */
export const useRawProvinces = (): ProvinceType[] => {
  const dispatch = useDispatch()
  const provincesRaw = useSelector((state: RootState) => state.ePlantation.master?.provinces?.data || [])
  useEffect(() => {
    if (provincesRaw.length === 0) {
      dispatch(getProvinceList({}))
    }
  }, [])
  return provincesRaw
}

export const useProvinceOptions = (): OptionProps[] => {
  const provinces = useRawProvinces()
  return provinces.map((province) => ({
    id: province.id,
    value: province.id,
    displayValue: province?.name || '-',
  }))
}

export const useProvinceById = (provinceId: string): ProvinceType | undefined => {
  const provinces = useRawProvinces()
  return provinces.find((province) => province.id === provinceId)
}

export const useRawDistrictsByProvince = (provinceId: string): DistrictType[] => {
  const province = useProvinceById(provinceId)
  return province?.districts || []
}

export const useDistrictOptionsByProvince = (provinceId: string, listeners?: any[]): OptionProps[] => {
  const dispatch = useDispatch()
  useEffect(() => {

  }, listeners || [])
  return useRawDistrictsByProvince(provinceId).map((district) => ({
    id: district.id,
    value: district.id,
    displayValue: district?.name || '-'
  }))
}

/**
 * @param {OrganizationListParams} args
 * @description Get OrganizationType array
 * @deprecated This hook is buggy, don't use it, please use `useOrganizationList` from redux/e-plantation/organization/hook
 * @return {OrganizationType[]}
 */
export const useRawOrganizations = (args: OrganizationListParams): OrganizationType[] => {
  const dispatch = useDispatch()
  const organizationsRaw = useSelector((state: RootState) => state.ePlantation.organization.organizationsList?.data || [])
  useEffect(() => {
    if (organizationsRaw.length === 0) {
      dispatch(getOrganizationList(args))
    }
  }, [])
  return organizationsRaw
}

/**
 * @param {OrganizationListParams} args
 * @description Get OptionProps[] of OrganizationType array
 * @deprecated This hook is buggy, don't use it, please use `useOrganizationOptions` from redux/e-plantation/organization/hook
 * @return {OptionProps[]}
 */
export const useOrganizationOptions = (args: OrganizationListParams): OptionProps[] => {
  const organizations = useRawOrganizations(args)
  return organizations.map((organization) => ({
    id: organization.id,
    value: organization.id,
    displayValue: organization?.name || '-',
  }))
}

/**
 * @param {string} id
 * @description Get OrganizationType
 * @deprecated This hook is buggy, don't use it, please use `useOrganization` from redux/e-plantation/organization/hook
 * @return {OptionProps[]}
 */
export const useOrganizationById = (id: string): OrganizationType | undefined => {
  const provinces = useRawOrganizations({})
  return provinces.find((organization) => organization.id === id)
}

// eslint-disable-next-line valid-jsdoc
/**
 * Divisions
 */

/**
 * @description Convert DivisionType[] to OptionProps[]
 * @param {DivisionType[]} divisions
 * @return {OptionProps[]}
 * @deprecated Moved to /domain/redux/division/hook, please use divisionListToOptionProps
 */
export const toDivisionOptions = (divisions: DivisionType[]): OptionProps[] => {
  return divisions.map((division) => ({
    id: division.id,
    value: division.id,
    displayValue: division?.name || '-',
  }))
}

/**
 * @description get DivisionType[] as OptionProps[]
 * @return {OptionProps[]}
 * @deprecated Moved to /domain/redux/division/hook, please use useDivisionOptions
 */
export const useDivisionOptions = (): OptionProps[] => {
  const dispatch = useDispatch()
  const divisionsRaw = useSelector((state: RootState) => state.ePlantation.division.divisionsList.data || [])
  useEffect(() => {
    dispatch(getDivisionList({}))
  }, [])
  return divisionsRaw.map((division) => ({
    id: division.id,
    value: division.id,
    displayValue: division.name || '',
  }))
}

/**
 * @description get All employees and convert to OptionProps[]
 * @return {OptionProps}
 * @deprecated This is buggy, please use updated one from /domain/redux/employees/hook
 */
export const useEmployeeOptions = (): OptionProps<string, string, string>[] => {
  const dispatch = useDispatch()
  const organizationsRaw = useSelector((state: RootState) => state.ePlantation.employee.employeesList.data || [])
  useEffect(() => {
    if (organizationsRaw.length === 0) {
      dispatch(getEmployeeList({}))
    }
  }, [])
  return organizationsRaw.map((employee) => ({
    id: employee.id,
    roleId: employee.role?.id,
    value: employee.id,
    displayValue: `${employee?.name} - ${employee?.role?.name} - ${employee?.nip}` || '-',
  }))
}

export const useScript = (url: string) => {
  useEffect(() => {
    let script: any = null
    if (typeof window !== 'undefined') {
      script = document.createElement("script")
      script.src = url
      script.async = true
      document.body.appendChild(script)
    }
    return () => {
      if (script && (typeof window !== 'undefined')) {
        document.body.removeChild(script)
      }
    }
  }, [])
}