import BaseService from '@domain/services/Base.abstract'
import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import { ArgsOptions } from '@app/model/ComponentProps'
import { RMHistoryPurchaseFormData, RMHistoryPurchaseListParams, RMHistoryPurchaseType } from '@app/model/RawMaterial'
import { StandardSuccessOrError } from '@app/model/ResponseType'
import * as Config from '@root/Config'
import axios from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'

const DOMAIN = Config.ROOT_DOMAIN

export class HistoryPurchase extends BaseService {
  pagingHistoryPurchase = (args: RMHistoryPurchaseListParams & ArgsOptions): StandardSuccessOrError<RMHistoryPurchaseType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/raw-materials/history/purchase/' + args.rawMaterialId, {
      headers: args.options?.headers
    })
  }

  createHistoryPurchase = (form: CreateFormType<RMHistoryPurchaseFormData>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/raw-materials/history/purchase/create', form, {
      headers: form.options?.headers
    })
  }

  updateHistoryPurchase = (form: UpdateFormType<RMHistoryPurchaseFormData>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/raw-materials/history/purchase/update/' + form.id, form, {
      headers: form.options?.headers
    })
  }

  deleteHistoryPurchase = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/raw-materials/history/purchase/delete/' + args.id, {}, {
      headers: args.options?.headers
    })
  }

  detailHistoryPurchase = (args: DetailFormType): StandardSuccessOrError<RMHistoryPurchaseType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/raw-materials/history/purchase/detail' + args.id, {
      headers: args.options?.headers
    })
  }
}