import { SubActivityPaging, SubActivityType } from '@app/model/SubActivity'
import { ErrorType, HTTPErrorType } from '@app/model/ResponseType'
import {
  clearStateCreateSubActivity,
  clearStateDeleteSubActivity,
  clearStateDownloadTemplateSubActivity,
  clearStateExportSubActivitysCsv,
  clearStateImportSubActivity,
  clearStateUpdateSubActivity,
  createSubActivity,
  deleteSubActivity,
  downloadTemplateSubActivity,
  exportSubActivitiesCsv,
  // getSubActivityDetail,
  getSubActivityList,
  getSubActivityPaging,
  importSubActivity,
  updateSubActivity
} from '@domain/redux/e-plantation/sub-activity/actions'
import { createResetState } from '@domain/redux/utils/action'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createSlice } from '@reduxjs/toolkit'

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  deleteStatus: makeResponse<any, HTTPErrorType>(),
  // subActivityDetail: makeResponse<SubActivityType, HTTPErrorType>(),
  subActivitiesPaging: makeResponse<SubActivityPaging, HTTPErrorType>(),
  subActivityList: makeResponse<SubActivityType[], ErrorType>(),
  exportCsvStatus: makeResponse<any, HTTPErrorType>(),
  importStatus: makeResponse<any, HTTPErrorType>(),
  downloadTemplateStatus: makeResponse<any, HTTPErrorType>()
}

export type SubActivityState = typeof initialState

export const subActivitySlice = createSlice({
  name: 'subActivitySlice',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // CREATE SUBACTIVITY
      .addCase(createSubActivity.pending, createPending('createStatus'))
      .addCase(createSubActivity.fulfilled, createFulfilled('createStatus'))
      .addCase(createSubActivity.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateSubActivity, createResetState('createStatus'))

      // UPDATE SUBACTIVITY
      .addCase(updateSubActivity.pending, createPending('updateStatus'))
      .addCase(updateSubActivity.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateSubActivity.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateSubActivity, createResetState('updateStatus'))

      // DELETE SUBACTIVITY
      .addCase(deleteSubActivity.pending, createPending('deleteStatus'))
      .addCase(deleteSubActivity.fulfilled, createFulfilled('deleteStatus'))
      .addCase(deleteSubActivity.rejected, createRejected('deleteStatus'))
      .addCase(clearStateDeleteSubActivity, createResetState('deleteStatus'))

      // GET SUBACTIVITY DETAIL
      // .addCase(getSubActivityDetail.pending, createPending('SubActivityDetail'))
      // .addCase(getSubActivityDetail.fulfilled, createFulfilled('SubActivityDetail'))
      // .addCase(getSubActivityDetail.rejected, createRejected('SubActivityDetail'))

      // GET SUBACTIVITY PAGING
      .addCase(getSubActivityPaging.pending, createPending('subActivitiesPaging'))
      .addCase(getSubActivityPaging.fulfilled, createFulfilled('subActivitiesPaging'))
      .addCase(getSubActivityPaging.rejected, createRejected('subActivitiesPaging'))

      // GET SUBACTIVITY LIST
      .addCase(getSubActivityList.pending, createPending('subActivityList'))
      .addCase(getSubActivityList.fulfilled, createFulfilled('subActivityList'))
      .addCase(getSubActivityList.rejected, createRejected('subActivityList'))

      // EXPORT STATUS
      .addCase(exportSubActivitiesCsv.pending, createPending('exportCsvStatus'))
      .addCase(exportSubActivitiesCsv.fulfilled, createFulfilled('exportCsvStatus'))
      .addCase(exportSubActivitiesCsv.rejected, createRejected('exportCsvStatus'))
      .addCase(clearStateExportSubActivitysCsv, createResetState('exportCsvStatus'))

      // IMPORT STATUS
      .addCase(importSubActivity.pending, createPending('importStatus'))
      .addCase(importSubActivity.fulfilled, createFulfilled('importStatus'))
      .addCase(importSubActivity.rejected, createRejected('importStatus'))
      .addCase(clearStateImportSubActivity, createResetState('importStatus'))

      // DOWNLOAD TEMPLATE STATUS
      .addCase(downloadTemplateSubActivity.pending, createPending('downloadTemplateStatus'))
      .addCase(downloadTemplateSubActivity.fulfilled, createFulfilled('downloadTemplateStatus'))
      .addCase(downloadTemplateSubActivity.rejected, createRejected('downloadTemplateStatus'))
      .addCase(clearStateDownloadTemplateSubActivity, createResetState('downloadTemplateStatus'))
  }
})