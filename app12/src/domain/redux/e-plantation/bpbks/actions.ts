import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import {
  BPBPKSFormDataUpdate,
  BPBKSEXportParams,
  BPBKSListParams,
  BPBKSPagingParams,
  BPBKSFormData,
} from '@app/model/Bpbks'

import {
  CREATE_BPBKS_CLEAR_STATE,
  CREATE_BPBKS_REQUEST,
  DELETE_BPBKS_CLEAR_STATE,
  DELETE_BPBKS_REQUEST,
  EXPORT_BPBKSS_CLEAR_STATE,
  EXPORT_BPBKSS_REQUEST,
  GET_BPBKS_LIST_REQUEST,
  GET_BPBKS_PAGING_REQUEST,
  UPDATE_BPBKS_CLEAR_STATE,
  UPDATE_BPBKS_REQUEST,
  GET_BPBKS_PAGING_CLEAR_STATE,
  SCAN_QR_BPBKS_REQUEST,
  SCAN_QR_BPBKS_CLEAR_STATE,
} from '@app/domain/redux/e-plantation/bpbks/constants'
import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { createAction } from '@reduxjs/toolkit'

export const createBPBKS = actionThunk<ReturnType<System['ePlantation']['bpbks']['create']>, CreateFormType<BPBKSFormData>>(CREATE_BPBKS_REQUEST, {
  requestFn: System.instance.ePlantation.bpbks.create
})

export const clearStateCreateBPBKS = createAction(CREATE_BPBKS_CLEAR_STATE)

export const updateBPBKS = actionThunk<ReturnType<System['ePlantation']['bpbks']['update']>, UpdateFormType<BPBPKSFormDataUpdate>>(UPDATE_BPBKS_REQUEST, {
  requestFn: System.instance.ePlantation.bpbks.update
})

export const clearStateUpdateBPBKS = createAction(UPDATE_BPBKS_CLEAR_STATE)

export const deleteBPBKS = actionThunk<ReturnType<System['ePlantation']['bpbks']['delete']>, DeleteFormType>(DELETE_BPBKS_REQUEST, {
  requestFn: System.instance.ePlantation.bpbks.delete
})

export const clearStateDeleteBPBKS = createAction(DELETE_BPBKS_CLEAR_STATE)

export const getBPBKSPaging = actionThunk<ReturnType<System['ePlantation']['bpbks']['paging']>, BPBKSPagingParams>(GET_BPBKS_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.bpbks.paging
})

export const clearStatePagingBPBKS = createAction(GET_BPBKS_PAGING_CLEAR_STATE)

export const getBPBKSList = actionThunk<ReturnType<System['ePlantation']['bpbks']['list']>, BPBKSListParams>(GET_BPBKS_LIST_REQUEST, {
  requestFn: System.instance.ePlantation.bpbks.list
})

export const exportBPBKSXls = actionThunk<ReturnType<System['ePlantation']['bpbks']['exportXls']>, BPBKSEXportParams>(EXPORT_BPBKSS_REQUEST, {
  requestFn: System.instance.ePlantation.bpbks.exportXls
})

export const clearStateExportBPBKSXls = createAction(EXPORT_BPBKSS_CLEAR_STATE)

export const scanQRBPBKS = actionThunk<ReturnType<System['ePlantation']['bpbks']['scanQR']>, string>(SCAN_QR_BPBKS_REQUEST, {
  requestFn: System.instance.ePlantation.bpbks.scanQR
})

export const clearStateScanQRBPBKS = createAction(SCAN_QR_BPBKS_CLEAR_STATE)