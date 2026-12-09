import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import {
  BkmTakeCareExportParams,
  BkmTakeCareFormData,
  BkmTakeCareFormEditData,
  BkmTakeCarePagingParams
} from '@app/model/BkmTakeCare'
import {
  CREATE_BKM_TAKE_CARE_CLEAR_STATE,
  CREATE_BKM_TAKE_CARE_REQUEST,
  GET_BKM_TAKE_CARE_PAGING_REQUEST_CLEAR_STATE,
  DELETE_BKM_TAKE_CARE_CLEAR_STATE,
  DELETE_BKM_TAKE_CARE_REQUEST,
  EXPORT_BKM_TAKE_CARES_CLEAR_STATE,
  EXPORT_BKM_TAKE_CARES_REQUEST,
  GET_BKM_TAKE_CARE_DETAIL_REQUEST,
  GET_BKM_TAKE_CARE_PAGING_REQUEST,
  UPDATE_BKM_TAKE_CARE_CLEAR_STATE,
  UPDATE_BKM_TAKE_CARE_REQUEST,
} from '@app/domain/redux/e-plantation/bkm-take-care/constants'
import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { createAction } from '@reduxjs/toolkit'

export const createBkmTakeCare = actionThunk<ReturnType<System['ePlantation']['bkmTakeCare']['create']>, CreateFormType<BkmTakeCareFormData>>(CREATE_BKM_TAKE_CARE_REQUEST, {
  requestFn: System.instance.ePlantation.bkmTakeCare.create
})

export const clearStateCreateBkmTakeCare = createAction(CREATE_BKM_TAKE_CARE_CLEAR_STATE)

export const updateBkmTakeCare = actionThunk<ReturnType<System['ePlantation']['bkmTakeCare']['update']>, UpdateFormType<BkmTakeCareFormEditData>>(UPDATE_BKM_TAKE_CARE_REQUEST, {
  requestFn: System.instance.ePlantation.bkmTakeCare.update
})

export const clearStateUpdateBkmTakeCare = createAction(UPDATE_BKM_TAKE_CARE_CLEAR_STATE)

export const deleteBkmTakeCare = actionThunk<ReturnType<System['ePlantation']['bkmTakeCare']['delete']>, DeleteFormType>(DELETE_BKM_TAKE_CARE_REQUEST, {
  requestFn: System.instance.ePlantation.bkmTakeCare.delete
})

export const clearStateDeleteBkmTakeCare = createAction(DELETE_BKM_TAKE_CARE_CLEAR_STATE)

export const getBkmTakeCareDetail = actionThunk<ReturnType<System['ePlantation']['bkmTakeCare']['detail']>, DetailFormType>(GET_BKM_TAKE_CARE_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.bkmTakeCare.detail
})

export const getBkmTakeCarePaging = actionThunk<ReturnType<System['ePlantation']['bkmTakeCare']['paging']>, BkmTakeCarePagingParams>(GET_BKM_TAKE_CARE_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.bkmTakeCare.paging
})

export const clearStateGetBKMTakeCarePaging = createAction(GET_BKM_TAKE_CARE_PAGING_REQUEST_CLEAR_STATE)

export const exportBkmTakeCaresCsv = actionThunk<ReturnType<System['ePlantation']['bkmTakeCare']['exportCsv']>, BkmTakeCareExportParams>(EXPORT_BKM_TAKE_CARES_REQUEST, {
  requestFn: System.instance.ePlantation.bkmTakeCare.exportCsv
})

export const clearStateExportBkmTakeCaresCsv = createAction(EXPORT_BKM_TAKE_CARES_CLEAR_STATE)

