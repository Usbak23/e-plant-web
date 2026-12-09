import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import {
  BkmExportParams,
  BkmFormData,
  BkmListParams,
  BkmPagingParams
} from '@app/model/Bkm'
import {
  CREATE_BKM_CLEAR_STATE,
  CREATE_BKM_REQUEST,
  DELETE_BKM_CLEAR_STATE,
  DELETE_BKM_EMPLOYEE_CLEAR_STATE,
  GET_BKM_PAGING_REQUEST_CLEAR_STATE,
  DELETE_BKM_EMPLOYEE_REQUEST,
  DELETE_BKM_REQUEST,
  EXPORT_BKM_CLEAR_STATE,
  EXPORT_BKM_REQUEST,
  GET_BKM_DETAIL_REQUEST,
  GET_BKM_LIST_REQUEST,
  GET_BKM_PAGING_REQUEST,
  UPDATE_BKM_CLEAR_STATE,
  UPDATE_BKM_REQUEST
} from '@domain/redux/e-plantation/bkm/constants'
import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { createAction } from '@reduxjs/toolkit'

export const createBkm = actionThunk<ReturnType<System['ePlantation']['bkm']['create']>, CreateFormType<BkmFormData>>(CREATE_BKM_REQUEST, {
  requestFn: System.instance.ePlantation.bkm.create
})

export const clearStateCreateBkm = createAction(CREATE_BKM_CLEAR_STATE)

export const updateBkm = actionThunk<ReturnType<System['ePlantation']['bkm']['update']>, UpdateFormType<BkmFormData>>(UPDATE_BKM_REQUEST, {
  requestFn: System.instance.ePlantation.bkm.update
})

export const clearStateUpdateBkm = createAction(UPDATE_BKM_CLEAR_STATE)

export const deleteBkm = actionThunk<ReturnType<System['ePlantation']['bkm']['delete']>, DeleteFormType>(DELETE_BKM_REQUEST, {
  requestFn: System.instance.ePlantation.bkm.delete
})

export const deleteEmployeeBkm = actionThunk<ReturnType<System['ePlantation']['bkm']['deleteEmployeeBkm']>, DeleteFormType>(DELETE_BKM_EMPLOYEE_REQUEST, {
  requestFn: System.instance.ePlantation.bkm.deleteEmployeeBkm
})

export const clearStateDeleteBkm = createAction(DELETE_BKM_CLEAR_STATE)

export const clearStateDeleteEmployeeBkm = createAction(DELETE_BKM_EMPLOYEE_CLEAR_STATE)

export const getBkmDetail = actionThunk<ReturnType<System['ePlantation']['bkm']['detail']>, DetailFormType>(GET_BKM_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.bkm.detail
})

export const getBkmPaging = actionThunk<ReturnType<System['ePlantation']['bkm']['paging']>, BkmPagingParams>(GET_BKM_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.bkm.paging
})

export const clearStateGetBkmPaging = createAction(GET_BKM_PAGING_REQUEST_CLEAR_STATE)

export const getBkmList = actionThunk<ReturnType<System['ePlantation']['bkm']['list']>, BkmListParams>(GET_BKM_LIST_REQUEST, {
  requestFn: System.instance.ePlantation.bkm.list
})

export const exportBkmCsv = actionThunk<ReturnType<System['ePlantation']['bkm']['exportCsv']>, BkmExportParams>(EXPORT_BKM_REQUEST, {
  requestFn: System.instance.ePlantation.bkm.exportCsv
})

export const clearStateExportBkmCsv = createAction(EXPORT_BKM_CLEAR_STATE)



