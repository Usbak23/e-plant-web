import { ErrorType } from '@app/model/ResponseType'
import { MyRequestPaging, MyRequestType } from '@app/model/MyRequest'
import {
  clearStateCreateMyRequest,
  clearStateDeleteMyRequest,
  clearStateUpdateMyRequest,
  clearStateProcessMyRequest,
  createMyRequest,
  deleteMyRequest,
  getMyRequestDetail,
  getMyRequestList,
  getMyRequestPaging,
  processMyRequest,
  updateMyRequest,
  clearStateGetMyRequestDetail
} from '@domain/redux/e-plantation/my-request/actions'
import { createResetState } from '@domain/redux/utils/action'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createSlice } from '@reduxjs/toolkit'

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  deleteStatus: makeResponse<any, ErrorType>(),
  myRequestsDetail: makeResponse<MyRequestType, ErrorType>(),
  myRequestsPaging: makeResponse<MyRequestPaging, ErrorType>(),
  myRequestsList: makeResponse<MyRequestType[], ErrorType>(),
  updateProcessMyRequest: makeResponse<any, ErrorType>(),
}

export type MyRequestState = typeof initialState

export const myRequestSlice = createSlice({
  name: 'myRequestSlice',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder

      // CREATE MyRequest 
      .addCase(createMyRequest.pending, createPending('createStatus'))
      .addCase(createMyRequest.fulfilled, createFulfilled('createStatus'))
      .addCase(createMyRequest.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateMyRequest, createResetState('createStatus'))

      // UPDATE MyRequest
      .addCase(updateMyRequest.pending, createPending('updateStatus'))
      .addCase(updateMyRequest.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateMyRequest.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateMyRequest, createResetState('updateStatus'))

      // DELETE MyRequest
      .addCase(deleteMyRequest.pending, createPending('deleteStatus'))
      .addCase(deleteMyRequest.fulfilled, createFulfilled('deleteStatus'))
      .addCase(deleteMyRequest.rejected, createRejected('deleteStatus'))
      .addCase(clearStateDeleteMyRequest, createResetState('deleteStatus'))

      // GET MyRequest PAGING
      .addCase(getMyRequestPaging.pending, createPending('myRequestsPaging'))
      .addCase(getMyRequestPaging.fulfilled, createFulfilled('myRequestsPaging'))
      .addCase(getMyRequestPaging.rejected, createRejected('myRequestsPaging'))

      // GET MyRequest DIVISION
      .addCase(getMyRequestDetail.pending, createPending('myRequestsDetail'))
      .addCase(getMyRequestDetail.fulfilled, createFulfilled('myRequestsDetail'))
      .addCase(getMyRequestDetail.rejected, createRejected('myRequestsDetail'))
      .addCase(clearStateGetMyRequestDetail, createResetState('myRequestsDetail'))

      // GET MyRequest LIST
      .addCase(getMyRequestList.pending, createPending('myRequestsList'))
      .addCase(getMyRequestList.fulfilled, createFulfilled('myRequestsList'))
      .addCase(getMyRequestList.rejected, createRejected('myRequestsList'))

      // UPDATE MyRequest
      .addCase(processMyRequest.pending, createPending('updateProcessMyRequest'))
      .addCase(processMyRequest.fulfilled, createFulfilled('updateProcessMyRequest'))
      .addCase(processMyRequest.rejected, createRejected('updateProcessMyRequest'))
      .addCase(clearStateProcessMyRequest, createResetState('updateProcessMyRequest'))
  }
})