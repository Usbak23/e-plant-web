import { ErrorType } from '@app/model/ResponseType'
import { FertilizationType } from '@app/model/Fertilization'
import {
  clearStateCreateFertilization,
  clearStateDeleteFertilization,
  clearStateUpdateFertilization,
  createFertilization,
  deleteFertilization,
  getFertilizationDetail,
  getFertilizationPaging,
  updateFertilization,
} from '@domain/redux/e-plantation/fertilization/actions'
import { createResetState } from '@domain/redux/utils/action'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createSlice } from '@reduxjs/toolkit'

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  deleteStatus: makeResponse<any, ErrorType>(),
  fertilizationsDetail: makeResponse<FertilizationType, ErrorType>(),
  fertilizationsPaging: makeResponse<any, ErrorType>(),
}

export type FertilizationState = typeof initialState

export const fertilizationSlice = createSlice({
  name: 'FertilizationSlice',
  initialState: initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder

      // CREATE Fertilization 
      .addCase(createFertilization.pending, createPending('createStatus'))
      .addCase(createFertilization.fulfilled, createFulfilled('createStatus'))
      .addCase(createFertilization.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateFertilization, createResetState('createStatus'))

      // UPDATE Fertilization
      .addCase(updateFertilization.pending, createPending('updateStatus'))
      .addCase(updateFertilization.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateFertilization.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateFertilization, createResetState('updateStatus'))

      // DELETE Fertilization
      .addCase(deleteFertilization.pending, createPending('deleteStatus'))
      .addCase(deleteFertilization.fulfilled, createFulfilled('updateStatus'))
      .addCase(deleteFertilization.rejected, createRejected('deleteStatus'))
      .addCase(clearStateDeleteFertilization, createResetState('deleteStatus'))

      // GET Fertilization PAGING
      .addCase(getFertilizationPaging.pending, createPending('fertilizationsPaging'))
      .addCase(getFertilizationPaging.fulfilled, createFulfilled('fertilizationsPaging'))
      .addCase(getFertilizationPaging.rejected, createRejected('fertilizationsPaging'))

      // GET Fertilization DIVISION
      .addCase(getFertilizationDetail.pending, createPending('fertilizationsDetail'))
      .addCase(getFertilizationDetail.fulfilled, createFulfilled('fertilizationsDetail'))
      .addCase(getFertilizationDetail.rejected, createRejected('fertilizationsDetail'))
  }
})