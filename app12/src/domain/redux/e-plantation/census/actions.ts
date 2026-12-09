import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import { CensusExportParams, CensusFormData, CensusPagingParams } from '@app/model/Census'
import {
  CREATE_CENSUS_CLEAR_STATE,
  CREATE_CENSUS_REQUEST,
  DELETE_CENSUS_CLEAR_STATE,
  DELETE_CENSUS_REQUEST, EXPORT_CENSUS_CLEAR_STATE,
  EXPORT_CENSUS_REQUEST,
  GET_CENSUS_DETAIL_REQUEST,
  GET_CENSUS_PAGING_REQUEST,
  UPDATE_CENSUS_CLEAR_STATE,
  UPDATE_CENSUS_REQUEST
} from '@domain/redux/e-plantation/census/constants'
import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { createAction } from '@reduxjs/toolkit'

export const createCensus = actionThunk<ReturnType<System['ePlantation']['census']['create']>, CreateFormType<CensusFormData>>(CREATE_CENSUS_REQUEST, {
  requestFn: System.instance.ePlantation.census.create
})

export const clearStateCreateCensus = createAction(CREATE_CENSUS_CLEAR_STATE)

export const updateCensus = actionThunk<ReturnType<System['ePlantation']['census']['update']>, UpdateFormType<CensusFormData>>(UPDATE_CENSUS_REQUEST, {
  requestFn: System.instance.ePlantation.census.update
})

export const clearStateUpdateCensus = createAction(UPDATE_CENSUS_CLEAR_STATE)

export const deleteCensus = actionThunk<ReturnType<System['ePlantation']['census']['delete']>, DeleteFormType>(DELETE_CENSUS_REQUEST, {
  requestFn: System.instance.ePlantation.census.delete
})

export const clearStateDeleteCensus = createAction(DELETE_CENSUS_CLEAR_STATE)

export const getCensusDetail = actionThunk<ReturnType<System['ePlantation']['census']['detail']>, DetailFormType>(GET_CENSUS_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.census.detail
})

export const getCensusPaging = actionThunk<ReturnType<System['ePlantation']['census']['paging']>, CensusPagingParams>(GET_CENSUS_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.census.paging
})

export const exportCensussCsv = actionThunk<ReturnType<System['ePlantation']['census']['exportCsv']>, CensusExportParams>(EXPORT_CENSUS_REQUEST, {
  requestFn: System.instance.ePlantation.census.exportCsv
})

export const clearStateExportCensussCsv = createAction(EXPORT_CENSUS_CLEAR_STATE)