import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import { BlockExportParams, BlockFormData, BlockListParams, BlockPaging, BlockPagingParams, BlockType } from '@app/model/Block'
import { ArgsOptions } from '@app/model/ComponentProps'
import { StandardSuccessOrError } from '@app/model/ResponseType'
import * as Config from '@root/Config'
import axios from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import { cleanObject } from '@presentation/utils/data'
import { DivisionExportParams } from '@app/model/Division'
import BaseService from '@domain/services/Base.abstract'
import { User } from '@app/model/User'

const DOMAIN = Config.ROOT_DOMAIN
export class Block extends BaseService {
  create = (form: CreateFormType<BlockFormData>): StandardSuccessOrError => {
    const obj = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/blocks/create', obj, {
      headers: form.options?.headers,
    })
  }

  update = (form: UpdateFormType<BlockFormData>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/blocks/update/' + form.id, form, {
      headers: form.options?.headers
    })
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/blocks/delete/' + args.id, {}, {
      headers: args.options?.headers
    })
  }

  detail = (args: DetailFormType): StandardSuccessOrError<BlockType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/blocks/' + args.id, {
      headers: args.options?.headers
    })
  }

  paging = (args: BlockPagingParams & ArgsOptions): StandardSuccessOrError<BlockPaging> => {
    const stringAble = _.omit(args, ['options']) as Omit<BlockPagingParams, 'options'>
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/blocks/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  list = (args: BlockListParams & ArgsOptions): StandardSuccessOrError<BlockType[]> => {
    const stringAble = _.omit(args, ['options']) as Omit<BlockPagingParams, 'options'>
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/blocks/list/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  listForeman = (args: BlockListParams & ArgsOptions): StandardSuccessOrError<User[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/blocks/foreman/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  exportCsv = (args: BlockExportParams): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/blocks/export', params, args.options?.headers)
  }
}