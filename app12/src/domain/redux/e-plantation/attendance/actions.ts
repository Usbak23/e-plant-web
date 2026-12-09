import { CreateFormType, UpdateFormType, DeleteFormType, DetailFormType } from '@app/model/Base'
import { AttendanceFormData, AttendancePagingParams, AttendanceListParams, AttendanceFormDataUpload } from '@app/model/Attendance'
import {
  CREATE_ATTENDANCE_CLEAR_STATE,
  CREATE_ATTENDANCE_REQUEST,
  DOWNLOAD_TEMPLATE_ATTENDANCE_CLEAR_STATE,
  DOWNLOAD_TEMPLATE_ATTENDANCE_REQUEST,
  // GET_ATTENDANCE_PAGING_REQUEST,
  UPDATE_ATTENDANCE_CLEAR_STATE,
  DELETE_ATTENDANCE_REQUEST,
  UPDATE_ATTENDANCE_REQUEST,
  DELETE_ATTENDANCE_CLEAR_STATE,
  // GET_ATTENDANCE_DETAIL_REQUEST,
  GET_ATTENDANCE_LIST_REQUEST,
  UPLOAD_ATTENDANCE_CLEAR_STATE,
  UPLOAD_ATTENDANCE_REQUEST,
  DELETE_ATTENDANCE_LIST_REQUEST
} from '@domain/redux/e-plantation/attendance/constants'
import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { createAction, createAsyncThunk } from '@reduxjs/toolkit'

type CreateAttendanceReturnType = ReturnType<System['ePlantation']['attendance']['create']>
export const createAttendance = actionThunk<CreateAttendanceReturnType, CreateFormType<AttendanceFormData>>(CREATE_ATTENDANCE_REQUEST, {
  requestFn: System.instance.ePlantation.attendance.create
})

export const clearStateCreateAttendance = createAction(CREATE_ATTENDANCE_CLEAR_STATE)

export const updateAttendance = actionThunk<ReturnType<System['ePlantation']['attendance']['update']>, UpdateFormType<AttendanceFormData>>(UPDATE_ATTENDANCE_REQUEST, {
  requestFn: System.instance.ePlantation.attendance.update
})

export const clearStateUpdateAttendance = createAction(UPDATE_ATTENDANCE_CLEAR_STATE)

export const uploadAttendance = actionThunk<ReturnType<System['ePlantation']['attendance']['upload']>, CreateFormType<AttendanceFormDataUpload>>(UPLOAD_ATTENDANCE_REQUEST, {
  requestFn: System.instance.ePlantation.attendance.uploadAttendance
})

export const clearStateUploadAttendance = createAction(UPLOAD_ATTENDANCE_CLEAR_STATE)

export const deleteAttendance = actionThunk<ReturnType<System['ePlantation']['attendance']['delete']>, DeleteFormType>(DELETE_ATTENDANCE_REQUEST, {
  requestFn: System.instance.ePlantation.attendance.delete
})

export const clearStateDeleteAttendance = createAction(DELETE_ATTENDANCE_CLEAR_STATE)

// export const getAttendanceDetail = actionThunk<ReturnType<System['ePlantation']['attendance']['detail']>, DetailFormType>(GET_ATTENDANCE_DETAIL_REQUEST, {
//   requestFn: System.instance.ePlantation.attendance.detail
// })

// export const getAttendancePaging = actionThunk<ReturnType<System['ePlantation']['attendance']['paging']>, AttendancePagingParams>(GET_ATTENDANCE_PAGING_REQUEST, {
//   requestFn: System.instance.ePlantation.attendance.paging
// })

export const getAttendanceList = actionThunk<ReturnType<System['ePlantation']['attendance']['list']>, AttendanceListParams>(GET_ATTENDANCE_LIST_REQUEST, {
  requestFn: System.instance.ePlantation.attendance.list
})

export const clearStateListAttandance = createAction(DELETE_ATTENDANCE_LIST_REQUEST)

export const downloadAttandanceXls = actionThunk<ReturnType<System['ePlantation']['attendance']['downloadXls']>, any>(DOWNLOAD_TEMPLATE_ATTENDANCE_REQUEST, { 
  requestFn: System.instance.ePlantation.attendance?.downloadXls
})

export const clearDownloadAttandanceXls = createAction(DOWNLOAD_TEMPLATE_ATTENDANCE_CLEAR_STATE)