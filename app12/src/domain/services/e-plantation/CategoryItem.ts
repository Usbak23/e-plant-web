import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from "@app/model/Base";
import { ArgsOptions } from "@app/model/ComponentProps";
import {
  CategoryItemExportParams,
  CategoryItemListParams,
  CategoryItemPaging,
  CategoryItemPagingParams,
  CategoryItemFormData,
  CategoryItemType
} from "@app/model/CategoryItem"
import { StandardSuccessOrError } from "@app/model/ResponseType";
import * as Config from '@root/Config'
import axios from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import { cleanObject } from '@presentation/utils/data'
import BaseService from '@domain/services/Base.abstract'

const DOMAIN = Config.ROOT_DOMAIN
export class CategoryItem extends BaseService {
  create = (form: CreateFormType<CategoryItemFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/category-items/create', cleanForm, {
      headers: form.options?.headers
    })
  }

  update = (form: UpdateFormType<CategoryItemFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/category-items/update/' + form.id, cleanForm, {
      headers: form.options?.headers
    })
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/category-items/delete/' + args.id, {}, {
      headers: args.options?.headers
    })
  }

  detail = (args: DetailFormType): StandardSuccessOrError<CategoryItemType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/category-items/' + args.id, {
      headers: args.options?.headers
    })
  }

  paging = (args: CategoryItemPagingParams & ArgsOptions): StandardSuccessOrError<CategoryItemPaging> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/category-items/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  list = (args: CategoryItemListParams & ArgsOptions): StandardSuccessOrError<CategoryItemType[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/category-items/list/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  exportCsv = (args: CategoryItemExportParams): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/category-items/export', params, args.options?.headers)
  }

  downloadTemplate = (args?: ArgsOptions): StandardSuccessOrError => {
    return super.download(DOMAIN + '/api/eplant-server/web/v0/category-items/download-template', {}, args?.options?.headers)
  }

  import = (file: File, args?: ArgsOptions): StandardSuccessOrError => {
    const formData = new FormData()
    formData.append('file', file)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/category-items/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        ...args?.options?.headers
      }
    })
  }
}