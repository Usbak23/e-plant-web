import { CreateFormType, UpdateFormType, DeleteFormType, DetailFormType } from '@app/model/Base'
import { RkhTakeCareExportParams, RkhTakeCareFormData, RkhTakeCareListParams, RkhTakeCarePagingParams } from '@app/model/RkhTakeCare'

import {
  CREATE_RKH_TAKECARE_CLEAR_STATE,
  CREATE_RKH_TAKECARE_REQUEST,
  GET_RKH_TAKECARE_PAGING_REQUEST,
  UPDATE_RKH_TAKECARE_CLEAR_STATE,
  UPDATE_RKH_TAKECARE_REQUEST,
  DELETE_RKH_TAKECARE_REQUEST,
  DELETE_RKH_TAKECARE_CLEAR_STATE,
  GET_RKH_TAKECARE_DETAIL_REQUEST,
  GET_RKH_TAKECARE_LIST_REQUEST,
  EXPORT_RKH_TAKECARE_CLEAR_STATE,
  EXPORT_RKH_TAKECARE_REQUEST,
  DELETE_RKH_TAKECARE_GET_CLEAR_STATE
} from '@domain/redux/e-plantation/rkhTakeCare/constants'


import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { createAction, createAsyncThunk } from '@reduxjs/toolkit'

type CreateRKHTakeCareReturnType = ReturnType<System['ePlantation']['rkhTakeCare']['create']>
export const createRKHTakeCare = actionThunk<CreateRKHTakeCareReturnType, CreateFormType<RkhTakeCareFormData>>(CREATE_RKH_TAKECARE_REQUEST, {
  requestFn: System.instance.ePlantation.rkhTakeCare.create
})

export const clearStateCreateRKHTakeCare = createAction(CREATE_RKH_TAKECARE_CLEAR_STATE)

export const updateRKHTakeCare = actionThunk<ReturnType<System['ePlantation']['rkhTakeCare']['update']>, UpdateFormType<RkhTakeCareFormData>>(UPDATE_RKH_TAKECARE_REQUEST, {
  requestFn: System.instance.ePlantation.rkhTakeCare.update
})

export const clearStateUpdateRKHTakeCare = createAction(UPDATE_RKH_TAKECARE_CLEAR_STATE)

export const deleteRKHTakeCare = actionThunk<ReturnType<System['ePlantation']['rkhTakeCare']['delete']>, DeleteFormType>(DELETE_RKH_TAKECARE_REQUEST, {
  requestFn: System.instance.ePlantation.rkhTakeCare.delete
})

export const clearStateDeleteRKHTakeCare = createAction(DELETE_RKH_TAKECARE_CLEAR_STATE)

export const getRKHTakeCareDetail = actionThunk<ReturnType<System['ePlantation']['rkhTakeCare']['detail']>, DetailFormType>(GET_RKH_TAKECARE_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.rkhTakeCare.detail
})

export const clearStateGetRKHTakeCareDetail = createAction(DELETE_RKH_TAKECARE_GET_CLEAR_STATE)

export const getRKHTakeCarePaging = actionThunk<ReturnType<System['ePlantation']['rkhTakeCare']['paging']>, RkhTakeCarePagingParams>(GET_RKH_TAKECARE_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.rkhTakeCare.paging
})

export const getRKHTakeCareList = actionThunk<ReturnType<System['ePlantation']['rkhTakeCare']['list']>, RkhTakeCareListParams>(GET_RKH_TAKECARE_LIST_REQUEST, {
  requestFn: System.instance.ePlantation.rkhTakeCare.list
})


export const exportRKHTakeCareCsv = actionThunk<ReturnType<System['ePlantation']['rkhTakeCare']['exportCsv']>, RkhTakeCareExportParams>(EXPORT_RKH_TAKECARE_REQUEST, {
  requestFn: System.instance.ePlantation.rkhTakeCare.exportCsv
})

export const clearStateExportRKHTakeCareCsv = createAction(EXPORT_RKH_TAKECARE_CLEAR_STATE)