import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import { DivisionExportParams, DivisionFormData, DivisionListParams, DivisionPagingParams } from '@app/model/Division'
import {
  CREATE_DIVISION_CLEAR_STATE,
  CREATE_DIVISION_REQUEST,
  DELETE_DIVISION_CLEAR_STATE,
  DELETE_DIVISION_REQUEST, EXPORT_DIVISION_CLEAR_STATE,
  EXPORT_DIVISION_REQUEST,
  GET_DIVISION_DETAIL_REQUEST,
  GET_DIVISION_LIST_REQUEST,
  GET_DIVISION_PAGING_REQUEST,
  UPDATE_DIVISION_CLEAR_STATE,
  UPDATE_DIVISION_REQUEST,
  GET_DIVISION_LIST_CLEAR_STATE_REQUEST
} from '@domain/redux/e-plantation/division/constants'
import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { createAction } from '@reduxjs/toolkit'

export const createDivision = actionThunk<ReturnType<System['ePlantation']['division']['create']>, CreateFormType<DivisionFormData>>(CREATE_DIVISION_REQUEST, {
  requestFn: System.instance.ePlantation.division.create
})

export const clearStateCreateDivision = createAction(CREATE_DIVISION_CLEAR_STATE)

export const updateDivision = actionThunk<ReturnType<System['ePlantation']['division']['update']>, UpdateFormType<DivisionFormData>>(UPDATE_DIVISION_REQUEST, {
  requestFn: System.instance.ePlantation.division.update
})

export const clearStateUpdateDivision = createAction(UPDATE_DIVISION_CLEAR_STATE)

export const deleteDivision = actionThunk<ReturnType<System['ePlantation']['division']['delete']>, DeleteFormType>(DELETE_DIVISION_REQUEST, {
  requestFn: System.instance.ePlantation.division.delete
})

export const clearStateDeleteDivision = createAction(DELETE_DIVISION_CLEAR_STATE)

export const getDivisionDetail = actionThunk<ReturnType<System['ePlantation']['division']['detail']>, DetailFormType>(GET_DIVISION_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.division.detail
})

export const getDivisionPaging = actionThunk<ReturnType<System['ePlantation']['division']['paging']>, DivisionPagingParams>(GET_DIVISION_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.division.paging
})

export const getDivisionList = actionThunk<ReturnType<System['ePlantation']['division']['list']>, DivisionListParams>(GET_DIVISION_LIST_REQUEST, {
  requestFn: System.instance.ePlantation.division.list
})

export const clearStateGetDivisionList = createAction(GET_DIVISION_LIST_CLEAR_STATE_REQUEST)

export const exportDivisionsCsv = actionThunk<ReturnType<System['ePlantation']['division']['exportCsv']>, DivisionExportParams>(EXPORT_DIVISION_REQUEST, {
  requestFn: System.instance.ePlantation.division.exportCsv
})

export const clearStateExportDivisionsCsv = createAction(EXPORT_DIVISION_CLEAR_STATE)