import { OrganizationListParams, OrganizationType } from '@app/model/Organization'
import { OptionApproverProps, OptionProps } from '@app/model/Base'
import { useEffect, useState } from 'react'
import events from '@domain/redux/events'
import { AxiosResponse } from 'axios'
import { HTTPErrorType, RESTAPIResponse } from '@app/model/ResponseType'

/**
 * @description convert OrganizationType[] to OptionProps[]
 * @return {OptionProps[]}
 * @param {OrganizationType[]} organizationList
 */
export const organizationListToOptionProps = (organizationList: OrganizationType[]): OptionProps<string, string, any>[] => {
  return organizationList.map((org) => ({
    id: org.id,
    value: org.id,
    displayValue: org.name,
  }))
}

// eslint-disable-next-line valid-jsdoc
/**
 * @description get all OrganizationType[]
 * @return {OrganizationType[]}
 */
export const useOrganizationList = (args: OrganizationListParams) => {
  const [loaded, setLoaded] = useState(false)
  const [organizations, setOrganizations] = useState<OrganizationType[]>([])
  useEffect(() => {
    if (!loaded) {
      events.ePlantation.organization.getOrganizationList(args).unwrap()
        .then((resp: AxiosResponse<RESTAPIResponse<OrganizationType[], HTTPErrorType>>) => {
          setOrganizations(resp.data?.response || [])
          setLoaded(true)
        })
        .catch((e) => {
          setLoaded(true)
        })

    }
  }, [])
  return organizations
}

/**
 * @description get All OptionProps of OrganizationType
 * @return {OptionProps[]} OptionProps of OrganizationType
 */




export const useOrganizationOptions = (args: OrganizationListParams) => {
  const organizations = useOrganizationList(args)
  return organizationListToOptionProps(organizations)
}


/**
 * 
 * @description get All OptionProps of EmployeeList 
 * @returns 
 */

/**
 * @description get Organization by its id
 * @param {string} organizationId
 * @return {OrganizationType} return its OrganizationType instance
 */
export const useOrganization = (organizationId: string) => {
  const [loaded, setLoaded] = useState(false)
  const [organization, setOrganizations] = useState<OrganizationType>()
  useEffect(() => {
    if (!loaded) {
      events.ePlantation.organization.getOrganizationDetail({ id: organizationId }).unwrap()
        .then((resp: AxiosResponse<RESTAPIResponse<OrganizationType, HTTPErrorType>>) => {
          setOrganizations(resp.data?.response)
          setLoaded(true)
        })
        .catch((e) => {
          setLoaded(true)
        })

    }
  }, [])
  return organization
}