import { OrganizationPaging, OrganizationType } from '@app/model/Organization'
import { ErrorType, HTTPErrorType } from '@app/model/ResponseType'
import {
  clearStateCreateOrganization,
  clearStateDeleteOrganization, clearStateExportOrganizationsCsv,
  clearStateUpdateOrganization,
  createOrganization,
  deleteOrganization,
  exportOrganizationsCsv,
  getOrganizationDetail,
  getOrganizationList,
  getOrganizationPaging,
  updateOrganization,
  clearStateGetOrganizationDetail,
  uploadLogoOrganization,
  clearStateUploadLogoOrganization
} from '@domain/redux/e-plantation/organization/actions'
import { createResetState } from '@domain/redux/utils/action'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createSlice } from '@reduxjs/toolkit'

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  deleteStatus: makeResponse<any, ErrorType>(),
  uploadLogoStatus: makeResponse<any, ErrorType>(),
  organizationDetail: makeResponse<OrganizationType, ErrorType>(),
  organizationsPaging: makeResponse<OrganizationPaging, ErrorType>(),
  organizationsList: makeResponse<OrganizationType[], ErrorType>(),
  exportCsvStatus: makeResponse<any, HTTPErrorType>()
}

export type OrganizationState = typeof initialState

export const organizationSlice = createSlice({
  name: 'organizationSlice',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // CREATE ORGANIZATION
      .addCase(createOrganization.pending, createPending('createStatus'))
      .addCase(createOrganization.fulfilled, createFulfilled('createStatus'))
      .addCase(createOrganization.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateOrganization, createResetState('createStatus'))

      // UPDATE ORGANIZATION
      .addCase(updateOrganization.pending, createPending('updateStatus'))
      .addCase(updateOrganization.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateOrganization.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateOrganization, createResetState('updateStatus'))

      // DELETE ORGANIZATION
      .addCase(deleteOrganization.pending, createPending('deleteStatus'))
      .addCase(deleteOrganization.fulfilled, createFulfilled('deleteStatus'))
      .addCase(deleteOrganization.rejected, createRejected('deleteStatus'))
      .addCase(clearStateDeleteOrganization, createResetState('deleteStatus'))

      // GET ORGANIZATION DETAIL
      .addCase(getOrganizationDetail.pending, createPending('organizationDetail'))
      .addCase(getOrganizationDetail.fulfilled, createFulfilled('organizationDetail'))
      .addCase(getOrganizationDetail.rejected, createRejected('organizationDetail'))
      .addCase(clearStateGetOrganizationDetail, createResetState('organizationDetail'))

      // GET ORGANIZATION PAGING
      .addCase(getOrganizationPaging.pending, createPending('organizationsPaging'))
      .addCase(getOrganizationPaging.fulfilled, createFulfilled('organizationsPaging'))
      .addCase(getOrganizationPaging.rejected, createRejected('organizationsPaging'))

      // GET ORGANIZATION LIST
      .addCase(getOrganizationList.pending, createPending('organizationsList'))
      .addCase(getOrganizationList.fulfilled, createFulfilled('organizationsList'))
      .addCase(getOrganizationList.rejected, createRejected('organizationsList'))

      // EXPORT STATUS
      .addCase(exportOrganizationsCsv.pending, createPending('exportCsvStatus'))
      .addCase(exportOrganizationsCsv.fulfilled, createFulfilled('exportCsvStatus'))
      .addCase(exportOrganizationsCsv.rejected, createRejected('exportCsvStatus'))
      .addCase(clearStateExportOrganizationsCsv, createResetState('exportCsvStatus'))

      // UPLOAD LOGO
      .addCase(uploadLogoOrganization.pending, createPending('uploadLogoStatus'))
      .addCase(uploadLogoOrganization.fulfilled, createFulfilled('uploadLogoStatus'))
      .addCase(uploadLogoOrganization.rejected, createRejected('uploadLogoStatus'))
      .addCase(clearStateUploadLogoOrganization, createResetState('uploadLogoStatus'))
  }
})