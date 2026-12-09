import { ErrorType } from '@app/model/ResponseType'
import { WarehouseManagementType } from '@app/model/WarehouseManagement'
import {
  createWarehouseManagementAppoval,
  clearStateCreateWarehouseApprovalManagement,
  clearStateCreateBPUWarehouseManagent,
  createWarehouseManagementBPU,
  getWarehouseManagementDetail,
  getWarehouseManagementPaging
} from '@domain/redux/e-plantation/warehouse-management/actions'
import { createResetState } from '@domain/redux/utils/action'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createSlice } from '@reduxjs/toolkit'

export const initialState = {
  createApprovalStatus: makeResponse<any, any>(),
  createBPUStatus: makeResponse<any, ErrorType>(),
  warehouseManagementDetail: makeResponse<WarehouseManagementType, ErrorType>(),
  warehouseManagementPaging: makeResponse<WarehouseManagementType, ErrorType>(),
}

export type WarehouseManagement = typeof initialState

export const warehouseManagementSlice = createSlice({
  name: 'warehouseManagementSlice',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // CREATE WAREHOUSE APPROVAL 
      .addCase(createWarehouseManagementAppoval.pending, createPending('createApprovalStatus'))
      .addCase(createWarehouseManagementAppoval.fulfilled, createFulfilled('createApprovalStatus'))
      .addCase(createWarehouseManagementAppoval.rejected, createRejected('createApprovalStatus'))
      .addCase(clearStateCreateWarehouseApprovalManagement, createResetState('createApprovalStatus'))

      // CREATE WAREHOUSE BPU
      .addCase(createWarehouseManagementBPU.pending, createPending('createBPUStatus'))
      .addCase(createWarehouseManagementBPU.fulfilled, createFulfilled('createBPUStatus'))
      .addCase(createWarehouseManagementBPU.rejected, createRejected('createBPUStatus'))
      .addCase(clearStateCreateBPUWarehouseManagent, createResetState('createBPUStatus'))

      // GET WAREHOUSE MANAGEMENT DETAIL
      .addCase(getWarehouseManagementDetail.pending, createPending('warehouseManagementDetail'))
      .addCase(getWarehouseManagementDetail.fulfilled, createFulfilled('warehouseManagementDetail'))
      .addCase(getWarehouseManagementDetail.rejected, createRejected('warehouseManagementDetail'))

      // GET WAREHOUSE MANAGEMENT PAGING
      .addCase(getWarehouseManagementPaging.pending, createPending('warehouseManagementPaging'))
      .addCase(getWarehouseManagementPaging.fulfilled, createFulfilled('warehouseManagementPaging'))
      .addCase(getWarehouseManagementPaging.rejected, createRejected('warehouseManagementPaging'))
  }
})