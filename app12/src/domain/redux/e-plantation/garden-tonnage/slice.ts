import { ErrorType } from '@app/model/ResponseType'
import { GardenTonnageType } from '@app/model/GardenTonnage'
import {
  clearStateCreateGardentonnage,
  clearStateDeleteGardentonnage,
  clearStateUpdateGardentonnage,
  clearStateUploadGardentonnage,
  createGardentonnage,
  deleteGardentonnage,
  getGardentonnageList,
  updateGardentonnage,
  uploadGardentonnage,
  getGardentonnageDetail,
  getGardentonnagePaging,
  exportGardenTonnagesXls,
  clearStateExportGardenTonnagesXls,
  clearStateGetGardentonnagePaging,
  downloadGardenTonnageXls,
  clearDownloadGardenTonnageXls
} from '@domain/redux/e-plantation/garden-tonnage/actions'
import { createResetState } from '@domain/redux/utils/action'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createSlice } from '@reduxjs/toolkit'

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  uploadStatus: makeResponse<any, ErrorType>(),
  deleteStatus: makeResponse<any, ErrorType>(),
  gardentonnagesDetail: makeResponse<GardenTonnageType, ErrorType>(),
  gardentonnagesPaging: makeResponse<any, ErrorType>(),
  gardentonnagesList: makeResponse<GardenTonnageType, ErrorType>(),
  exportXlsStatus: makeResponse<any, ErrorType>(),
  downloadXlsStatus: makeResponse<any, ErrorType>(),
}

export type GardentonnageState = typeof initialState

export const gardenTonnageSlice = createSlice({
  name: 'GardentonnageSlice',
  initialState: initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder

      // CREATE Gardentonnage 
      .addCase(createGardentonnage.pending, createPending('createStatus'))
      .addCase(createGardentonnage.fulfilled, createFulfilled('createStatus'))
      .addCase(createGardentonnage.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateGardentonnage, createResetState('createStatus'))

      // UPDATE Gardentonnage
      .addCase(updateGardentonnage.pending, createPending('updateStatus'))
      .addCase(updateGardentonnage.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateGardentonnage.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateGardentonnage, createResetState('updateStatus'))

      // UPLOAD Gardentonnage
      .addCase(uploadGardentonnage.pending, createPending('uploadStatus'))
      .addCase(uploadGardentonnage.fulfilled, createFulfilled('uploadStatus'))
      .addCase(uploadGardentonnage.rejected, createRejected('uploadStatus'))
      .addCase(clearStateUploadGardentonnage, createResetState('uploadStatus'))

      // DELETE Gardentonnage
      .addCase(deleteGardentonnage.pending, createPending('deleteStatus'))
      .addCase(deleteGardentonnage.fulfilled, createFulfilled('updateStatus'))
      .addCase(deleteGardentonnage.rejected, createRejected('deleteStatus'))
      .addCase(clearStateDeleteGardentonnage, createResetState('deleteStatus'))

      // GET Gardentonnage PAGING
      .addCase(getGardentonnagePaging.pending, createPending('gardentonnagesPaging'))
      .addCase(getGardentonnagePaging.fulfilled, createFulfilled('gardentonnagesPaging'))
      .addCase(getGardentonnagePaging.rejected, createRejected('gardentonnagesPaging'))
      .addCase(clearStateGetGardentonnagePaging, createResetState('gardentonnagesPaging'))

      // GET Gardentonnage DETAIL
      .addCase(getGardentonnageDetail.pending, createPending('gardentonnagesDetail'))
      .addCase(getGardentonnageDetail.fulfilled, createFulfilled('gardentonnagesDetail'))
      .addCase(getGardentonnageDetail.rejected, createRejected('gardentonnagesDetail'))

      // GET Gardentonnage LIST
      .addCase(getGardentonnageList.pending, createPending('gardentonnagesList'))
      .addCase(getGardentonnageList.fulfilled, createFulfilled('gardentonnagesList'))
      .addCase(getGardentonnageList.rejected, createRejected('gardentonnagesList'))

      // EXPORT STATUS
      .addCase(exportGardenTonnagesXls.pending, createPending('exportXlsStatus'))
      .addCase(exportGardenTonnagesXls.fulfilled, createFulfilled('exportXlsStatus'))
      .addCase(exportGardenTonnagesXls.rejected, createRejected('exportXlsStatus'))
      .addCase(clearStateExportGardenTonnagesXls, createResetState('exportXlsStatus'))

      // DOWNLOAD STATUS
      .addCase(downloadGardenTonnageXls.pending, createPending('downloadXlsStatus'))
      .addCase(downloadGardenTonnageXls.fulfilled, createFulfilled('downloadXlsStatus'))
      .addCase(downloadGardenTonnageXls.rejected, createRejected('downloadXlsStatus'))
      .addCase(clearDownloadGardenTonnageXls, createResetState('downloadXlsStatus'))
}
})