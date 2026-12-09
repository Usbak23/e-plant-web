import { ErrorType, HTTPErrorType } from '@app/model/ResponseType'
import {
  clearStateCreateRawMaterial,
  clearStateDeleteRawMaterial,
  clearStateExportRawMaterialCsv,
  clearStateUpdateRawMaterial, clearStateUsedStockRawMaterial,
  createRawMaterial,
  deleteRawMaterial,
  exportRawMaterialCsv,
  getRawMaterialDetail,
  getRawMaterialPaging,
  updateRawMaterial,
  usedStockRawMaterial,
  getRawMaterialList,
} from '@domain/redux/e-plantation/raw-material/actions'
import { createResetState } from '@domain/redux/utils/action'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createSlice } from '@reduxjs/toolkit'
import { RawMaterial } from '@domain/services/e-plantation/raw-material/RawMaterial'
import { UnboxPromise } from '@app/model/Base'
import { RawMaterialType } from '@app/model/RawMaterial'

export const initialState = {
  createStatus: makeResponse<UnboxPromise<ReturnType<RawMaterial['create']>>['data']['response'], HTTPErrorType>(),
  updateStatus: makeResponse<UnboxPromise<ReturnType<RawMaterial['update']>>['data']['response'], HTTPErrorType>(),
  deleteStatus: makeResponse<UnboxPromise<ReturnType<RawMaterial['delete']>>['data']['response'], HTTPErrorType>(),
  rawMaterialDetail: makeResponse<UnboxPromise<ReturnType<RawMaterial['detail']>>['data']['response'], HTTPErrorType>(),
  rawMaterialPaging: makeResponse<UnboxPromise<ReturnType<RawMaterial['paging']>>['data']['response'], HTTPErrorType>(),
  exportStatus: makeResponse<UnboxPromise<ReturnType<RawMaterial['exportCsv']>>['data']['response'], HTTPErrorType>(),
  usedStockStatus: makeResponse<UnboxPromise<ReturnType<RawMaterial['usedStock']>>['data']['response'], HTTPErrorType>(),
  rawMaterialList: makeResponse<RawMaterialType[], ErrorType>()
}

export type RawMaterialState = typeof initialState

export const rawMaterialSlice = createSlice({
  name: 'rawMaterialSlice',
  initialState: initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // CREATE RAW MATERIAL 
      .addCase(createRawMaterial.pending, createPending(Object.keys(initialState)[0]))
      .addCase(createRawMaterial.fulfilled, createFulfilled(Object.keys(initialState)[0]))
      .addCase(createRawMaterial.rejected, createRejected(Object.keys(initialState)[0]))
      .addCase(clearStateCreateRawMaterial, createResetState(Object.keys(initialState)[0]))

      // UPDATE RAW MATERIAL
      .addCase(updateRawMaterial.pending, createPending(Object.keys(initialState)[1]))
      .addCase(updateRawMaterial.fulfilled, createFulfilled(Object.keys(initialState)[1]))
      .addCase(updateRawMaterial.rejected, createRejected(Object.keys(initialState)[1]))
      .addCase(clearStateUpdateRawMaterial, createResetState(Object.keys(initialState)[1]))

      // DELETE RAW MATERIAL
      .addCase(deleteRawMaterial.pending, createPending(Object.keys(initialState)[2]))
      .addCase(deleteRawMaterial.fulfilled, createFulfilled(Object.keys(initialState)[2]))
      .addCase(deleteRawMaterial.rejected, createRejected(Object.keys(initialState)[2]))
      .addCase(clearStateDeleteRawMaterial, createResetState(Object.keys(initialState)[2]))

      // GET RAW MATERIAL PAGING
      .addCase(getRawMaterialPaging.pending, createPending(Object.keys(initialState)[4]))
      .addCase(getRawMaterialPaging.fulfilled, createFulfilled(Object.keys(initialState)[4]))
      .addCase(getRawMaterialPaging.rejected, createRejected(Object.keys(initialState)[4]))

      // GET RAW MATERIAL LIST
      .addCase(getRawMaterialList.pending, createPending('rawMaterialList'))
      .addCase(getRawMaterialList.fulfilled, createFulfilled('rawMaterialList'))
      .addCase(getRawMaterialList.rejected, createRejected('rawMaterialList'))

      // GET RAW MATERIAL
      .addCase(getRawMaterialDetail.pending, createPending(Object.keys(initialState)[3]))
      .addCase(getRawMaterialDetail.fulfilled, createFulfilled(Object.keys(initialState)[3]))
      .addCase(getRawMaterialDetail.rejected, createRejected(Object.keys(initialState)[3]))

      // EXPORT CSV RAW MATERIAL
      .addCase(exportRawMaterialCsv.pending, createPending(Object.keys(initialState)[5]))
      .addCase(exportRawMaterialCsv.fulfilled, createFulfilled(Object.keys(initialState)[5]))
      .addCase(exportRawMaterialCsv.rejected, createRejected(Object.keys(initialState)[5]))
      .addCase(clearStateExportRawMaterialCsv, createResetState(Object.keys(initialState)[5]))

      // USED STOCK RAW MATERIAL
      .addCase(usedStockRawMaterial.pending, createPending(Object.keys(initialState)[6]))
      .addCase(usedStockRawMaterial.fulfilled, createFulfilled(Object.keys(initialState)[6]))
      .addCase(usedStockRawMaterial.rejected, createRejected(Object.keys(initialState)[6]))
      .addCase(clearStateUsedStockRawMaterial, createResetState(Object.keys(initialState)[6]))
  }
})