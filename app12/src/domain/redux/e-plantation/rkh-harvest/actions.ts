import { CreateFormType, UpdateFormType, DeleteFormType, DetailFormType } from '@app/model/Base'
import { RkhHarvestExportParams, RkhHarvestFormData, RkhHarvestPagingParams } from '@app/model/RkhHarvest'

import {
  CREATE_RKHHARVEST_CLEAR_STATE,
  CREATE_RKHHARVEST_REQUEST,
  GET_RKHHARVEST_PAGING_REQUEST,
  UPDATE_RKHHARVEST_CLEAR_STATE,
  UPDATE_RKHHARVEST_REQUEST,
  DELETE_RKHHARVEST_CLEAR_STATE,
  DELETE_RKHHARVEST_REQUEST,
  GET_RKHHARVEST_DETAIL_REQUEST,
  EXPORT_RKHHARVEST_CLEAR_STATE,
  EXPORT_RKHHARVEST_REQUEST,
} from '@domain/redux/e-plantation/rkh-harvest/constants'


import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { createAction, createAsyncThunk } from '@reduxjs/toolkit'

type CreateRKHHARVESTReturnType = ReturnType<System['ePlantation']['rkhHarvest']['create']>
export const createRKHHarvest = actionThunk<CreateRKHHARVESTReturnType, CreateFormType<RkhHarvestFormData>>(CREATE_RKHHARVEST_REQUEST, {
  requestFn: System.instance.ePlantation.rkhHarvest.create
})

export const clearStateCreateRKHHarvest = createAction(CREATE_RKHHARVEST_CLEAR_STATE)

export const updateRKHHarvest = actionThunk<ReturnType<System['ePlantation']['rkhHarvest']['update']>, UpdateFormType<RkhHarvestFormData>>(UPDATE_RKHHARVEST_REQUEST, {
  requestFn: System.instance.ePlantation.rkhHarvest.update
})

export const clearStateUpdateRKHHarvest = createAction(UPDATE_RKHHARVEST_CLEAR_STATE)

// export const deleteRKHHARVEST = actionThunk<ReturnType<System['ePlantation']['rkhharvest']['delete']>, DeleteFormType>(DELETE_RKHHARVEST_REQUEST, {
//   requestFn: System.instance.ePlantation.rkhHarvest.delete
// })

// export const clearStateDeleteRKHHARVEST = createAction(DELETE_RKHHARVEST_CLEAR_STATE)

export const getRKHHarvestDetail = actionThunk<ReturnType<System['ePlantation']['rkhHarvest']['detail']>, DetailFormType>(GET_RKHHARVEST_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.rkhHarvest.detail
})

export const getRKHHarvestPaging = actionThunk<ReturnType<System['ePlantation']['rkhHarvest']['paging']>, RkhHarvestPagingParams>(GET_RKHHARVEST_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.rkhHarvest.paging
})

export const exportRKHHarvestCsv = actionThunk<ReturnType<System['ePlantation']['rkhHarvest']['exportCsv']>, RkhHarvestExportParams>(EXPORT_RKHHARVEST_REQUEST, {
  requestFn: System.instance.ePlantation.rkhHarvest.exportCsv
})

export const clearStateExportRKHHarvestCsv = createAction(EXPORT_RKHHARVEST_CLEAR_STATE)