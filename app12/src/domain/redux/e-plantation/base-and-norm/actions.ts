import {CreateFormType, DeleteFormType, DetailFormType, UpdateFormType} from '@app/model/Base'
import {BaseAndNormParams, BaseEmployeeWagesDeductionFormData, BaseEmployeeWagesFormData, BaseTransportaionFormData, NormFormData, NormItemFormData, NormMaterialFormData, NormSubActivityFormData, BaseEmployeeWagesFormCreateThirdVersionType} from '@app/model/BaseAndNorm'
import {actionThunk} from '@domain/redux/utils/action'
import {System} from '@domain/services/System'
import {createAction} from '@reduxjs/toolkit'
import {CREATE_BASE_EMPLOYEE_WAGES_CLEAR_STATE, CREATE_BASE_EMPLOYEE_WAGES_REQUEST, CREATE_BASE_EMPLOYEE_WAGE_DEDUCTION_CLEAR_STATE, CREATE_BASE_EMPLOYEE_WAGE_DEDUCTION_REQUEST, CREATE_BASE_EMPLOYEE_TRANSPORTATION, CREATE_BASE_EMPLOYEE_TRANSPORTATION_CLEAR_STATE, CREATE_NORM_CLEAR_STATE, CREATE_NORM_ITEM_CLEAR_STATE, CREATE_NORM_ITEM_REQUEST, CREATE_NORM_MATERIAL_CLEAR_STATE, CREATE_NORM_MATERIAL_REQUEST, CREATE_NORM_REQUEST, CREATE_NORM_SUBACTIVITY_CLEAR_STATE, CREATE_NORM_SUBACTIVITY_REQUEST, DELETE_NORM_ITEM_CLEAR_STATE, DELETE_NORM_ITEM_REQUEST, DELETE_NORM_MATERIAL_CLEAR_STATE, DELETE_NORM_MATERIAL_REQUEST, DELETE_NORM_SUBACTIVITY_CLEAR_STATE, DELETE_NORM_SUBACTIVITY_REQUEST, GET_BASE_EMPLOYEE_WAGES_DETAIL_REQUEST, GET_BASE_EMPLOYEE_WAGE_DEDUCTION_DETAIL_REQUEST, GET_NORM_DETAIL_REQUEST, GET_NORM_ITEM_LIST_REQUEST, GET_NORM_MATERIAL_LIST_REQUEST, GET_NORM_SUBACTIVITY_LIST_REQUEST, UPDATE_NORM_ITEM_CLEAR_STATE, UPDATE_NORM_ITEM_REQUEST, UPDATE_NORM_MATERIAL_CLEAR_STATE, UPDATE_NORM_MATERIAL_REQUEST, UPDATE_NORM_SUBACTIVITY_CLEAR_STATE, UPDATE_NORM_SUBACTIVITY_REQUEST, GET_BASE_EMPLOYEE_TRANSPORTATION_DETAIL, GET_BASE_EMPLOYEE_TRANSPORTATION_LIST_REQUEST, UPDATE_BASE_EMPLOYEE_TRANSPORTATION_REQUEST, UPDATE_BASE_EMPLOYEE_TRANSPORTATION_CLEAR_STATE, DELETE_BASE_EMPLOYEE_TRANSPORTATION, DELETE_BASE_EMPLOYEE_TRANSPORTATION_CLEAR_STATE} from './constants'

export const createNorm = actionThunk<ReturnType<System['ePlantation']['baseAndNorm']['createNorm']>, CreateFormType<NormFormData>>(CREATE_NORM_REQUEST, {
  requestFn: System.instance.ePlantation.baseAndNorm.createNorm
})

export const clearStateCreateNorm = createAction(CREATE_NORM_CLEAR_STATE)

export const getNormDetail = actionThunk<ReturnType<System['ePlantation']['baseAndNorm']['detailNorm']>, BaseAndNormParams>(GET_NORM_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.baseAndNorm.detailNorm
})

export const createNormSubActivity = actionThunk<ReturnType<System['ePlantation']['baseAndNorm']['createNormSubActivity']>, CreateFormType<NormSubActivityFormData>>(CREATE_NORM_SUBACTIVITY_REQUEST, {
  requestFn: System.instance.ePlantation.baseAndNorm.createNormSubActivity
})

export const clearStateCreateNormSubActivity = createAction(CREATE_NORM_SUBACTIVITY_CLEAR_STATE)

export const updateNormSubActivity = actionThunk<ReturnType<System['ePlantation']['baseAndNorm']['updateNormSubActivity']>, UpdateFormType<NormSubActivityFormData>>(UPDATE_NORM_SUBACTIVITY_REQUEST, {
  requestFn: System.instance.ePlantation.baseAndNorm.updateNormSubActivity
})

export const clearStateUpdateNormSubActivity = createAction(UPDATE_NORM_SUBACTIVITY_CLEAR_STATE)

export const getNormSubActivityList = actionThunk<ReturnType<System['ePlantation']['baseAndNorm']['listNormSubActivity']>, BaseAndNormParams>(GET_NORM_SUBACTIVITY_LIST_REQUEST, {
  requestFn: System.instance.ePlantation.baseAndNorm.listNormSubActivity
})

export const deleteNormSubActivity = actionThunk<ReturnType<System['ePlantation']['baseAndNorm']['deleteNormSubActivity']>, DeleteFormType>(DELETE_NORM_SUBACTIVITY_REQUEST, {
  requestFn: System.instance.ePlantation.baseAndNorm.deleteNormSubActivity
})

export const clearStateDeleteNormSubActivity = createAction(DELETE_NORM_SUBACTIVITY_CLEAR_STATE)

export const createNormMaterial = actionThunk<ReturnType<System['ePlantation']['baseAndNorm']['createNormMaterial']>, CreateFormType<NormMaterialFormData>>(CREATE_NORM_MATERIAL_REQUEST, {
  requestFn: System.instance.ePlantation.baseAndNorm.createNormMaterial
})

export const clearStateCreateNormMaterial = createAction(CREATE_NORM_MATERIAL_CLEAR_STATE)

export const updateNormMaterial = actionThunk<ReturnType<System['ePlantation']['baseAndNorm']['updateNormMaterial']>, UpdateFormType<NormMaterialFormData>>(UPDATE_NORM_MATERIAL_REQUEST, {
  requestFn: System.instance.ePlantation.baseAndNorm.updateNormMaterial
})

export const clearStateUpdateNormMaterial = createAction(UPDATE_NORM_MATERIAL_CLEAR_STATE)

export const getNormMaterialList = actionThunk<ReturnType<System['ePlantation']['baseAndNorm']['listNormMaterial']>, BaseAndNormParams>(GET_NORM_MATERIAL_LIST_REQUEST, {
  requestFn: System.instance.ePlantation.baseAndNorm.listNormMaterial
})

export const deleteNormMaterial = actionThunk<ReturnType<System['ePlantation']['baseAndNorm']['deleteNormMaterial']>, DeleteFormType>(DELETE_NORM_MATERIAL_REQUEST, {
  requestFn: System.instance.ePlantation.baseAndNorm.deleteNormMaterial
})

export const clearStateDeleteNormMaterial = createAction(DELETE_NORM_MATERIAL_CLEAR_STATE)

export const createNormItem = actionThunk<ReturnType<System['ePlantation']['baseAndNorm']['createNormItem']>, CreateFormType<NormItemFormData>>(CREATE_NORM_ITEM_REQUEST, {
  requestFn: System.instance.ePlantation.baseAndNorm.createNormItem
})

export const clearStateCreateNormItem = createAction(CREATE_NORM_ITEM_CLEAR_STATE)

export const updateNormItem = actionThunk<ReturnType<System['ePlantation']['baseAndNorm']['updateNormItem']>, UpdateFormType<NormItemFormData>>(UPDATE_NORM_ITEM_REQUEST, {
  requestFn: System.instance.ePlantation.baseAndNorm.updateNormItem
})

export const clearStateUpdateNormItem = createAction(UPDATE_NORM_ITEM_CLEAR_STATE)

export const getNormItemList = actionThunk<ReturnType<System['ePlantation']['baseAndNorm']['listNormItem']>, BaseAndNormParams>(GET_NORM_ITEM_LIST_REQUEST, {
  requestFn: System.instance.ePlantation.baseAndNorm.listNormItem
})

export const deleteNormItem = actionThunk<ReturnType<System['ePlantation']['baseAndNorm']['deleteNormItem']>, DeleteFormType>(DELETE_NORM_ITEM_REQUEST, {
  requestFn: System.instance.ePlantation.baseAndNorm.deleteNormItem
})

export const clearStateDeleteNormItem = createAction(DELETE_NORM_ITEM_CLEAR_STATE)

export const createBaseEmployeeWages = actionThunk<ReturnType<System['ePlantation']['baseAndNorm']['createBaseEmployeeWages']>, CreateFormType<BaseEmployeeWagesFormCreateThirdVersionType>>(CREATE_BASE_EMPLOYEE_WAGES_REQUEST, {
  requestFn: System.instance.ePlantation.baseAndNorm.createBaseEmployeeWages
})

export const clearStateCreateBaseEmployeeWages = createAction(CREATE_BASE_EMPLOYEE_WAGES_CLEAR_STATE)

export const getBaseEmployeeWagesDetail = actionThunk<ReturnType<System['ePlantation']['baseAndNorm']['detailBaseEmployeeWages']>, BaseAndNormParams>(GET_BASE_EMPLOYEE_WAGES_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.baseAndNorm.detailBaseEmployeeWages
})

export const createBaseEmployeeWageDeduction = actionThunk<ReturnType<System['ePlantation']['baseAndNorm']['createBaseEmployeeWagesDeduction']>, CreateFormType<BaseEmployeeWagesDeductionFormData>>(CREATE_BASE_EMPLOYEE_WAGE_DEDUCTION_REQUEST, {
  requestFn: System.instance.ePlantation.baseAndNorm.createBaseEmployeeWagesDeduction
})

export const clearStateCreateBaseEmployeeWageDeduction = createAction(CREATE_BASE_EMPLOYEE_WAGE_DEDUCTION_CLEAR_STATE)

export const getBaseEmployeeWageDeductionDetail = actionThunk<ReturnType<System['ePlantation']['baseAndNorm']['detailBaseEmployeeWagesDeduction']>, BaseAndNormParams>(GET_BASE_EMPLOYEE_WAGE_DEDUCTION_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.baseAndNorm.detailBaseEmployeeWagesDeduction
})

export const createBaseTransportationEmployee = actionThunk<ReturnType<System['ePlantation']['baseAndNorm']['createBaseEmployeeTransportation']>, CreateFormType<BaseTransportaionFormData>>(CREATE_BASE_EMPLOYEE_TRANSPORTATION, {
  requestFn: System.instance.ePlantation.baseAndNorm.createBaseEmployeeTransportation
})

export const clearStateCreateBaseTransportationEmployee = createAction(CREATE_BASE_EMPLOYEE_TRANSPORTATION_CLEAR_STATE)

export const getBaseTransportationEmployeeDetail = actionThunk<ReturnType<System['ePlantation']['baseAndNorm']['detailBaseEmployeeTransportation']>, BaseAndNormParams>(GET_BASE_EMPLOYEE_TRANSPORTATION_DETAIL, {
  requestFn: System.instance.ePlantation.baseAndNorm.detailBaseEmployeeTransportation
})

export const getBaseTransportationEmployeeList = actionThunk<ReturnType<System['ePlantation']['baseAndNorm']['listTransportation']>, BaseAndNormParams>(GET_BASE_EMPLOYEE_TRANSPORTATION_LIST_REQUEST, {
  requestFn: System.instance.ePlantation.baseAndNorm?.listTransportation
})

export const updateTransportation = actionThunk<ReturnType<System['ePlantation']['baseAndNorm']['updateTransportaion']>, UpdateFormType<BaseTransportaionFormData>>(UPDATE_BASE_EMPLOYEE_TRANSPORTATION_REQUEST, {
  requestFn: System.instance.ePlantation.baseAndNorm?.updateTransportaion
})

export const clearStateUpdateTransportation = createAction(UPDATE_BASE_EMPLOYEE_TRANSPORTATION_CLEAR_STATE)

export const deleteTransportation = actionThunk<ReturnType<System['ePlantation']['baseAndNorm']['deleteTransportation']>, DeleteFormType>(DELETE_BASE_EMPLOYEE_TRANSPORTATION, {
  requestFn: System.instance.ePlantation.baseAndNorm.deleteTransportation
})

export const clearDeleteTransportation = createAction(DELETE_BASE_EMPLOYEE_TRANSPORTATION_CLEAR_STATE)