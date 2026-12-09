import { ErrorType, HTTPErrorType } from '@app/model/ResponseType'
import { SPBPaging, SPBType } from '@app/model/Spb'
import {
    getSPBDetail,
    clearStateGetSPBDetail,
    createSPB,
    clearStateCreateSPB,
    updateSPB,
    clearStateUpdateSPB,
    deleteSPB,
    clearStateDeleteSPB,
    getSPBPaging,
    getSPBList,
    exportSPBCsv,
    clearStateExportSPBCsv,
} from '@domain/redux/e-plantation/spb/actions'
import { createResetState } from '@domain/redux/utils/action'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { createSlice } from '@reduxjs/toolkit'

export const initialState = {
    createStatus: makeResponse<any, ErrorType>(),
    updateStatus: makeResponse<any, ErrorType>(),
    deleteStatus: makeResponse<any, ErrorType>(),
    spbDetail: makeResponse<SPBType, ErrorType>(),
    spbPaging: makeResponse<SPBPaging, ErrorType>(),
    spbList: makeResponse<SPBType[], ErrorType>(),
    exportCsvStatus: makeResponse<any, HTTPErrorType>()
}

export type SPBState = typeof initialState

export const spbSlice = createSlice({
    name: 'spbSlice',
    initialState,
    reducers: {},
    extraReducers(builder) {
        builder
            // CREATE SPB
            .addCase(createSPB.pending, createPending('createStatus'))
            .addCase(createSPB.fulfilled, createFulfilled('createStatus'))
            .addCase(createSPB.rejected, createRejected('createStatus'))
            .addCase(clearStateCreateSPB, createResetState('createStatus'))

            // UPDATE SPB
            .addCase(updateSPB.pending, createPending('updateStatus'))
            .addCase(updateSPB.fulfilled, createFulfilled('updateStatus'))
            .addCase(updateSPB.rejected, createRejected('updateStatus'))
            .addCase(clearStateUpdateSPB, createResetState('updateStatus'))

            // DELETE SPB
            .addCase(deleteSPB.pending, createPending('deleteStatus'))
            .addCase(deleteSPB.fulfilled, createFulfilled('deleteStatus'))
            .addCase(deleteSPB.rejected, createRejected('deleteStatus'))
            .addCase(clearStateDeleteSPB, createResetState('deleteStatus'))

            // GET SPB DETAIL
            .addCase(getSPBDetail.pending, createPending('spbDetail'))
            .addCase(getSPBDetail.fulfilled, createFulfilled('spbDetail'))
            .addCase(getSPBDetail.rejected, createRejected('spbDetail'))
            .addCase(clearStateGetSPBDetail, createResetState('spbDetail'))

            // GET SPB PAGING
            .addCase(getSPBPaging.pending, createPending('spbPaging'))
            .addCase(getSPBPaging.fulfilled, createFulfilled('spbPaging'))
            .addCase(getSPBPaging.rejected, createRejected('spbPaging'))

            // GET SPB LIST
            .addCase(getSPBList.pending, createPending('spbList'))
            .addCase(getSPBList.fulfilled, createFulfilled('spbList'))
            .addCase(getSPBList.rejected, createRejected('spbList'))

            // EXPORT STATUS
            .addCase(exportSPBCsv.pending, createPending('exportCsvStatus'))
            .addCase(exportSPBCsv.fulfilled, createFulfilled('exportCsvStatus'))
            .addCase(exportSPBCsv.rejected, createRejected('exportCsvStatus'))
            .addCase(clearStateExportSPBCsv, createResetState('exportCsvStatus'))
    }
})