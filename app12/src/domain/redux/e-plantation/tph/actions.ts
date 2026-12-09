import { CreateFormType, UpdateFormType, DeleteFormType, DetailFormType } from '@app/model/Base'
import { TPHFormData, TPHPagingParams, TPHListParams } from '@app/model/TPH'
import {
  CREATE_TPH_CLEAR_STATE,
  CREATE_TPH_REQUEST,
  GET_TPH_PAGING_REQUEST,
  UPDATE_TPH_CLEAR_STATE,
  DELETE_TPH_REQUEST,
  UPDATE_TPH_REQUEST,
  DELETE_TPH_CLEAR_STATE,
  GET_TPH_DETAIL_REQUEST,
  GET_TPH_LIST_REQUEST,
  DOWNLOAD_TEMPLATE_TPH_REQUEST,
  DOWNLOAD_TEMPLATE_TPH_CLEAR_STATE,
  IMPORT_TPH_REQUEST,
  IMPORT_TPH_CLEAR_STATE
} from '@domain/redux/e-plantation/tph/constants'
import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { createAction, createAsyncThunk } from '@reduxjs/toolkit'

type CreateTPHReturnType = ReturnType<System['ePlantation']['tph']['create']>
export const createTPH = actionThunk<CreateTPHReturnType, CreateFormType<TPHFormData>>(CREATE_TPH_REQUEST, {
  requestFn: System.instance.ePlantation.tph.create
})

export const clearStateCreateTPH = createAction(CREATE_TPH_CLEAR_STATE)

export const updateTPH = actionThunk<ReturnType<System['ePlantation']['tph']['update']>, UpdateFormType<TPHFormData>>(UPDATE_TPH_REQUEST, {
  requestFn: System.instance.ePlantation.tph.update
})

export const clearStateUpdateTPH = createAction(UPDATE_TPH_CLEAR_STATE)

export const deleteTPH = actionThunk<ReturnType<System['ePlantation']['tph']['delete']>, DeleteFormType>(DELETE_TPH_REQUEST, {
  requestFn: System.instance.ePlantation.tph.delete
})

export const clearStateDeleteTPH = createAction(DELETE_TPH_CLEAR_STATE)

export const getTPHDetail = actionThunk<ReturnType<System['ePlantation']['tph']['detail']>, DetailFormType>(GET_TPH_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.tph.detail
})

export const getTPHPaging = actionThunk<ReturnType<System['ePlantation']['tph']['paging']>, TPHPagingParams>(GET_TPH_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.tph.paging
})

export const getTHPList = actionThunk<ReturnType<System['ePlantation']['tph']['list']>, TPHListParams>(GET_TPH_LIST_REQUEST, {
  requestFn: System.instance.ePlantation.tph.list
})

export const downloadTemplateTPH = actionThunk<ReturnType<System['ePlantation']['tph']['downloadTemplate']>, any>(DOWNLOAD_TEMPLATE_TPH_REQUEST, {
  requestFn: System.instance.ePlantation.tph.downloadTemplate
})

export const clearStateDownloadTemplateTPH = createAction(DOWNLOAD_TEMPLATE_TPH_CLEAR_STATE)

export const importTPH = actionThunk<ReturnType<System['ePlantation']['tph']['import']>, { file: File }>(IMPORT_TPH_REQUEST, {
  requestFn: System.instance.ePlantation.tph.import
})

export const clearStateImportTPH = createAction(IMPORT_TPH_CLEAR_STATE)