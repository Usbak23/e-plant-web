import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import { ArgsOptions } from '@app/model/ComponentProps'
import {
  GardenTonnageExportParams, GardenTonnageFormData,
  GardenTonnageFormDataUpload,
  GardenTonnageListParams,
  GardenTonnagePaging,
  GardenTonnagePagingParams,
  GardenTonnageType
} from '@app/model/GardenTonnage'
import { StandardSuccessOrError } from '@app/model/ResponseType'
import * as Config from '@root/Config'
import axios from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import { cleanObject } from '@presentation/utils/data'
import BaseService from '@domain/services/Base.abstract'

const DOMAIN = Config.ROOT_DOMAIN
export class GardenTonnage extends BaseService {
  create = (form: CreateFormType<GardenTonnageFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/garden-tonnage/create', cleanForm, {
      headers: form.options?.headers,
    })
  }

  update = (form: UpdateFormType<GardenTonnageFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/garden-tonnage/update/' + form.id, cleanForm, {
      headers: form.options?.headers
    })
  }

  uploadGardenTonnage = (form: CreateFormType<GardenTonnageFormDataUpload>): StandardSuccessOrError => {
    const formData = {
      organizationId: form.organizationId,
      date: form.date,
      file: form.file
    }
    return super.upload(DOMAIN + '/api/eplant-server/web/v0/garden-tonnage/upload/', formData, form.callback || function(chunk:any){})
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/garden-tonnage/delete/' + args.id, {}, {
      headers: args.options?.headers
    })
  }

  detail = (args: DetailFormType): StandardSuccessOrError<GardenTonnageType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/garden-tonnage/' + args.id, {
      headers: args.options?.headers
    })
  }

  paging = (args: GardenTonnagePagingParams & ArgsOptions): StandardSuccessOrError<GardenTonnagePaging> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/garden-tonnage/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  list = (args: GardenTonnageListParams & ArgsOptions): StandardSuccessOrError<GardenTonnageType[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/garden-tonnage/list/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  exportXls = (args: GardenTonnageExportParams): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/garden-tonnage/export', params, args.options?.headers)
  }

  downloadXls = (args: any): StandardSuccessOrError => { 
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN +  '/api/eplant-server/web/v0/garden-tonnage/download-template')
  }

  getDraftOptions = (args: { organizationId: string; date: string } & ArgsOptions): StandardSuccessOrError => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/garden-tonnage/draft-options?' + querystring.stringify(_.omit(args, ['options'])), {
      headers: args.options?.headers
    })
  }

  getBpbksAggregate = (args: { id: string } & ArgsOptions): StandardSuccessOrError => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/garden-tonnage/' + args.id + '/bpbks-aggregate', {
      headers: args.options?.headers
    })
  }

  reopen = (args: DetailFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/garden-tonnage/reopen/' + args.id, {}, {
      headers: args.options?.headers
    })
  }
}