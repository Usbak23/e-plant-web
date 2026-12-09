import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from "@app/model/Base";
import { ArgsOptions } from "@app/model/ComponentProps";
import {
  ItemExportParams,
  ItemFormData,
  ItemListParams,
  ItemPaging,
  ItemPagingParams,
  ItemType
} from "@app/model/Item"
import { StandardSuccessOrError } from "@app/model/ResponseType";
import * as Config from '@root/Config'
import axios from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import { cleanObject } from '@presentation/utils/data'
import BaseService from '@domain/services/Base.abstract'

const DOMAIN = Config.ROOT_DOMAIN
export class Item extends BaseService {
  create = (form: CreateFormType<ItemFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/items/create', cleanForm, {
      headers: form.options?.headers
    })
  }

  update = (form: UpdateFormType<ItemFormData>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/items/update/' + form.id, form, {
      headers: form.options?.headers
    })
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/items/delete/' + args.id, {}, {
      headers: args.options?.headers
    })
  }

  detail = (args: DetailFormType): StandardSuccessOrError<ItemType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/items/' + args.id, {
      headers: args.options?.headers
    })
  }

  paging = (args: ItemPagingParams & ArgsOptions): StandardSuccessOrError<ItemPaging> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/items/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  list = (args: ItemListParams & ArgsOptions): StandardSuccessOrError<ItemType[]> => {
    const stringAble = _.omit(args, ['options']) as Omit<ItemPagingParams, 'options'>
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/items/list?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  exportCsv = (args: ItemExportParams): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/items/export', params, args.options?.headers)
  }

  downloadTemplate = (): StandardSuccessOrError => {
    return super.download(DOMAIN + '/api/eplant-server/web/v0/items/download-template')
  }

  import = (file: File): StandardSuccessOrError => {
    const formData = new FormData()
    formData.append('file', file)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/items/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  }
}