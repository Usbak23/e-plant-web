import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { RMHistoryPurchaseFormData, RMHistoryPurchasePagingParams } from '@app/model/RawMaterial'
import {
  CREATE_RAWMATERIAL_HISTORYPURCHASE_REQUEST,
  GET_RAWMATERIAL_HISTORYPURCHASE_PAGING_REQUEST,
  UPDATE_RAWMATERIAL_HISTORYPURCHASE_REQUEST,
  UPDATE_RAWMATERIAL_HISTORYPURCHASE_CLEAR_STATE,
  DELETE_RAWMATERIAL_HISTORYPURCHASE_REQUEST,
  DELETE_RAWMATERIAL_HISTORYPURCHASE_CLEAR_STATE,
  GET_RAWMATERIAL_HISTORYPURCHASE_DETAIL_REQUEST, CREATE_RAWMATERIAL_HISTORYPURCHASE_CLEAR_STATE
} from '@domain/redux/e-plantation/raw-material/history-purchase/constants'
import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import { createAction } from '@reduxjs/toolkit'

export const getRMHistoryPurchasePaging =
  actionThunk<ReturnType<System['ePlantation']['rawMaterial']['historyPurchase']['pagingHistoryPurchase']>, RMHistoryPurchasePagingParams>(
    GET_RAWMATERIAL_HISTORYPURCHASE_PAGING_REQUEST, {
      requestFn: System.instance.ePlantation.rawMaterial.historyPurchase.pagingHistoryPurchase
    })

export const createRMHistoryPurchase =
  actionThunk<ReturnType<System['ePlantation']['rawMaterial']['historyPurchase']['createHistoryPurchase']>, CreateFormType<RMHistoryPurchaseFormData>>(
    CREATE_RAWMATERIAL_HISTORYPURCHASE_REQUEST, {
      requestFn: System.instance.ePlantation.rawMaterial.historyPurchase.createHistoryPurchase
    })

export const clearStateCreateRMHistoryPurchase = createAction(CREATE_RAWMATERIAL_HISTORYPURCHASE_CLEAR_STATE)

export const updateRMHistoryPurchase =
  actionThunk<ReturnType<System['ePlantation']['rawMaterial']['historyPurchase']['updateHistoryPurchase']>, UpdateFormType<RMHistoryPurchaseFormData>>(
    UPDATE_RAWMATERIAL_HISTORYPURCHASE_REQUEST, {
      requestFn: System.instance.ePlantation.rawMaterial.historyPurchase.updateHistoryPurchase
    })

export const clearStateUpdateRMHistoryPurchase = createAction(UPDATE_RAWMATERIAL_HISTORYPURCHASE_CLEAR_STATE)

export const deleteRMHistoryPurchase =
  actionThunk<ReturnType<System['ePlantation']['rawMaterial']['historyPurchase']['deleteHistoryPurchase']>, DeleteFormType>(
    DELETE_RAWMATERIAL_HISTORYPURCHASE_REQUEST, {
      requestFn: System.instance.ePlantation.rawMaterial.historyPurchase.deleteHistoryPurchase
    })

export const clearStateDeleteRMHistoryPurchase = createAction(DELETE_RAWMATERIAL_HISTORYPURCHASE_CLEAR_STATE)

export const getRMHistoryPurchaseDetail =
  actionThunk<ReturnType<System['ePlantation']['rawMaterial']['historyPurchase']['detailHistoryPurchase']>, DetailFormType>(
    GET_RAWMATERIAL_HISTORYPURCHASE_DETAIL_REQUEST, {
      requestFn: System.instance.ePlantation.rawMaterial.historyPurchase.detailHistoryPurchase
    })