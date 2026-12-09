import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import {
  WarehouseApproveFormData,
  WarehouseBPUFormData,
  WarehousePagingParams,
} from '@app/model/WarehouseManagement'
import {
  CREATE_APPROVAL_WAREHOUSE_CLEAR_STATE,
  CREATE_APPROVAL_WAREHOUSE_MANAGEMENT_REQUEST,
  CREATE_BPU_WAREHOUSE_CLEAR_STATE,
  CREATE_BPU_WAREHOUSE_MANAGEMENT_REQUEST,
  GET_WAREHOUSE_DETAIL_REQUEST,
  GET_WAREHOUSE_PAGING_REQUEST
} from '@domain/redux/e-plantation/warehouse-management/constants'
import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { createAction } from '@reduxjs/toolkit'

export const createWarehouseManagementAppoval = actionThunk<ReturnType<System['ePlantation']['WarehouseManagement']['createApprove']>, CreateFormType<WarehouseApproveFormData>>(CREATE_APPROVAL_WAREHOUSE_MANAGEMENT_REQUEST, {
  requestFn: System.instance.ePlantation.WarehouseManagement.createApprove
})

export const clearStateCreateWarehouseApprovalManagement = createAction(CREATE_APPROVAL_WAREHOUSE_CLEAR_STATE)

export const createWarehouseManagementBPU = actionThunk<ReturnType<System['ePlantation']['WarehouseManagement']['createBPU']>, CreateFormType<WarehouseBPUFormData>>(CREATE_BPU_WAREHOUSE_MANAGEMENT_REQUEST, {
  requestFn: System.instance.ePlantation.WarehouseManagement.createBPU
})

export const clearStateCreateBPUWarehouseManagent = createAction(CREATE_BPU_WAREHOUSE_CLEAR_STATE)

export const getWarehouseManagementDetail = actionThunk<ReturnType<System['ePlantation']['WarehouseManagement']['detail']>, DetailFormType>(GET_WAREHOUSE_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.WarehouseManagement.detail
})

export const getWarehouseManagementPaging = actionThunk<ReturnType<System['ePlantation']['WarehouseManagement']['paging']>, WarehousePagingParams>(GET_WAREHOUSE_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.WarehouseManagement.paging
})