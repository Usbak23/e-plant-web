import {BaseEmployeeWagesDeductionType, BaseEmployeeWagesThirdVersionDetailType, BaseEmployeeWagesType, BaseTransportaionDetail, BaseTransportationList, NormDetailType, NormItemType, NormMaterialType, NormSubActivityType} from '@app/model/BaseAndNorm'
import {ErrorType, HTTPErrorType} from '@app/model/ResponseType'
import {createResetState} from '@domain/redux/utils/action'
import {createFulfilled, createPending, createRejected, makeResponse} from '@domain/redux/utils/state'
import {createSlice} from '@reduxjs/toolkit'
import {clearStateCreateBaseEmployeeWageDeduction, clearStateCreateBaseEmployeeWages, clearStateCreateBaseTransportationEmployee, clearStateCreateNorm, clearStateCreateNormItem, clearStateCreateNormMaterial, clearStateCreateNormSubActivity, clearStateDeleteNormItem, clearStateDeleteNormMaterial, clearStateDeleteNormSubActivity, clearStateUpdateNormItem, clearStateUpdateNormMaterial, clearStateUpdateNormSubActivity, createBaseEmployeeWageDeduction, createBaseEmployeeWages, createBaseTransportationEmployee, createNorm, createNormItem, createNormMaterial, createNormSubActivity, deleteNormItem, deleteNormMaterial, deleteNormSubActivity, getBaseEmployeeWageDeductionDetail, getBaseEmployeeWagesDetail, getBaseTransportationEmployeeDetail, getNormDetail, getNormItemList, getNormMaterialList, getNormSubActivityList, updateNormItem, updateNormMaterial, updateNormSubActivity, getBaseTransportationEmployeeList, updateTransportation, clearStateUpdateTransportation, deleteTransportation, clearDeleteTransportation} from './actions'

export const initialState = {
  createNorm: makeResponse<any, ErrorType>(),
  detailNorm: makeResponse<NormDetailType, ErrorType>(),
  createNormSubActivity: makeResponse<any, ErrorType>(),
  updateNormSubActivity: makeResponse<any, ErrorType>(),
  listNormSubActivity: makeResponse<NormSubActivityType, ErrorType>(),
  deleteNormSubActivity: makeResponse<any, HTTPErrorType>(),
  createNormMaterial: makeResponse<any, ErrorType>(),
  updateNormMaterial: makeResponse<any, ErrorType>(),
  listNormMaterial: makeResponse<NormMaterialType, ErrorType>(),
  deleteNormMaterial: makeResponse<any, HTTPErrorType>(),
  createNormItem: makeResponse<any, ErrorType>(),
  updateNormItem: makeResponse<any, ErrorType>(),
  listNormItem: makeResponse<NormItemType, ErrorType>(),
  deleteNormItem: makeResponse<any, HTTPErrorType>(),
  createBaseEmployeeWages: makeResponse<any, ErrorType>(),
  detailBaseEmployeeWages: makeResponse<BaseEmployeeWagesThirdVersionDetailType, ErrorType>(),
  createBaseEmployeeWageDeduction: makeResponse<any, ErrorType>(),
  detailBaseEmployeeWageDeduction: makeResponse<BaseEmployeeWagesDeductionType, ErrorType>(),
  createBaseTransportationEmployee: makeResponse<any, ErrorType>(),
  detailBaseTransportationEmployee: makeResponse<BaseTransportaionDetail, ErrorType>(),
  listBaseTransportationEmployee: makeResponse<BaseTransportationList, ErrorType>(),
  updateTransportation: makeResponse<any, ErrorType>(),
  deleteTransportation: makeResponse<any, HTTPErrorType>(),
}

export type CostState = typeof initialState

export const baseAndNormSlice = createSlice({
  name: 'baseAndNormSlice',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // CREATE NORM
      .addCase(createNorm.pending, createPending('createNorm'))
      .addCase(createNorm.fulfilled, createFulfilled('createNorm'))
      .addCase(createNorm.rejected, createRejected('createNorm'))
      .addCase(clearStateCreateNorm, createResetState('createNorm'))

      // GET COST DETAIL NORM
      .addCase(getNormDetail.pending, createPending('detailNorm'))
      .addCase(getNormDetail.fulfilled, createFulfilled('detailNorm'))
      .addCase(getNormDetail.rejected, createRejected('detailNorm'))

      // CREATE NORM SUB ACTIVITY
      .addCase(createNormSubActivity.pending, createPending('createNormSubActivity'))
      .addCase(createNormSubActivity.fulfilled, createFulfilled('createNormSubActivity'))
      .addCase(createNormSubActivity.rejected, createRejected('createNormSubActivity'))
      .addCase(clearStateCreateNormSubActivity, createResetState('createNormSubActivity'))

      // UPDATE NORM UPDATE SUB ACTIVITY
      .addCase(updateNormSubActivity.pending, createPending('updateNormSubActivity'))
      .addCase(updateNormSubActivity.fulfilled, createFulfilled('updateNormSubActivity'))
      .addCase(updateNormSubActivity.rejected, createRejected('updateNormSubActivity'))
      .addCase(clearStateUpdateNormSubActivity, createResetState('updateNormSubActivity'))

      // GET NORM LIST SUB ACTIVITY
      .addCase(getNormSubActivityList.pending, createPending('listNormSubActivity'))
      .addCase(getNormSubActivityList.fulfilled, createFulfilled('listNormSubActivity'))
      .addCase(getNormSubActivityList.rejected, createRejected('listNormSubActivity'))

      // DELETE NORM SUB ACTIVITY
      .addCase(deleteNormSubActivity.pending, createPending('deleteNormSubActivity'))
      .addCase(deleteNormSubActivity.fulfilled, createFulfilled('deleteNormSubActivity'))
      .addCase(deleteNormSubActivity.rejected, createRejected('deleteNormSubActivity'))
      .addCase(clearStateDeleteNormSubActivity, createResetState('deleteNormSubActivity'))

      // CREATE NORM MATERIAL
      .addCase(createNormMaterial.pending, createPending('createNormMaterial'))
      .addCase(createNormMaterial.fulfilled, createFulfilled('createNormMaterial'))
      .addCase(createNormMaterial.rejected, createRejected('createNormMaterial'))
      .addCase(clearStateCreateNormMaterial, createResetState('createNormMaterial'))

      // UPDATE NORM UPDATE MATERIAL
      .addCase(updateNormMaterial.pending, createPending('updateNormMaterial'))
      .addCase(updateNormMaterial.fulfilled, createFulfilled('updateNormMaterial'))
      .addCase(updateNormMaterial.rejected, createRejected('updateNormMaterial'))
      .addCase(clearStateUpdateNormMaterial, createResetState('updateNormMaterial'))

      // GET NORM LIST MATERIAL
      .addCase(getNormMaterialList.pending, createPending('listNormMaterial'))
      .addCase(getNormMaterialList.fulfilled, createFulfilled('listNormMaterial'))
      .addCase(getNormMaterialList.rejected, createRejected('listNormMaterial'))

      // DELETE NORM MATERIAL
      .addCase(deleteNormMaterial.pending, createPending('deleteNormMaterial'))
      .addCase(deleteNormMaterial.fulfilled, createFulfilled('deleteNormMaterial'))
      .addCase(deleteNormMaterial.rejected, createRejected('deleteNormMaterial'))
      .addCase(clearStateDeleteNormMaterial, createResetState('deleteNormMaterial'))

      // CREATE NORM ITEM
      .addCase(createNormItem.pending, createPending('createNormItem'))
      .addCase(createNormItem.fulfilled, createFulfilled('createNormItem'))
      .addCase(createNormItem.rejected, createRejected('createNormItem'))
      .addCase(clearStateCreateNormItem, createResetState('createNormItem'))

      // UPDATE NORM UPDATE ITEM
      .addCase(updateNormItem.pending, createPending('updateNormItem'))
      .addCase(updateNormItem.fulfilled, createFulfilled('updateNormItem'))
      .addCase(updateNormItem.rejected, createRejected('updateNormItem'))
      .addCase(clearStateUpdateNormItem, createResetState('updateNormItem'))

      // GET NORM LIST ITEM
      .addCase(getNormItemList.pending, createPending('listNormItem'))
      .addCase(getNormItemList.fulfilled, createFulfilled('listNormItem'))
      .addCase(getNormItemList.rejected, createRejected('listNormItem'))

      // DELETE NORM ITEM
      .addCase(deleteNormItem.pending, createPending('deleteNormItem'))
      .addCase(deleteNormItem.fulfilled, createFulfilled('deleteNormItem'))
      .addCase(deleteNormItem.rejected, createRejected('deleteNormItem'))
      .addCase(clearStateDeleteNormItem, createResetState('deleteNormItem'))

      // CREATE BASE EMPLOYEE WAGES
      .addCase(createBaseEmployeeWages.pending, createPending('createBaseEmployeeWages'))
      .addCase(createBaseEmployeeWages.fulfilled, createFulfilled('createBaseEmployeeWages'))
      .addCase(createBaseEmployeeWages.rejected, createRejected('createBaseEmployeeWages'))
      .addCase(clearStateCreateBaseEmployeeWages, createResetState('createBaseEmployeeWages'))

      // GET BASE EMPLOYEE WAGES DETAIL
      .addCase(getBaseEmployeeWagesDetail.pending, createPending('detailBaseEmployeeWages'))
      .addCase(getBaseEmployeeWagesDetail.fulfilled, createFulfilled('detailBaseEmployeeWages'))
      .addCase(getBaseEmployeeWagesDetail.rejected, createRejected('detailBaseEmployeeWages'))

      // CREATE BASE EMPLOYEE WAGES
      .addCase(createBaseEmployeeWageDeduction.pending, createPending('createBaseEmployeeWageDeduction'))
      .addCase(createBaseEmployeeWageDeduction.fulfilled, createFulfilled('createBaseEmployeeWageDeduction'))
      .addCase(createBaseEmployeeWageDeduction.rejected, createRejected('createBaseEmployeeWageDeduction'))
      .addCase(clearStateCreateBaseEmployeeWageDeduction, createResetState('createBaseEmployeeWageDeduction'))

      // GET BASE EMPLOYEE WAGES DETAIL
      .addCase(getBaseEmployeeWageDeductionDetail.pending, createPending('detailBaseEmployeeWageDeduction'))
      .addCase(getBaseEmployeeWageDeductionDetail.fulfilled, createFulfilled('detailBaseEmployeeWageDeduction'))
      .addCase(getBaseEmployeeWageDeductionDetail.rejected, createRejected('detailBaseEmployeeWageDeduction'))

      // CREATE BASE TRANSPORTATION EMPLOYEEE
      .addCase(createBaseTransportationEmployee.pending, createPending('createBaseTransportationEmployee'))
      .addCase(createBaseTransportationEmployee.fulfilled, createFulfilled('createBaseTransportationEmployee'))
      .addCase(createBaseTransportationEmployee.rejected, createRejected('createBaseTransportationEmployee'))
      .addCase(clearStateCreateBaseTransportationEmployee, createResetState('createBaseTransportationEmployee'))

      // GET BASE TRANSPORTATION EMPLOYEE
      .addCase(getBaseTransportationEmployeeDetail.pending, createPending('detailBaseTransportationEmployee'))
      .addCase(getBaseTransportationEmployeeDetail.fulfilled, createFulfilled('detailBaseTransportationEmployee'))
      .addCase(getBaseTransportationEmployeeDetail.rejected, createRejected('detailBaseTransportationEmployee'))

      // GET BASE TRANSPORTATION LIST
      .addCase(getBaseTransportationEmployeeList.pending, createPending('listBaseTransportationEmployee'))
      .addCase(getBaseTransportationEmployeeList.fulfilled, createFulfilled('listBaseTransportationEmployee'))
      .addCase(getBaseTransportationEmployeeList.rejected, createRejected('listBaseTransportationEmployee'))

      // UPDATE TRANSPORTATION
      .addCase(updateTransportation.pending, createPending('updateTransportation'))
      .addCase(updateTransportation.fulfilled, createFulfilled('updateTransportation'))
      .addCase(updateTransportation.rejected, createRejected('updateTransportation'))
      .addCase(clearStateUpdateTransportation, createResetState('updateTransportation'))

      // DELETE TRANSPORTATION
      .addCase(deleteTransportation.pending, createPending('deleteTransportation'))
      .addCase(deleteTransportation.fulfilled, createFulfilled('deleteTransportation'))
      .addCase(deleteTransportation.rejected, createRejected('deleteTransportation'))
      .addCase(clearDeleteTransportation, createResetState('deleteTransportation'))
  }
})