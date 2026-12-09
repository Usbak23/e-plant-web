import {BlockPaging, BlockType} from '@app/model/Block'
import {ErrorType, HTTPErrorType} from '@app/model/ResponseType'
import {
  clearStateCreateBlock,
  clearStateDeleteBlock, clearStateExportBlocksCsv,
  clearStateUpdateBlock,
  createBlock,
  deleteBlock,
  exportBlocksCsv,
  getBlockDetail,
  getBlockList,
  getBlockListForeman,
  getBlockPaging,
  updateBlock
} from '@domain/redux/e-plantation/block/actions'
import {createResetState} from '@domain/redux/utils/action'
import {createFulfilled, createPending, createRejected, makeResponse} from '@domain/redux/utils/state'
import {createSlice, current} from '@reduxjs/toolkit'

export const initialState = {
  createStatus: makeResponse<any, ErrorType>(),
  updateStatus: makeResponse<any, ErrorType>(),
  deleteStatus: makeResponse<any, ErrorType>(),
  blockDetail: makeResponse<BlockType, ErrorType>(),
  blocksPaging: makeResponse<BlockPaging, ErrorType>(),
  blocksList: makeResponse<BlockType[], ErrorType>(),
  blocksListForeman: makeResponse<BlockType[], ErrorType>(),
  exportCsvStatus: makeResponse<any, HTTPErrorType>()
}

export type BlockState = typeof initialState

export const blockSlice = createSlice({
  name: 'blockSlice',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      // CREATE BLOCK
      .addCase(createBlock.pending, createPending('createStatus'))
      .addCase(createBlock.fulfilled, createFulfilled('createStatus'))
      .addCase(createBlock.rejected, createRejected('createStatus'))
      .addCase(clearStateCreateBlock, createResetState('createStatus'))

      // UPDATE BLOCK
      .addCase(updateBlock.pending, createPending('updateStatus'))
      .addCase(updateBlock.fulfilled, createFulfilled('updateStatus'))
      .addCase(updateBlock.rejected, createRejected('updateStatus'))
      .addCase(clearStateUpdateBlock, createResetState('updateStatus'))

      // DELETE BLOCK
      .addCase(deleteBlock.pending, createPending('deleteStatus'))
      .addCase(deleteBlock.fulfilled, createFulfilled('deleteStatus'))
      .addCase(deleteBlock.rejected, createRejected('deleteStatus'))
      .addCase(clearStateDeleteBlock, createResetState('deleteStatus'))

      // GET BLOCK DETAIL
      .addCase(getBlockDetail.pending, createPending('blockDetail'))
      .addCase(getBlockDetail.fulfilled, createFulfilled('blockDetail'))
      .addCase(getBlockDetail.rejected, createRejected('blockDetail'))

      // GET BLOCK PAGING
      .addCase(getBlockPaging.pending, createPending('blocksPaging'))
      .addCase(getBlockPaging.fulfilled, createFulfilled('blocksPaging'))
      .addCase(getBlockPaging.rejected, createRejected('blocksPaging'))

      // GET BLOCK LIST
      .addCase(getBlockList.pending, createPending('blocksList'))
      .addCase(getBlockList.fulfilled, createFulfilled('blocksList'))
      .addCase(getBlockList.rejected, createRejected('blocksList'))

      // GET BLOCK LISTFOREMAN
      .addCase(getBlockListForeman.pending, createPending('blocksListForeman'))
      .addCase(getBlockListForeman.fulfilled, createFulfilled('blocksListForeman'))
      .addCase(getBlockListForeman.rejected, createRejected('blocksListForeman'))

      // EXPORT STATUS
      .addCase(exportBlocksCsv.pending, createPending('exportCsvStatus'))
      .addCase(exportBlocksCsv.fulfilled, createFulfilled('exportCsvStatus'))
      .addCase(exportBlocksCsv.rejected, createRejected('exportCsvStatus'))
      .addCase(clearStateExportBlocksCsv, createResetState('exportCsvStatus'))
  }
})