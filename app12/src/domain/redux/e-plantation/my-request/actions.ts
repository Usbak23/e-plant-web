import { CreateFormType, UpdateFormType, DeleteFormType, DetailFormType } from '@app/model/Base'
import { MyRequestFormData, MyRequestPagingParams, MyRequestListParams, RequestReasonFormData } from '@app/model/MyRequest'
import {
  CREATE_MYREQUEST_CLEAR_STATE,
  CREATE_MYREQUEST_REQUEST,
  GET_MYREQUEST_PAGING_REQUEST,
  UPDATE_MYREQUEST_CLEAR_STATE,
  DELETE_MYREQUEST_REQUEST,
  UPDATE_MYREQUEST_REQUEST,
  DELETE_MYREQUEST_CLEAR_STATE,
  GET_MYREQUEST_DETAIL_REQUEST,
  GET_MYREQUEST_LIST_REQUEST,
  UPDATE_MYREQUEST_PROCESS_CLEAR_STATE,
  UPDATE_MYREQUEST_PROCESS_REQUEST,
  GET_MYREQUEST_DETAIL_REQUEST_CLEAR_STATE
} from '@domain/redux/e-plantation/my-request/constants'
import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { createAction } from '@reduxjs/toolkit'

type CreateMyRequestReturnType = ReturnType<System['ePlantation']['myRequest']['create']>
export const createMyRequest = actionThunk<CreateMyRequestReturnType, CreateFormType<MyRequestFormData>>(CREATE_MYREQUEST_REQUEST, {
  requestFn: System.instance.ePlantation.myRequest.create
})

export const clearStateCreateMyRequest = createAction(CREATE_MYREQUEST_CLEAR_STATE)

export const updateMyRequest = actionThunk<ReturnType<System['ePlantation']['myRequest']['update']>, UpdateFormType<MyRequestFormData>>(UPDATE_MYREQUEST_REQUEST, {
  requestFn: System.instance.ePlantation.myRequest.update
})

export const clearStateUpdateMyRequest = createAction(UPDATE_MYREQUEST_CLEAR_STATE)

export const deleteMyRequest = actionThunk<ReturnType<System['ePlantation']['myRequest']['delete']>, DeleteFormType>(DELETE_MYREQUEST_REQUEST, {
  requestFn: System.instance.ePlantation.myRequest.delete
})

export const clearStateDeleteMyRequest = createAction(DELETE_MYREQUEST_CLEAR_STATE)

export const getMyRequestDetail = actionThunk<ReturnType<System['ePlantation']['myRequest']['detail']>, DetailFormType>(GET_MYREQUEST_DETAIL_REQUEST, {
  requestFn: System.instance.ePlantation.myRequest.detail
})

export const clearStateGetMyRequestDetail = createAction(GET_MYREQUEST_DETAIL_REQUEST_CLEAR_STATE)

export const getMyRequestPaging = actionThunk<ReturnType<System['ePlantation']['myRequest']['paging']>, MyRequestPagingParams>(GET_MYREQUEST_PAGING_REQUEST, {
  requestFn: System.instance.ePlantation.myRequest.paging
})

export const getMyRequestList = actionThunk<ReturnType<System['ePlantation']['myRequest']['list']>, MyRequestListParams>(GET_MYREQUEST_LIST_REQUEST, {
  requestFn: System.instance.ePlantation.myRequest.list
})

export const processMyRequest = actionThunk<ReturnType<System['ePlantation']['myRequest']['process']>, UpdateFormType<RequestReasonFormData>>(UPDATE_MYREQUEST_PROCESS_REQUEST, {
  requestFn: System.instance.ePlantation.myRequest.process
})

export const clearStateProcessMyRequest = createAction(UPDATE_MYREQUEST_PROCESS_CLEAR_STATE)
