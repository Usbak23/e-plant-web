import { RolePaging, RoleType } from "@app/model/Role";
import {ErrorType, HTTPErrorType} from '@app/model/ResponseType'
import {
  clearStateCreateRole,
  clearStateDeleteRole,
  clearStateUpdateRole,
  createRole,
  deleteRole,
  getRoleDetail,
  getRolePaging,
  updateRole,
  getRoleList,
  exportRolesCsv, clearStateExportRolesCsv
} from '@domain/redux/user/role/actions'

import { createResetState } from "@domain/redux/utils/action";
import { createFulfilled, createPending, createRejected, makeResponse } from "@domain/redux/utils/state";
import { createSlice } from "@reduxjs/toolkit";
import {clearStateExportEmployeesCsv, exportEmployeesCsv} from '@domain/redux/e-plantation/employee/actions'

export const initialState = {
  createStatus: makeResponse<any, HTTPErrorType>(),
  updateStatus: makeResponse<any, HTTPErrorType>(),
  deleteStatus: makeResponse<any, HTTPErrorType>(),
  roleDetail: makeResponse<RoleType, HTTPErrorType>(),
  rolePaging: makeResponse<RolePaging, HTTPErrorType>(),
  roleList: makeResponse<RoleType[], HTTPErrorType>(),
  exportCsvStatus: makeResponse<any, HTTPErrorType>()
}

export type RoleState = typeof initialState

export const roleSlice = createSlice({
  name: 'roleSlice2',
  initialState,
  reducers: {},
  extraReducers(builder) {
    // CREATE ROLE
    builder
      .addCase(createRole.pending, createPending('createStatus'))
      .addCase(createRole.fulfilled, createFulfilled('createStatus'))
      .addCase(createRole.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateRole, createResetState('createStatus'))

      // UPDATE ROLE
      .addCase(updateRole.pending, createPending('updateStatus'))
      .addCase(updateRole.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateRole.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateRole, createResetState('updateStatus'))

      // DELETE ROLE
      .addCase(deleteRole.pending, createPending('deleteStatus'))
      .addCase(deleteRole.fulfilled, createFulfilled('deleteStatus'))
      .addCase(deleteRole.rejected, createRejected('deleteStatus'))
      .addCase(clearStateDeleteRole, createResetState('deleteStatus'))

      // DETAIL ROLE
      .addCase(getRoleDetail.pending, createPending('roleDetail'))
      .addCase(getRoleDetail.fulfilled, createFulfilled('roleDetail'))
      .addCase(getRoleDetail.rejected, createRejected('roleDetail'))

      // PAGING ROLE
      .addCase(getRolePaging.pending, createPending('rolePaging'))
      .addCase(getRolePaging.fulfilled, createFulfilled('rolePaging'))
      .addCase(getRolePaging.rejected, createRejected('rolePaging'))

      // LIST ROLE
      .addCase(getRoleList.pending, createPending('roleList'))
      .addCase(getRoleList.fulfilled, createFulfilled('roleList'))
      .addCase(getRoleList.rejected, createRejected('roleList'))

      // EXPORT STATUS
      .addCase(exportRolesCsv.pending, createPending('exportCsvStatus'))
      .addCase(exportRolesCsv.fulfilled, createFulfilled('exportCsvStatus'))
      .addCase(exportRolesCsv.rejected, createRejected('exportCsvStatus'))
      .addCase(clearStateExportRolesCsv, createResetState('exportCsvStatus'))
  }
})