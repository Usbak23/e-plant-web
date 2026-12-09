import { CreateFormType, UpdateFormType, DeleteFormType, DetailFormType } from '@app/model/Base'
import { FertilizationFormData, FertilizationPagingParams } from '@app/model/Fertilization'
import {
  CREATE_FERTILIZATION_CLEAR_STATE,
  CREATE_FERTILIZATION_REQUEST,
  GET_FERTILIZATION_PAGING_REQUEST,
  UPDATE_FERTILIZATION_CLEAR_STATE,
  DELETE_FERTILIZATION_REQUEST,
  UPDATE_FERTILIZATION_REQUEST,
  DELETE_FERTILIZATION_CLEAR_STATE,
  GET_FERTILIZATION_DETAIL_REQUEST,
} from '@domain/redux/e-plantation/fertilization/constants'
import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { createAction, createAsyncThunk } from '@reduxjs/toolkit'

type CreateFertilizationReturnType = ReturnType<System['ePlantation']['fertilization']['create']>
export const createFertilization = actionThunk<CreateFertilizationReturnType, CreateFormType<FertilizationFormData>>(CREATE_FERTILIZATION_REQUEST, {
  requestFn: System.instance.ePlantation.fertilization.create
})

export const clearStateCreateFertilization = createAction(CREATE_FERTILIZATION_CLEAR_STATE)

export const updateFertilization = actionThunk<ReturnType<System['ePlantation']['fertilization']['update']>, UpdateFormType<FertilizationFormData>>(UPDATE_FERTILIZATION_REQUEST, {
  requestFn: System.instance.ePlantation.fertilization.update
})

export const clearStateUpdateFertilization = createAction(UPDATE_FERTILIZATION_CLEAR_STATE)

export const deleteFertilization = actionThunk<ReturnType<System['ePlantation']['fertilization']['delete']>, DeleteFormType>(DELETE_FERTILIZATION_REQUEST, {
  requestFn: System.instance.ePlantation.fertilization.delete
})

export const clearStateDeleteFertilization = createAction(DELETE_FERTILIZATION_CLEAR_STATE)

export const getFertilizationDetail = actionThunk<ReturnType<System['ePlantation']['fertilization']['detail']>, DetailFormType>(GET_FERTILIZATION_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.fertilization.detail
})

export const getFertilizationPaging = actionThunk<ReturnType<System['ePlantation']['fertilization']['paging']>, FertilizationPagingParams>(GET_FERTILIZATION_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.fertilization.paging
})