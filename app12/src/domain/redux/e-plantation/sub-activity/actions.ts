import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import { SubActivityExportParams, SubActivityFormData, SubActivityListParams, SubActivityPagingParams } from '@app/model/SubActivity'
import {
  CREATE_SUBACTIVITY_CLEAR_STATE,
  CREATE_SUBACTIVITY_REQUEST,
  DELETE_SUBACTIVITY_CLEAR_STATE,
  DELETE_SUBACTIVITY_REQUEST, 
  DOWNLOAD_TEMPLATE_SUBACTIVITY_CLEAR_STATE,
  DOWNLOAD_TEMPLATE_SUBACTIVITY_REQUEST,
  EXPORT_SUBACTIVITY_CLEAR_STATE,
  EXPORT_SUBACTIVITY_REQUEST,
  GET_SUBACTIVITY_DETAIL_REQUEST,
  GET_SUBACTIVITY_LIST_REQUEST,
  GET_SUBACTIVITY_PAGING_REQUEST,
  IMPORT_SUBACTIVITY_CLEAR_STATE,
  IMPORT_SUBACTIVITY_REQUEST,
  UPDATE_SUBACTIVITY_CLEAR_STATE,
  UPDATE_SUBACTIVITY_REQUEST
} from '@domain/redux/e-plantation/sub-activity/constants'
import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { createAction } from '@reduxjs/toolkit'

export const createSubActivity = actionThunk<ReturnType<System['ePlantation']['subActivity']['create']>, CreateFormType<SubActivityFormData>>(CREATE_SUBACTIVITY_REQUEST, {
  requestFn: System.instance.ePlantation.subActivity.create
})

export const clearStateCreateSubActivity = createAction(CREATE_SUBACTIVITY_CLEAR_STATE)

export const updateSubActivity = actionThunk<ReturnType<System['ePlantation']['subActivity']['update']>, UpdateFormType<SubActivityFormData>>(UPDATE_SUBACTIVITY_REQUEST, {
  requestFn: System.instance.ePlantation.subActivity.update
})

export const clearStateUpdateSubActivity = createAction(UPDATE_SUBACTIVITY_CLEAR_STATE)

export const deleteSubActivity = actionThunk<ReturnType<System['ePlantation']['subActivity']['delete']>, DeleteFormType>(DELETE_SUBACTIVITY_REQUEST, {
  requestFn: System.instance.ePlantation.subActivity.delete
})

export const clearStateDeleteSubActivity = createAction(DELETE_SUBACTIVITY_CLEAR_STATE)

// export const getSubActivityDetail = actionThunk<ReturnType<System['ePlantation']['subActivity']['detail']>, DetailFormType>(GET_SUBACTIVITY_DETAIL_REQUEST, {
//   requestFn: System.instance.ePlantation.subActivity.detail
// })

export const getSubActivityPaging = actionThunk<ReturnType<System['ePlantation']['subActivity']['paging']>, SubActivityPagingParams>(GET_SUBACTIVITY_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.subActivity.paging
})

export const getSubActivityList = actionThunk<ReturnType<System['ePlantation']['subActivity']['list']>, SubActivityListParams>(GET_SUBACTIVITY_LIST_REQUEST, {
  requestFn: System.instance.ePlantation.subActivity.list
})

export const exportSubActivitiesCsv = actionThunk<ReturnType<System['ePlantation']['subActivity']['exportCsv']>, SubActivityExportParams>(EXPORT_SUBACTIVITY_REQUEST, {
  requestFn: System.instance.ePlantation.subActivity.exportCsv
})

export const clearStateExportSubActivitysCsv = createAction(EXPORT_SUBACTIVITY_CLEAR_STATE)

export const importSubActivity = actionThunk<ReturnType<System['ePlantation']['subActivity']['import']>, { file: File }>(IMPORT_SUBACTIVITY_REQUEST, {
  requestFn: System.instance.ePlantation.subActivity.import
})

export const clearStateImportSubActivity = createAction(IMPORT_SUBACTIVITY_CLEAR_STATE)

export const downloadTemplateSubActivity = actionThunk<ReturnType<System['ePlantation']['subActivity']['downloadTemplate']>, {}>(DOWNLOAD_TEMPLATE_SUBACTIVITY_REQUEST, {
  requestFn: System.instance.ePlantation.subActivity.downloadTemplate
})

export const clearStateDownloadTemplateSubActivity = createAction(DOWNLOAD_TEMPLATE_SUBACTIVITY_CLEAR_STATE)