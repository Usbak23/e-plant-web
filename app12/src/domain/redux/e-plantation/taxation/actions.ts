import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from "@app/model/Base"
import {
  TaxationFormData,
  TaxationPagingParams,
  TaxationListParams,
  TaxationExportParams,
  TaxationRealizationType,
  TaxationRealizationThisDay,
} from '@app/model/Taxation'
import {
  CREATE_TAXATION_CLEAR_STATE,
  CREATE_TAXATION_REQUEST,
  DELETE_TAXATION_CLEAR_STATE,
  DELETE_TAXATION_REQUEST,
  EXPORT_TAXATION_CLEAR_STATE,
  DELETE_TAXATION_HA_REALIZATION_REQUEST,
  EXPORT_TAXATION_REQUEST,
  GET_TAXATION_DETAIL_REQUEST,
  GET_TAXATION_LIST_REQUEST,
  GET_TAXATION_PAGING_REQUEST,
  GET_TAXATION_HA_REALIZATION_REQUEST,
  UPDATE_TAXATION_CLEAR_STATE,
  UPDATE_TAXATION_REQUEST,
  GET_TAXATION_PAGING_REQUEST_CLEAR_STATE,
} from '@domain/redux/e-plantation/taxation/constants'
import { actionThunk } from "@domain/redux/utils/action"
import { System } from '@domain/services/System'
import { createAction } from '@reduxjs/toolkit'

export const createTaxation = actionThunk<ReturnType<System['ePlantation']['taxation']['create']>, CreateFormType<TaxationFormData>>(CREATE_TAXATION_REQUEST, {
  requestFn: System.instance.ePlantation.taxation.create
})

export const clearStateCreateTaxation = createAction(CREATE_TAXATION_CLEAR_STATE)

export const updateTaxation = actionThunk<ReturnType<System['ePlantation']['taxation']['update']>, UpdateFormType<TaxationFormData>>(UPDATE_TAXATION_REQUEST, {
  requestFn: System.instance.ePlantation.taxation.update
})

export const clearStateUpdateTaxation = createAction(UPDATE_TAXATION_CLEAR_STATE)

export const deleteTaxation = actionThunk<ReturnType<System['ePlantation']['taxation']['delete']>, DeleteFormType>(DELETE_TAXATION_REQUEST, {
  requestFn: System.instance.ePlantation.taxation.delete
})

export const clearStateDeleteTaxation = createAction(DELETE_TAXATION_CLEAR_STATE)

export const getTaxationDetail = actionThunk<ReturnType<System['ePlantation']['taxation']['detail']>, DetailFormType>(GET_TAXATION_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.taxation.detail
})

export const clearStateDeleteTaxationDetail = createAction(DELETE_TAXATION_HA_REALIZATION_REQUEST)


export const getTaxationPaging = actionThunk<ReturnType<System['ePlantation']['taxation']['paging']>, TaxationPagingParams>(GET_TAXATION_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.taxation.paging
})

export const clearStateGetTaxationPaging = createAction(GET_TAXATION_PAGING_REQUEST_CLEAR_STATE)

export const getTaxationList = actionThunk<ReturnType<System['ePlantation']['taxation']['list']>, TaxationListParams>(GET_TAXATION_LIST_REQUEST, {
  requestFn: System.instance.ePlantation.taxation.list
})

export const exportTaxationCsv = actionThunk<ReturnType<System['ePlantation']['taxation']['exportCsv']>, TaxationExportParams>(EXPORT_TAXATION_REQUEST, {
  requestFn: System.instance.ePlantation.taxation.exportCsv
})

export const clearStateExportTaxationCsv = createAction(EXPORT_TAXATION_CLEAR_STATE)

export const getRealization = actionThunk<ReturnType<System['ePlantation']['taxation']['realizationHa']>, TaxationRealizationThisDay>(GET_TAXATION_HA_REALIZATION_REQUEST, {
  requestFn: System.instance.ePlantation.taxation.realizationHa
})

export const clearStateRealization = createAction(DELETE_TAXATION_HA_REALIZATION_REQUEST)
