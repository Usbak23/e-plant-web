import {CreateFormType, DeleteFormType, DetailFormType, UpdateFormType} from '@app/model/Base'
import {ArgsOptions} from '@app/model/ComponentProps'
import {
  SubActivityExportParams, SubActivityFormData, SubActivityListParams, SubActivityPaging, SubActivityPagingParams, SubActivityType
} from '@app/model/SubActivity'
import {StandardSuccessOrError} from '@app/model/ResponseType'
import * as Config from '@root/Config'
import axios from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import {cleanObject} from '@presentation/utils/data'
import BaseService from '@domain/services/Base.abstract'

const DOMAIN = Config.ROOT_DOMAIN
export class SubActivity extends BaseService {
  create = (form: CreateFormType<SubActivityFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/subactivity/create', cleanForm, {
      headers: form.options?.headers,
    })
  }

  update = (form: UpdateFormType<SubActivityFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/subactivity/update/' + form.id, cleanForm, {
      headers: form.options?.headers
    })
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/subactivity/delete/' + args.id, {}, {
      headers: args.options?.headers
    })
  }

  // detail = (args: DetailFormType): StandardSuccessOrError<SubActivityType> => {
  //   return axios.get(DOMAIN + '/api/eplant-server/web/v0/subactivity/' + args.id, {
  //     headers: args.options?.headers
  //   })
  // }

  paging = (args: SubActivityPagingParams & ArgsOptions): StandardSuccessOrError<SubActivityPaging> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/subactivity/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  list = (args: SubActivityListParams & ArgsOptions): StandardSuccessOrError<SubActivityType[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/subactivity/list/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  exportCsv = (args: SubActivityExportParams): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/subactivity/export', params, args.options?.headers)
  }

  downloadTemplate = (args: ArgsOptions): StandardSuccessOrError => {
    return super.download(DOMAIN + '/api/eplant-server/web/v0/subactivity/download-template', {}, args.options?.headers)
  }

  import = (form: { file: File } & ArgsOptions): StandardSuccessOrError => {
    const formData = new FormData()
    formData.append('file', form.file)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/subactivity/import', formData, {
      headers: {
        ...form.options?.headers,
        'Content-Type': 'multipart/form-data'
      }
    })
  }
}