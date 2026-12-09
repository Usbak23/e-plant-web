import {CreateFormType, DeleteFormType, DetailFormType, UpdateFormType} from '@app/model/Base'
import {ArgsOptions} from '@app/model/ComponentProps'
import {
  CensusExportParams, CensusFormData, CensusListParams, CensusPaging, CensusPagingParams, CensusType
} from '@app/model/Census'
import {StandardSuccessOrError} from '@app/model/ResponseType'
import * as Config from '@root/Config'
import axios from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import {cleanObject} from '@presentation/utils/data'
import BaseService from '@domain/services/Base.abstract'

const DOMAIN = Config.ROOT_DOMAIN
export class Census extends BaseService {
  create = (form: CreateFormType<CensusFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/censuses/create', cleanForm, {
      headers: form.options?.headers,
    })
  }

  update = (form: UpdateFormType<CensusFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/censuses/update/' + form.id, form, {
      headers: form.options?.headers
    })
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/censuses/delete/' + args.id, {}, {
      headers: args.options?.headers
    })
  }

  detail = (args: DetailFormType): StandardSuccessOrError<CensusType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/censuses/' + args.id, {
      headers: args.options?.headers
    })
  }

  paging = (args: CensusPagingParams & ArgsOptions): StandardSuccessOrError<CensusPaging> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/censuses/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  exportCsv = (args: CensusExportParams): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/censuses/export', params, args.options?.headers)
  }
}