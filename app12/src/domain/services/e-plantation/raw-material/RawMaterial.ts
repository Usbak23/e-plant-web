import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import { ArgsOptions } from '@app/model/ComponentProps'
import {
  RawMaterialExportCsvParam, RawMaterialFormData,
  RawMaterialListParams,
  RawMaterialPaging,
  RawMaterialPagingParams,
  RawMaterialType,
  RawMaterialUsedFormData
} from '@app/model/RawMaterial'
import { RESTAPIResponse, StandardSuccessOrError } from '@app/model/ResponseType'
import * as Config from '@root/Config'
import axios, { AxiosResponse } from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'

const DOMAIN = Config.ROOT_DOMAIN
import BaseService from '@domain/services/Base.abstract'
import { HistoryAcceptance } from '@domain/services/e-plantation/raw-material/HistoryAcceptance'
import { HistoryPurchase } from '@domain/services/e-plantation/raw-material/HistoryPurchase'
import { cleanObject } from '@presentation/utils/data'

export class RawMaterial extends BaseService {
  historyAcceptance = new HistoryAcceptance()
  historyPurchase = new HistoryPurchase()

  create = (form: CreateFormType<RawMaterialFormData>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/raw-materials/create', form, {
      headers: form.options?.headers
    })
  }

  update = (form: UpdateFormType<RawMaterialFormData>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/raw-materials/update/' + form.id, form, {
      headers: form.options?.headers
    })
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/raw-materials/delete/' + args.id, {}, {
      headers: args.options?.headers
    })
  }

  paging = (args: RawMaterialPagingParams & ArgsOptions): StandardSuccessOrError<RawMaterialPaging> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/raw-materials/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  detail = async (args: DetailFormType): StandardSuccessOrError<RawMaterialType> => {
    const res: AxiosResponse<RESTAPIResponse<RawMaterialType>> = await axios.get(DOMAIN + '/api/eplant-server/web/v0/raw-materials/detail/' + args.id, {
      headers: args.options?.headers
    })
    return {
      ...res,
      data: {
        ...res?.data,
        response: {
          ...res?.data?.response,
          createdAt: res?.data?.response?.createdAt ? new Date(res?.data?.response?.createdAt) : res?.data?.response?.createdAt,
          updatedAt: res?.data?.response?.updatedAt ? new Date(res?.data?.response?.updatedAt) : res?.data?.response?.updatedAt,
        }
      }
    }
  }

  usedStock = (args: RawMaterialUsedFormData): StandardSuccessOrError => {
    const nextForm = _.omit(args, ['options'])
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/raw-materials/used-stock/', nextForm, {
      headers: args.options?.headers
    })
  }

  exportCsv = (args: RawMaterialExportCsvParam): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    const cleanObj = cleanObject(params)
    return super.download(DOMAIN + '/api/eplant-server/web/v0/raw-materials/export' + `${querystring.stringify(cleanObj)}`)
  }

  list = (args: RawMaterialListParams & ArgsOptions): StandardSuccessOrError<RawMaterialType[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/raw-materials/list?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }
}