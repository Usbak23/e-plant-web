import BaseService from '@domain/services/Base.abstract'
import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import { ArgsOptions } from '@app/model/ComponentProps'
import {
  RMHistoryAcceptanceFormData, RMHistoryAcceptancePaging,
  RMHistoryAcceptancePagingParams,
  RMHistoryAcceptanceType,
  RMHistoryPurchaseFormData
} from '@app/model/RawMaterial'
import { StandardSuccessOrError } from '@app/model/ResponseType'
import * as Config from '@root/Config'
import axios from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'

const DOMAIN = Config.ROOT_DOMAIN

export class HistoryAcceptance extends BaseService {
  pagingHistoryAcceptance = (args: RMHistoryAcceptancePagingParams & ArgsOptions): StandardSuccessOrError<RMHistoryAcceptancePagingParams> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/raw-materials/history/acceptance/' + args.rawMaterialId, {
      headers: args.options?.headers
    })
  }

  createHistoryAcceptance = (form: RMHistoryAcceptanceFormData & { rawMaterialHistoryId: string }): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/raw-materials/history/acceptance/create', form, {
      headers: form.options?.headers
    })
  }

  updateHistoryAcceptance = (form: UpdateFormType<RMHistoryAcceptanceFormData>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/raw-materials/history/acceptance/update/' + form.id, form, {
      headers: form.options?.headers
    })
  }

  deleteHistoryAcceptance = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/raw-materials/history/acceptance/delete/' + args.id, {}, {
      headers: args.options?.headers
    })
  }

  detailHistoryAcceptance = (args: DetailFormType): StandardSuccessOrError<RMHistoryAcceptanceType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/raw-materials/history/acceptance/detail' + args.id, {
      headers: args.options?.headers
    })
  }
}