import { ErrorType } from '@app/model/ResponseType'
import { AttendanceType } from '@app/model/Attendance'
import {
  clearStateCreateAttendance,
  clearStateDeleteAttendance,
  clearStateUpdateAttendance,
  clearStateUploadAttendance,
  clearStateListAttandance,
  createAttendance,
  deleteAttendance,
  getAttendanceList,
  updateAttendance,
  uploadAttendance,
  downloadAttandanceXls,
  clearDownloadAttandanceXls
  // getAttendanceDetail,
  // getAttendancePaging,
} from '@domain/redux/e-plantation/attendance/actions'
import { createResetState } from '@domain/redux/utils/action'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createSlice } from '@reduxjs/toolkit'

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  uploadStatus: makeResponse<any, ErrorType>(),
  deleteStatus: makeResponse<any, ErrorType>(),
  // AttendancesDetail: makeResponse<AttendanceType, ErrorType>(),
  // AttendancesPaging: makeResponse<any, ErrorType>(),
  attendancesList: makeResponse<AttendanceType, ErrorType>(),
  downloadXlsStatus: makeResponse<any, ErrorType>(),
}

export type AttendanceState = typeof initialState

export const attendanceSlice = createSlice({
  name: 'AttendanceSlice',
  initialState: initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder

      // CREATE Attendance 
      .addCase(createAttendance.pending, createPending('createStatus'))
      .addCase(createAttendance.fulfilled, createFulfilled('createStatus'))
      .addCase(createAttendance.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateAttendance, createResetState('createStatus'))

      // UPDATE Attendance
      .addCase(updateAttendance.pending, createPending('updateStatus'))
      .addCase(updateAttendance.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateAttendance.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateAttendance, createResetState('updateStatus'))

      // UPLOAD Attendance
      .addCase(uploadAttendance.pending, createPending('uploadStatus'))
      .addCase(uploadAttendance.fulfilled, createFulfilled('uploadStatus'))
      .addCase(uploadAttendance.rejected, createRejected('uploadStatus'))
      .addCase(clearStateUploadAttendance, createResetState('uploadStatus'))

      // DELETE Attendance
      .addCase(deleteAttendance.pending, createPending('deleteStatus'))
      .addCase(deleteAttendance.fulfilled, createFulfilled('updateStatus'))
      .addCase(deleteAttendance.rejected, createRejected('deleteStatus'))
      .addCase(clearStateDeleteAttendance, createResetState('deleteStatus'))

      // GET Attendance PAGING
      // .addCase(getAttendancePaging.pending, createPending('AttendancesPaging'))
      // .addCase(getAttendancePaging.fulfilled, createFulfilled('AttendancesPaging'))
      // .addCase(getAttendancePaging.rejected, createRejected('AttendancesPaging'))

      // GET Attendance DIVISION
      // .addCase(getAttendanceDetail.pending, createPending('AttendancesDetail'))
      // .addCase(getAttendanceDetail.fulfilled, createFulfilled('AttendancesDetail'))
      // .addCase(getAttendanceDetail.rejected, createRejected('AttendancesDetail'))

      // GET Attendance LIST
      .addCase(getAttendanceList.pending, createPending('attendancesList'))
      .addCase(getAttendanceList.fulfilled, createFulfilled('attendancesList'))
      .addCase(getAttendanceList.rejected, createRejected('attendancesList'))
      .addCase(clearStateListAttandance, createResetState('attendancesList'))

      // DOWNLOAD STATUS
      .addCase(downloadAttandanceXls.pending, createPending('downloadXlsStatus'))
      .addCase(downloadAttandanceXls.fulfilled, createFulfilled('downloadXlsStatus'))
      .addCase(downloadAttandanceXls.rejected, createRejected('downloadXlsStatus'))
      .addCase(clearDownloadAttandanceXls, createResetState('downloadXlsStatus'))
  }
})