import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import {
  RMHistoryAcceptanceFormData, RMHistoryAcceptancePaging,
  RMHistoryAcceptancePagingParams,
  RMHistoryPurchasePagingParams
} from '@app/model/RawMaterial'
import {
  CREATE_RAWMATERIAL_HISTORYACCEPTANCE_CLEAR_STATE,
  CREATE_RAWMATERIAL_HISTORYACCEPTANCE_REQUEST,
  DELETE_RAWMATERIAL_HISTORYACCEPTANCE_CLEAR_STATE,
  DELETE_RAWMATERIAL_HISTORYACCEPTANCE_REQUEST, GET_RAWMATERIAL_HISTORYACCEPTANCE_DETAIL_REQUEST,
  GET_RAWMATERIAL_HISTORYACCEPTANCE_PAGING_REQUEST,
  UPDATE_RAWMATERIAL_HISTORYACCEPTANCE_CLEAR_STATE,
  UPDATE_RAWMATERIAL_HISTORYACCEPTANCE_REQUEST
} from '@domain/redux/e-plantation/raw-material/history-acceptance/constants'
import { DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import { createAction } from '@reduxjs/toolkit'

export const getRMHistoryAcceptancePaging =
  actionThunk<ReturnType<System['ePlantation']['rawMaterial']['historyAcceptance']['pagingHistoryAcceptance']>, RMHistoryAcceptancePagingParams>(
    GET_RAWMATERIAL_HISTORYACCEPTANCE_PAGING_REQUEST, {
      requestFn: System.instance.ePlantation.rawMaterial.historyAcceptance.pagingHistoryAcceptance
    })

export const createRMHistoryAcceptance =
  actionThunk<ReturnType<System['ePlantation']['rawMaterial']['historyAcceptance']['createHistoryAcceptance']>, RMHistoryAcceptanceFormData & { rawMaterialHistoryId: string }>(
    CREATE_RAWMATERIAL_HISTORYACCEPTANCE_REQUEST, {
      requestFn: System.instance.ePlantation.rawMaterial.historyAcceptance.createHistoryAcceptance
    })

export const clearStateCreateRMHistoryAcceptance = createAction(CREATE_RAWMATERIAL_HISTORYACCEPTANCE_CLEAR_STATE)

export const updateRMHistoryAcceptance =
  actionThunk<ReturnType<System['ePlantation']['rawMaterial']['historyAcceptance']['updateHistoryAcceptance']>, UpdateFormType<RMHistoryAcceptanceFormData>>(
    UPDATE_RAWMATERIAL_HISTORYACCEPTANCE_REQUEST, {
      requestFn: System.instance.ePlantation.rawMaterial.historyAcceptance.updateHistoryAcceptance
    })

export const clearStateUpdateRMHistoryAcceptance = createAction(UPDATE_RAWMATERIAL_HISTORYACCEPTANCE_CLEAR_STATE)

export const deleteRMHistoryAcceptance =
  actionThunk<ReturnType<System['ePlantation']['rawMaterial']['historyAcceptance']['deleteHistoryAcceptance']>, DeleteFormType>(
    DELETE_RAWMATERIAL_HISTORYACCEPTANCE_REQUEST, {
      requestFn: System.instance.ePlantation.rawMaterial.historyAcceptance.deleteHistoryAcceptance
    })

export const clearStateDeleteRMHistoryAcceptance = createAction(DELETE_RAWMATERIAL_HISTORYACCEPTANCE_CLEAR_STATE)

export const getRMHistoryAcceptanceDetail =
  actionThunk<ReturnType<System['ePlantation']['rawMaterial']['historyAcceptance']['detailHistoryAcceptance']>, DetailFormType>(
    GET_RAWMATERIAL_HISTORYACCEPTANCE_DETAIL_REQUEST, {
      requestFn: System.instance.ePlantation.rawMaterial.historyAcceptance.detailHistoryAcceptance
    })