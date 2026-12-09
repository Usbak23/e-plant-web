import { RolePaging, RoleType } from "@app/model/Role";
import { ErrorType } from "@app/model/ResponseType";
import {
  clearStateCreateRole,
  clearStateDeleteRole,
  clearStateUpdateRole,
  createRole,
  deleteRole,
  getRoleDetail,
  getRolePaging,
  updateRole,
} from '@domain/redux/e-plantation/role/actions'

import { createResetState } from "@domain/redux/utils/action";
import { createFulfilled, createPending, createRejected, makeResponse } from "@domain/redux/utils/state";
import { createSlice } from "@reduxjs/toolkit";

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  deleteStatus: makeResponse<any, ErrorType>(),
  roleDetail: makeResponse<RoleType, ErrorType>(),
  rolePaging: makeResponse<RolePaging, ErrorType>(),
}

export type RoleState = typeof initialState

export const roleSlice = createSlice({
  name: 'roleSlice',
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
      .addCase(getRoleDetail.pending, createPending('detailStatus'))
      .addCase(getRoleDetail.fulfilled, createFulfilled('detailStatus'))
      .addCase(getRoleDetail.rejected, createRejected('detailStatus'))

      // PAGING ROLE
      .addCase(getRolePaging.pending, createPending('rolePaging'))
      .addCase(getRolePaging.fulfilled, createFulfilled('rolePaging'))
      .addCase(getRolePaging.rejected, createRejected('rolePaging'))
  }
})