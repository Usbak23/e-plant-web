import { ErrorType } from '@app/model/ResponseType'
// @ts-ignore
import { GardenPKSType } from '@app/model/GardenPKS'
import {
  clearStateCreateGardenpks,
  clearStateDeleteGardenpks,
  clearStateUpdateGardenpks,
  clearStateUploadGardenpks,
  createGardenpks,
  deleteGardenpks,
  getGardenpksList,
  updateGardenpks,
  uploadGardenpks,
  getGardenpksDetail,
  getGardenpksPaging,
  exportGardenPKSsXls,
  clearStateExportGardenPKSsXls,
} from '@domain/redux/e-plantation/garden-pks/actions'
import { createResetState } from '@domain/redux/utils/action'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createSlice } from '@reduxjs/toolkit'

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  uploadStatus: makeResponse<any, ErrorType>(),
  deleteStatus: makeResponse<any, ErrorType>(),
  GardenpkssDetail: makeResponse<GardenPKSType, ErrorType>(),
  GardenpkssPaging: makeResponse<any, ErrorType>(),
  gardenpkssList: makeResponse<GardenPKSType, ErrorType>(),
  exportXlsStatus: makeResponse<any, ErrorType>()
}

export type GardenpksState = typeof initialState

export const gardenPKSSlice = createSlice({
  name: 'GardenpksSlice',
  initialState: initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder

      // CREATE Gardenpks 
      .addCase(createGardenpks.pending, createPending('createStatus'))
      .addCase(createGardenpks.fulfilled, createFulfilled('createStatus'))
      .addCase(createGardenpks.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateGardenpks, createResetState('createStatus'))

      // UPDATE Gardenpks
      .addCase(updateGardenpks.pending, createPending('updateStatus'))
      .addCase(updateGardenpks.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateGardenpks.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateGardenpks, createResetState('updateStatus'))

      // UPLOAD Gardenpks
      .addCase(uploadGardenpks.pending, createPending('uploadStatus'))
      .addCase(uploadGardenpks.fulfilled, createFulfilled('uploadStatus'))
      .addCase(uploadGardenpks.rejected, createRejected('uploadStatus'))
      .addCase(clearStateUploadGardenpks, createResetState('uploadStatus'))

      // DELETE Gardenpks
      .addCase(deleteGardenpks.pending, createPending('deleteStatus'))
      .addCase(deleteGardenpks.fulfilled, createFulfilled('updateStatus'))
      .addCase(deleteGardenpks.rejected, createRejected('deleteStatus'))
      .addCase(clearStateDeleteGardenpks, createResetState('deleteStatus'))

      // GET Gardenpks PAGING
      .addCase(getGardenpksPaging.pending, createPending('GardenpkssPaging'))
      .addCase(getGardenpksPaging.fulfilled, createFulfilled('GardenpkssPaging'))
      .addCase(getGardenpksPaging.rejected, createRejected('GardenpkssPaging'))

      // GET Gardenpks DETAIL
      .addCase(getGardenpksDetail.pending, createPending('GardenpkssDetail'))
      .addCase(getGardenpksDetail.fulfilled, createFulfilled('GardenpkssDetail'))
      .addCase(getGardenpksDetail.rejected, createRejected('GardenpkssDetail'))

      // GET Gardenpks LIST
      .addCase(getGardenpksList.pending, createPending('gardenpkssList'))
      .addCase(getGardenpksList.fulfilled, createFulfilled('gardenpkssList'))
      .addCase(getGardenpksList.rejected, createRejected('gardenpkssList'))

      // EXPORT STATUS
      .addCase(exportGardenPKSsXls.pending, createPending('exportXlsStatus'))
      .addCase(exportGardenPKSsXls.fulfilled, createFulfilled('exportXlsStatus'))
      .addCase(exportGardenPKSsXls.rejected, createRejected('exportXlsStatus'))
      .addCase(clearStateExportGardenPKSsXls, createResetState('exportXlsStatus'))
  }
})