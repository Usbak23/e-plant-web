import {CreateFormType, DeleteFormType, DetailFormType, UpdateFormType} from '@app/model/Base'
import {ArgsOptions} from '@app/model/ComponentProps'
import {
  DivisionExportParams, DivisionFormData, DivisionListParams, DivisionPaging, DivisionPagingParams, DivisionType
} from '@app/model/Division'
import {StandardSuccessOrError} from '@app/model/ResponseType'
import * as Config from '@root/Config'
import axios from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import {cleanObject} from '@presentation/utils/data'
import BaseService from '@domain/services/Base.abstract'

const DOMAIN = Config.ROOT_DOMAIN
export class Division extends BaseService {
  create = (form: CreateFormType<DivisionFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/divisions/create', cleanForm, {
      headers: form.options?.headers,
    })
  }

  update = (form: UpdateFormType<DivisionFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/divisions/update/' + form.id, form, {
      headers: form.options?.headers
    })
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/divisions/delete/' + args.id, {}, {
      headers: args.options?.headers
    })
  }

  detail = (args: DetailFormType): StandardSuccessOrError<DivisionType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/divisions/' + args.id, {
      headers: args.options?.headers
    })
  }

  paging = (args: DivisionPagingParams & ArgsOptions): StandardSuccessOrError<DivisionPaging> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/divisions/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  list = (args: DivisionListParams & ArgsOptions): StandardSuccessOrError<DivisionType[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/divisions/list/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  exportCsv = (args: DivisionExportParams): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/divisions/export', params, args.options?.headers)
  }
}