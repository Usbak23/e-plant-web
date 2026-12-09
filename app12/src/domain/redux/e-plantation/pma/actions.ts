import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import {
  PmaExportParams,
  PmaFormData,
  PmaListParams,
  PmaPagingParams
} from '@app/model/Pma'

import {
  CREATE_PMA_CLEAR_STATE,
  CREATE_PMA_REQUEST,
  DELETE_PMA_CLEAR_STATE,
  DELETE_PMA_REQUEST,
  DELETE_PMA_EMPLOYEE_CLEAR_STATE,
  DELETE_PMA_EMPLOYEE_REQUEST,
  EXPORT_PMA_CLEAR_STATE,
  EXPORT_PMA_REQUEST,
  GET_PMA_DETAIL_REQUEST,
  GET_PMA_LIST_REQUEST,
  GET_PMA_PAGING_REQUEST,
  GET_PMA_PAGING_REQUEST_CLEAR_STATE,
  UPDATE_PMA_CLEAR_STATE,
  UPDATE_PMA_REQUEST,
} from '@domain/redux/e-plantation/pma/constants'
import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { createAction } from '@reduxjs/toolkit'

export const createPma = actionThunk<ReturnType<System['ePlantation']['pma']['create']>, CreateFormType<PmaFormData>>(CREATE_PMA_REQUEST, {
  requestFn: System.instance.ePlantation.pma.create
})

export const clearStateCreatePma = createAction(CREATE_PMA_CLEAR_STATE)

export const updatePma = actionThunk<ReturnType<System['ePlantation']['pma']['update']>, UpdateFormType<PmaFormData>>(UPDATE_PMA_REQUEST, {
  requestFn: System.instance.ePlantation.pma.update
})

export const clearStateUpdatePma = createAction(UPDATE_PMA_CLEAR_STATE)

export const deletePma = actionThunk<ReturnType<System['ePlantation']['pma']['delete']>, DeleteFormType>(DELETE_PMA_REQUEST, {
  requestFn: System.instance.ePlantation.pma.delete
})

export const deletePmaEmployee = actionThunk<ReturnType<System['ePlantation']['pma']['deleteEmployee']>, DeleteFormType>(DELETE_PMA_EMPLOYEE_REQUEST, {
  requestFn: System.instance.ePlantation.pma.deleteEmployee
})

export const clearStateDeletePma = createAction(DELETE_PMA_CLEAR_STATE)

export const clearStateDeletePmaEmployee = createAction(DELETE_PMA_EMPLOYEE_CLEAR_STATE)

export const getPmaDetail = actionThunk<ReturnType<System['ePlantation']['pma']['detail']>, DetailFormType>(GET_PMA_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.pma.detail
})

export const getPmaPaging = actionThunk<ReturnType<System['ePlantation']['pma']['paging']>, PmaPagingParams>(GET_PMA_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.pma.paging
})

export const clearStatePmaPaging = createAction(GET_PMA_PAGING_REQUEST_CLEAR_STATE)

export const getPmaList = actionThunk<ReturnType<System['ePlantation']['pma']['list']>, PmaListParams>(GET_PMA_LIST_REQUEST, {
  requestFn: System.instance.ePlantation.pma.list
})

export const exportPmaCsv = actionThunk<ReturnType<System['ePlantation']['pma']['exportCsv']>, PmaExportParams>(EXPORT_PMA_REQUEST, {
  requestFn: System.instance.ePlantation.pma.exportCsv
})

export const clearStateExportPmaCsv = createAction(EXPORT_PMA_CLEAR_STATE)


