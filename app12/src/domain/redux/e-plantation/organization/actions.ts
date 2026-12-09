import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import {
  OrganizationExportParams,
  OrganizationFormData,
  OrganizationListParams,
  OrganizationPagingParams
} from '@app/model/Organization'
import {
  CREATE_ORGANIZATION_CLEAR_STATE,
  CREATE_ORGANIZATION_REQUEST,
  DELETE_ORGANIZATION_CLEAR_STATE,
  DELETE_ORGANIZATION_REQUEST,
  EXPORT_ORGANIZATIONS_CLEAR_STATE,
  EXPORT_ORGANIZATIONS_REQUEST,
  GET_ORGANIZATION_DETAIL_REQUEST,
  GET_ORGANIZATION_DETAIL_REQUEST_CLEAR_STATE,
  GET_ORGANIZATION_LIST_REQUEST,
  GET_ORGANIZATION_PAGING_REQUEST,
  UPDATE_ORGANIZATION_CLEAR_STATE,
  UPDATE_ORGANIZATION_REQUEST,
  UPLOAD_LOGO_ORGANIZATION_REQUEST,
  UPLOAD_LOGO_ORGANIZATION_CLEAR_STATE
} from '@domain/redux/e-plantation/organization/constants'
import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { createAction } from '@reduxjs/toolkit'

export const createOrganization = actionThunk<ReturnType<System['ePlantation']['organization']['create']>, CreateFormType<OrganizationFormData>>(CREATE_ORGANIZATION_REQUEST, {
  requestFn: System.instance.ePlantation.organization.create
})

export const clearStateCreateOrganization = createAction(CREATE_ORGANIZATION_CLEAR_STATE)

export const updateOrganization = actionThunk<ReturnType<System['ePlantation']['organization']['update']>, UpdateFormType<OrganizationFormData>>(UPDATE_ORGANIZATION_REQUEST, {
  requestFn: System.instance.ePlantation.organization.update
})

export const clearStateUpdateOrganization = createAction(UPDATE_ORGANIZATION_CLEAR_STATE)

export const deleteOrganization = actionThunk<ReturnType<System['ePlantation']['organization']['delete']>, DeleteFormType>(DELETE_ORGANIZATION_REQUEST, {
  requestFn: System.instance.ePlantation.organization.delete
})

export const clearStateDeleteOrganization = createAction(DELETE_ORGANIZATION_CLEAR_STATE)

export const getOrganizationDetail = actionThunk<ReturnType<System['ePlantation']['organization']['detail']>, DetailFormType>(GET_ORGANIZATION_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.organization.detail
})

export const clearStateGetOrganizationDetail = createAction(GET_ORGANIZATION_DETAIL_REQUEST_CLEAR_STATE)

export const getOrganizationPaging = actionThunk<ReturnType<System['ePlantation']['organization']['paging']>, OrganizationPagingParams>(GET_ORGANIZATION_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.organization.paging
})

export const getOrganizationList = actionThunk<ReturnType<System['ePlantation']['organization']['list']>, OrganizationListParams>(GET_ORGANIZATION_LIST_REQUEST, {
  requestFn: System.instance.ePlantation.organization.list
})

export const exportOrganizationsCsv = actionThunk<ReturnType<System['ePlantation']['organization']['exportCsv']>, OrganizationExportParams>(EXPORT_ORGANIZATIONS_REQUEST, {
  requestFn: System.instance.ePlantation.organization.exportCsv
})

export const clearStateExportOrganizationsCsv = createAction(EXPORT_ORGANIZATIONS_CLEAR_STATE)

export const uploadLogoOrganization = actionThunk<ReturnType<System['ePlantation']['organization']['uploadLogo']>, { id: string; file: File }>(UPLOAD_LOGO_ORGANIZATION_REQUEST, {
  requestFn: System.instance.ePlantation.organization.uploadLogo
})

export const clearStateUploadLogoOrganization = createAction(UPLOAD_LOGO_ORGANIZATION_CLEAR_STATE)