import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import {
  RKBExportParams,
  RKBFormData,
  RKBDetailType,
  RKBPagingParams,
  RKBDetailParam,
  RKBSummaryParams
} from '@app/model/RKB'
import {
  CREATE_RKB_CLEAR_STATE,
  CREATE_RKB_REQUEST,
  DELETE_RKB_CLEAR_STATE,
  DELETE_RKB_REQUEST,
  EXPORT_RKBS_CLEAR_STATE,
  EXPORT_RKBS_REQUEST,
  GET_RKB_DETAIL_REQUEST,
  GET_RKB_PAGING_REQUEST,
  UPDATE_RKB_CLEAR_STATE,
  UPDATE_RKB_REQUEST,
  GET_RKB_CLEAR_PAGING_REQUEST,
  GET_RKB_SUMMARY_REQUEST_CLEAR
} from '@app/domain/redux/e-plantation/rkb/constants'
import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { createAction } from '@reduxjs/toolkit'
import { GET_RKT_SUMMARY_REQUEST } from '../rkt/constants'

export const createRKB = actionThunk<ReturnType<System['ePlantation']['rkb']['create']>, CreateFormType<RKBFormData>>(CREATE_RKB_REQUEST, {
  requestFn: System.instance.ePlantation.rkb.create
})

export const clearStateCreateRKB = createAction(CREATE_RKB_CLEAR_STATE)

export const updateRKB = actionThunk<ReturnType<System['ePlantation']['rkb']['update']>, UpdateFormType<RKBFormData>>(UPDATE_RKB_REQUEST, {
  requestFn: System.instance.ePlantation.rkb.update
})

export const clearStateUpdateRKB = createAction(UPDATE_RKB_CLEAR_STATE)

export const deleteRKB = actionThunk<ReturnType<System['ePlantation']['rkb']['delete']>, RKBDetailParam>(DELETE_RKB_REQUEST, {
  requestFn: System.instance.ePlantation.rkb.delete
})

export const clearStateDeleteRKB = createAction(DELETE_RKB_CLEAR_STATE)

export const getRKBDetail = actionThunk<ReturnType<System['ePlantation']['rkb']['detail']>, RKBDetailParam>(GET_RKB_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.rkb.detail
})

export const getRKBSummary = actionThunk<ReturnType<System['ePlantation']['rkb']['summary']>, RKBSummaryParams>(GET_RKT_SUMMARY_REQUEST, {
  requestFn: System.instance.ePlantation.rkb.summary
})

export const clearStateCreateRKBSummary = createAction(GET_RKB_SUMMARY_REQUEST_CLEAR)


export const getRKBPaging = actionThunk<ReturnType<System['ePlantation']['rkb']['paging']>, RKBPagingParams>(GET_RKB_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.rkb.paging
})

export const clearStateGetRKBPaging = createAction(GET_RKB_CLEAR_PAGING_REQUEST)


export const exportRKBXls = actionThunk<ReturnType<System['ePlantation']['rkb']['exportRKBXls']>, RKBExportParams>(EXPORT_RKBS_REQUEST, {
  requestFn: System.instance.ePlantation.rkb.exportRKBXls
})

export const clearStateExportRKBsXls = createAction(EXPORT_RKBS_CLEAR_STATE)