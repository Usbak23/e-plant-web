import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from "@app/model/Base"
import {
  AkpExportParams,
  AkpFormData,
  AkpListParams,
  AkpPagingParams,
  AkpLineListParams
} from "@app/model/Akp"
import {
  CREATE_AKP_CLEAR_STATE,
  CREATE_AKP_REQUEST,
  DELETE_AKP_CLEAR_STATE,
  DELETE_AKP_REQUEST,
  EXPORT_AKP_CLEAR_STATE,
  EXPORT_AKP_REQUEST,
  GET_AKP_DETAIL_REQUEST,
  GET_AKP_LIST_REQUEST,
  GET_AKP_PAGING_REQUEST,
  GET_AKP_PAGING_REQUEST_CLEAR_STATE,
  UPDATE_AKP_CLEAR_STATE,
  UPDATE_AKP_REQUEST
} from "@domain/redux/e-plantation/akp/constant"
import { actionThunk } from "@domain/redux/utils/action"
import { System } from '@domain/services/System'
import { createAction } from '@reduxjs/toolkit'

type CreateAkpReturnType = ReturnType<System['ePlantation']['akp']['create']>

export const createAkp = actionThunk<CreateAkpReturnType, CreateFormType<AkpFormData>>(CREATE_AKP_REQUEST, {
  requestFn: System.instance.ePlantation.akp.create
})

export const clearStateCreateAkp = createAction(CREATE_AKP_CLEAR_STATE)

export const updateAkp = actionThunk<ReturnType<System['ePlantation']['akp']['update']>, UpdateFormType<AkpFormData>>(UPDATE_AKP_REQUEST, {
  requestFn: System.instance.ePlantation.akp.update
})

export const clearStateUpdateAkp = createAction(UPDATE_AKP_CLEAR_STATE)

export const deleteAkp = actionThunk<ReturnType<System['ePlantation']['akp']['delete']>, DeleteFormType>(DELETE_AKP_REQUEST, {
  requestFn: System.instance.ePlantation.akp.delete
})

export const clearStateDeleteAkp = createAction(DELETE_AKP_CLEAR_STATE)

export const getAkponDetail = actionThunk<ReturnType<System['ePlantation']['akp']['detail']>, DetailFormType>(GET_AKP_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.akp.detail
})

export const getAkponPaging = actionThunk<ReturnType<System['ePlantation']['akp']['paging']>, AkpPagingParams>(GET_AKP_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.akp.paging
})

export const clearStateGetAKPPaging = createAction(GET_AKP_PAGING_REQUEST_CLEAR_STATE)


export const getAkponList = actionThunk<ReturnType<System['ePlantation']['akp']['list']>, AkpListParams>(GET_AKP_LIST_REQUEST, {
  requestFn: System.instance.ePlantation.akp.list
})

export const exportAkponCsv = actionThunk<ReturnType<System['ePlantation']['akp']['exportCsv']>, AkpExportParams>(EXPORT_AKP_REQUEST, {
  requestFn: System.instance.ePlantation.akp.exportCsv
})

export const clearStateExportAkpCsv = createAction(EXPORT_AKP_CLEAR_STATE)