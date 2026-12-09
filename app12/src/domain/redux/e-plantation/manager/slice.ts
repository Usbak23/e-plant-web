import { ManagerType } from "@app/model/Manager";
import { ErrorType } from "@app/model/ResponseType";
import { getManagerList } from "@domain/redux/e-plantation/manager/actions";
import { createFulfilled, createPending, createRejected, makeResponse } from "@domain/redux/utils/state";
import { createSlice } from "@reduxjs/toolkit";

export const initialState = {
  managers: makeResponse<ManagerType[], ErrorType>(),
}

export type ManagerState = typeof initialState

export const managerSlice = createSlice({
  name: 'managerSlice',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // GET USER LIST
      .addCase(getManagerList.pending, createPending('managers'))
      .addCase(getManagerList.fulfilled, createFulfilled('managers'))
      .addCase(getManagerList.rejected, createRejected('managers'))
  }
})