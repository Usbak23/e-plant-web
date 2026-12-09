import { OfficialReportPaging, OfficialReportType } from "@app/model/OfficialReport";
import { ErrorType, HTTPErrorType } from '@app/model/ResponseType'
import {
  clearStateCreateOfficialReport,
  clearStateDeleteOfficialReport,
  clearStateUpdateOfficialReport,
  createOfficialReport,
  deleteOfficialReport,
  deleteFile,
  clearStateDeleteFile,
  getOfficialReportDetail,
  getOfficialReportPaging,
  updateOfficialReport,
  exportOfficialReportFile,
  clearStateExportReportFile,
  clearStateDetailOfficialReport
} from '@domain/redux/e-plantation/official-report/actions'
import { createResetState } from '@domain/redux/utils/action'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createSlice } from '@reduxjs/toolkit'

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  deleteOfficialReportStatus: makeResponse<any, ErrorType>(),
  deleteFileStatus: makeResponse<any, ErrorType>(),
  officialReportDetail: makeResponse<OfficialReportType, ErrorType>(),
  officialReportPaging: makeResponse<OfficialReportPaging, ErrorType>(),
  exportStatus: makeResponse<any, HTTPErrorType>()
}

export const officialReportSlice = createSlice({
  name: 'officialReport',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // CREATE OFFICIAL REPORT
      .addCase(createOfficialReport.pending, createPending('createStatus'))
      .addCase(createOfficialReport.fulfilled, createFulfilled('createStatus'))
      .addCase(createOfficialReport.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateOfficialReport, createResetState('createStatus'))

      // UPDATE OFFICIAL REPORT
      .addCase(updateOfficialReport.pending, createPending('updateStatus'))
      .addCase(updateOfficialReport.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateOfficialReport.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateOfficialReport, createResetState('updateStatus'))

      // DELETE OFFICIAL REPORT
      .addCase(deleteOfficialReport.pending, createPending('deleteOfficialReportStatus'))
      .addCase(deleteOfficialReport.fulfilled, createFulfilled('deleteOfficialReportStatus'))
      .addCase(deleteOfficialReport.rejected, createRejected('deleteOfficialReportStatus'))
      .addCase(clearStateDeleteOfficialReport, createResetState('deleteOfficialReportStatus'))
      
      // DELETER FILE OFFICIAL REPORT 
      .addCase(deleteFile.pending, createPending('deleteFileStatus'))
      .addCase(deleteFile.fulfilled, createFulfilled('deleteFileStatus'))
      .addCase(deleteFile.rejected, createRejected('deleteFileStatus'))
      .addCase(clearStateDeleteFile, createResetState('deleteFileStatus'))
      
      // PAGING OFFICIAL REPORT 
      .addCase(getOfficialReportPaging.pending, createPending('officialReportPaging'))
      .addCase(getOfficialReportPaging.fulfilled, createFulfilled('officialReportPaging'))
      .addCase(getOfficialReportPaging.rejected, createRejected('officialReportPaging'))
      
      // DETAIL OFFICIAL REPORT 
      .addCase(getOfficialReportDetail.pending, createPending('officialReportDetail'))
      .addCase(getOfficialReportDetail.fulfilled, createFulfilled('officialReportDetail'))
      .addCase(getOfficialReportDetail.rejected, createRejected('officialReportDetail'))
      .addCase(clearStateDetailOfficialReport, createResetState('officialReportDetail'))

      // EXPORT OFFICIAL REPORT 
      .addCase(exportOfficialReportFile.pending, createPending('exportStatus'))
      .addCase(exportOfficialReportFile.fulfilled, createFulfilled('exportStatus'))
      .addCase(exportOfficialReportFile.rejected, createRejected('exportStatus'))
      .addCase(clearStateExportReportFile, createResetState('exportStatus'))
  }
})