import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import { ArgsOptions } from '@app/model/ComponentProps'
import {
  OrganizationExportParams, OrganizationFormData,
  OrganizationListParams,
  OrganizationPaging,
  OrganizationPagingParams,
  OrganizationType
} from '@app/model/Organization'
import { StandardSuccessOrError } from '@app/model/ResponseType'
import * as Config from '@root/Config'
import axios from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import { cleanObject } from '@presentation/utils/data'
import BaseService from '@domain/services/Base.abstract'

const DOMAIN = Config.ROOT_DOMAIN
export class Organization extends BaseService {
  create = (form: CreateFormType<OrganizationFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/organizations/create', cleanForm, {
      headers: form.options?.headers,
    })
  }

  update = (form: UpdateFormType<OrganizationFormData>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/organizations/update/' + form.id, form, {
      headers: form.options?.headers
    })
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/organizations/delete/' + args.id, {}, {
      headers: args.options?.headers
    })
  }

  detail = (args: DetailFormType): StandardSuccessOrError<OrganizationType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/organizations/' + args.id, {
      headers: args.options?.headers
    })
  }

  paging = (args: OrganizationPagingParams & ArgsOptions): StandardSuccessOrError<OrganizationPaging> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/organizations/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  list = (args: OrganizationListParams & ArgsOptions): StandardSuccessOrError<OrganizationType[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/organizations/list/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  exportCsv = (args: OrganizationExportParams): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/organizations/export', params, args.options?.headers)
  }

  uploadLogo = (args: { id: string; file: File; options?: any }): StandardSuccessOrError => {
    const formData = new FormData()
    formData.append('logo', args.file)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/organizations/upload-logo/' + args.id, formData, {
      headers: { ...args.options?.headers, 'Content-Type': 'multipart/form-data' },
    })
  }
}