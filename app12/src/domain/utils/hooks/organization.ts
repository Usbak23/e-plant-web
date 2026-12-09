import { OptionProps } from "@app/model/Base";
import { RootState } from "@domain/redux/store";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { OrganizationType } from "@app/model/Organization";
import { getOrganizationList } from "@domain/redux/e-plantation/organization/actions";

/**
 * @description Get OrganizationType array
 * @deprecated This hook is buggy, don't use it, please use `useOrganizationList` from redux/e-plantation/organization/hook
 * @return {OrganizationType[]}
 */
export const useRawOrganizationList = (): OrganizationType[] => {
  const dispatch = useDispatch()
  const listOrganization = useSelector((state: RootState) => state.ePlantation?.organization?.organizationsList?.data || [])
  useEffect(() => {
    if (listOrganization.length === 0) {
      dispatch(getOrganizationList({}))
    }
  }, [])

  return listOrganization
}

/**
 * @description Get OrganizationType OptionProps array
 * @deprecated This hook is buggy, don't use it, please use `useOrganizationOptions` from redux/e-plantation/organization/hook
 * @return {OptionProps[]}
 */
export const useOrganizationOptions = (): OptionProps[] => {
  const organizations = useRawOrganizationList()
  return organizations.map((organization) => ({
    id: organization.id,
    value: organization.id,
    displayValue: organization?.name || '-'
  }))
}

/**
 * @description Get OrganizationType
 * @deprecated This hook is buggy, don't use it, please use `useOrganization` from redux/e-plantation/organization/hook
 * @param {string} organizationId
 * @return {OrganizationType | any}
 */
export const useOrganizationId = (organizationId: string): OrganizationType | any => {
  const organizations = useRawOrganizationList()
  return organizations.find((organization) => organization.id === organizationId)
}
