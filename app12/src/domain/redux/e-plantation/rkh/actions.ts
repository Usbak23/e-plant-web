import { CreateFormType, UpdateFormType, DeleteFormType, DetailFormType, DetailRKhFormType } from '@app/model/Base'
import { RkhBlockList, RkhBlockListParams, RkhNormSubActivity, RkhExportDetailParams, RkhExportParams, RkhFormData, RkhListNormSubActivity, RkhPagingParams } from '@app/model/Rkh'

import {
  CREATE_RKH_CLEAR_STATE,
  CREATE_RKH_REQUEST,
  GET_RKH_PAGING_REQUEST,
  UPDATE_RKH_CLEAR_STATE,
  UPDATE_RKH_REQUEST,
  DELETE_RKH_CLEAR_STATE,
  DELETE_RKH_REQUEST,
  GET_RKH_DETAIL_REQUEST,
  EXPORT_RKH_CLEAR_STATE,
  EXPORT_RKH_REQUEST,
  GET_RKH_BLOCK_REQUEST,
  EXPORT_RKH_DETAIL_CLEAR_STATE,
  EXPORT_RKH_DETAIL_REQUEST,
  GET_RKH_LIST_NORM_SUBACTIVITY,
} from '@domain/redux/e-plantation/rkh/constants'


import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { createAction, createAsyncThunk } from '@reduxjs/toolkit'

type CreateRKHReturnType = ReturnType<System['ePlantation']['rkh']['create']>
export const createRKH = actionThunk<CreateRKHReturnType, CreateFormType<RkhFormData>>(CREATE_RKH_REQUEST, {
  requestFn: System.instance.ePlantation.rkh.create
})

export const clearStateCreateRKH = createAction(CREATE_RKH_CLEAR_STATE)

export const updateRKH = actionThunk<ReturnType<System['ePlantation']['rkh']['update']>, UpdateFormType<RkhFormData>>(UPDATE_RKH_REQUEST, {
  requestFn: System.instance.ePlantation.rkh.update
})

export const clearStateUpdateRKH = createAction(UPDATE_RKH_CLEAR_STATE)

export const deleteRKH = actionThunk<ReturnType<System['ePlantation']['rkh']['delete']>, DeleteFormType>(DELETE_RKH_REQUEST, {
  requestFn: System.instance.ePlantation.rkh.delete
})

export const clearStateDeleteRKH = createAction(DELETE_RKH_CLEAR_STATE)

export const getRKHDetail = actionThunk<ReturnType<System['ePlantation']['rkh']['detail']>, DetailFormType>(GET_RKH_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.rkh.detail
})

export const getRKHPaging = actionThunk<ReturnType<System['ePlantation']['rkh']['paging']>, RkhPagingParams>(GET_RKH_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.rkh.paging
})


export const getRkhBlockList = actionThunk<ReturnType<System['ePlantation']['rkh']['list']>, RkhBlockListParams>(GET_RKH_BLOCK_REQUEST, {
  requestFn: System.instance.ePlantation.rkh.list
})


export const getRkhListNormSubActivity = actionThunk<ReturnType<System['ePlantation']['rkh']['listNormSubActivity']>, RkhNormSubActivity>(GET_RKH_LIST_NORM_SUBACTIVITY, {
  requestFn: System.instance.ePlantation.rkh.listNormSubActivity
})
export const exportRKHCsv = actionThunk<ReturnType<System['ePlantation']['rkh']['exportCsv']>, RkhExportParams>(EXPORT_RKH_REQUEST, {
  requestFn: System.instance.ePlantation.rkh.exportCsv
})

export const clearStateExportRKHCsv = createAction(EXPORT_RKH_CLEAR_STATE)

export const exportDetailRKHCsv = actionThunk<ReturnType<System['ePlantation']['rkh']['exportDetailCsv']>, RkhExportDetailParams>(EXPORT_RKH_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.rkh.exportDetailCsv
})

export const clearStateExportDetailRKHCsv = createAction(EXPORT_RKH_DETAIL_CLEAR_STATE)