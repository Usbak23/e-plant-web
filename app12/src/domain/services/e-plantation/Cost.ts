import {CreateFormType, DeleteFormType, DetailFormType, UpdateFormType} from '@app/model/Base'
import {ArgsOptions} from '@app/model/ComponentProps'
import {
  CostExportParams, CostFormData, CostListParams, CostPaging, CostPagingParams, CostType
} from '@app/model/Cost'
import {StandardSuccessOrError} from '@app/model/ResponseType'
import * as Config from '@root/Config'
import axios from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import {cleanObject} from '@presentation/utils/data'
import BaseService from '@domain/services/Base.abstract'

const DOMAIN = Config.ROOT_DOMAIN
export class Cost extends BaseService {
  create = (form: CreateFormType<CostFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/costs/create', cleanForm, {
      headers: form.options?.headers,
    })
  }

  update = (form: UpdateFormType<CostFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/costs/update/' + form.id, form, {
      headers: form.options?.headers
    })
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/costs/delete/' + args.id, {}, {
      headers: args.options?.headers
    })
  }

  // detail = (args: DetailFormType): StandardSuccessOrError<CostType> => {
  //   return axios.get(DOMAIN + '/api/eplant-server/web/v0/costs/' + args.id, {
  //     headers: args.options?.headers
  //   })
  // }

  paging = (args: CostPagingParams & ArgsOptions): StandardSuccessOrError<CostPaging> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/costs/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  list = (args: CostListParams & ArgsOptions): StandardSuccessOrError<CostType[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/costs/list/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  exportCsv = (args: CostExportParams): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/costs/export', params, args.options?.headers)
  }
}