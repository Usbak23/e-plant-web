import { CreateFormType, UpdateFormType, DeleteFormType, DetailFormType } from '@app/model/Base'
import { OfficialReportExportParam, OfficialReportFormData, OfficialReportPagingParams } from '@app/model/OfficialReport'
import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { createAction, createAsyncThunk } from '@reduxjs/toolkit'
import {
  CREATE_OFFICIAL_REPORT_REQUEST,
  CREATE_OFFICIAL_REPORT_CLEAR_STATE,
  UPDATE_OFFICIAL_REPORT_REQUEST,
  UPDATE_OFFICIAL_REPORT_CLEAR_STATE,
  DELETE_OFFICIAL_REPORT_REQUEST,
  DELETE_OFFICIAL_REPORT_CLEAR_STATE,
  DELETE_FILE_OFFICIAL_REPORT_REQUEST,
  DELETE_FILE_OFFICIAL_REPORT_CLEAR_STATE,
  GET_OFFICIAL_REPORT_PAGING_REQUEST,
  GET_OFFICIAL_REPORT_DETAIL_REQUEST,
  EXPORT_OFFICIAL_REPORT_REQUEST,
  EXPORT_OFFICIAL_REPORT_CLEAR_STATE,
  DETAIL_OFFICIAL_REPORT_CLEAR_STATE
} from '@domain/redux/e-plantation/official-report/constants'

type CreateOfficialReportReturnType = ReturnType<System['ePlantation']['OfficalReport']['create']>
export const createOfficialReport = actionThunk<CreateOfficialReportReturnType, CreateFormType<OfficialReportFormData>>(CREATE_OFFICIAL_REPORT_REQUEST, {
  requestFn: System.instance.ePlantation.OfficalReport.create
})

export const clearStateCreateOfficialReport = createAction(CREATE_OFFICIAL_REPORT_CLEAR_STATE)

export const updateOfficialReport = actionThunk<ReturnType<System['ePlantation']['OfficalReport']['update']>, UpdateFormType<OfficialReportFormData>>(UPDATE_OFFICIAL_REPORT_REQUEST, {
  requestFn: System.instance.ePlantation.OfficalReport.update
})

export const clearStateUpdateOfficialReport = createAction(UPDATE_OFFICIAL_REPORT_CLEAR_STATE)

export const deleteOfficialReport = actionThunk<ReturnType<System['ePlantation']['OfficalReport']['delete']>, DeleteFormType>(DELETE_OFFICIAL_REPORT_REQUEST, {
  requestFn: System.instance.ePlantation.OfficalReport.delete
})

export const clearStateDeleteOfficialReport = createAction(DELETE_OFFICIAL_REPORT_CLEAR_STATE)

export const deleteFile = actionThunk<ReturnType<System['ePlantation']['OfficalReport']['deleteFile']>, DeleteFormType>(DELETE_FILE_OFFICIAL_REPORT_REQUEST, {
  requestFn: System.instance.ePlantation.OfficalReport.deleteFile
})

export const clearStateDeleteFile = createAction(DELETE_FILE_OFFICIAL_REPORT_CLEAR_STATE)

export const getOfficialReportPaging = actionThunk<ReturnType<System['ePlantation']['OfficalReport']['paging']>, OfficialReportPagingParams>(GET_OFFICIAL_REPORT_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.OfficalReport.paging
})

export const getOfficialReportDetail = actionThunk<ReturnType<System['ePlantation']['OfficalReport']['detail']>, DetailFormType>(GET_OFFICIAL_REPORT_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.OfficalReport.detail
})

export const clearStateDetailOfficialReport = createAction(DETAIL_OFFICIAL_REPORT_CLEAR_STATE)

export const exportOfficialReportFile = actionThunk<ReturnType<System['ePlantation']['OfficalReport']['exportFile']>, OfficialReportExportParam>(EXPORT_OFFICIAL_REPORT_REQUEST, {
  requestFn: System.instance.ePlantation.OfficalReport.exportFile
})

export const clearStateExportReportFile = createAction(EXPORT_OFFICIAL_REPORT_CLEAR_STATE)