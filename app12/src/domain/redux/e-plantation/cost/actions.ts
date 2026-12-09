import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import { CostExportParams, CostFormData, CostListParams, CostPagingParams } from '@app/model/Cost'
import {
  CREATE_COST_CLEAR_STATE,
  CREATE_COST_REQUEST,
  DELETE_COST_CLEAR_STATE,
  DELETE_COST_REQUEST, EXPORT_COST_CLEAR_STATE,
  EXPORT_COST_REQUEST,
  GET_COST_DETAIL_REQUEST,
  GET_COST_LIST_REQUEST,
  GET_COST_PAGING_REQUEST,
  UPDATE_COST_CLEAR_STATE,
  UPDATE_COST_REQUEST
} from '@domain/redux/e-plantation/cost/constants'
import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { createAction } from '@reduxjs/toolkit'

export const createCost = actionThunk<ReturnType<System['ePlantation']['cost']['create']>, CreateFormType<CostFormData>>(CREATE_COST_REQUEST, {
  requestFn: System.instance.ePlantation.cost.create
})

export const clearStateCreateCost = createAction(CREATE_COST_CLEAR_STATE)

export const updateCost = actionThunk<ReturnType<System['ePlantation']['cost']['update']>, UpdateFormType<CostFormData>>(UPDATE_COST_REQUEST, {
  requestFn: System.instance.ePlantation.cost.update
})

export const clearStateUpdateCost = createAction(UPDATE_COST_CLEAR_STATE)

export const deleteCost = actionThunk<ReturnType<System['ePlantation']['cost']['delete']>, DeleteFormType>(DELETE_COST_REQUEST, {
  requestFn: System.instance.ePlantation.cost.delete
})

export const clearStateDeleteCost = createAction(DELETE_COST_CLEAR_STATE)

// export const getCostDetail = actionThunk<ReturnType<System['ePlantation']['cost']['detail']>, DetailFormType>(GET_COST_DETAIL_REQUEST, {
//   requestFn: System.instance.ePlantation.cost.detail
// })

export const getCostPaging = actionThunk<ReturnType<System['ePlantation']['cost']['paging']>, CostPagingParams>(GET_COST_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.cost.paging
})

export const getCostList = actionThunk<ReturnType<System['ePlantation']['cost']['list']>, CostListParams>(GET_COST_LIST_REQUEST, {
  requestFn: System.instance.ePlantation.cost.list
})

export const exportCostsCsv = actionThunk<ReturnType<System['ePlantation']['cost']['exportCsv']>, CostExportParams>(EXPORT_COST_REQUEST, {
  requestFn: System.instance.ePlantation.cost.exportCsv
})

export const clearStateExportCostsCsv = createAction(EXPORT_COST_CLEAR_STATE)