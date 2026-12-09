import {
  CreateFormType,
  DeleteFormType,
  DetailFormType,
  UpdateFormType,
} from '@app/model/Base'
import { ArgsOptions } from '@app/model/ComponentProps'
import { StandardSuccessOrError } from '@app/model/ResponseType'
import {
  TPHFormData,
  TPHListParams,
  TPHPaging,
  TPHPagingParams,
  TPHType,
} from '@app/model/TPH'
import * as Config from '@root/Config'
import axios, { AxiosResponse } from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import {cleanObject} from '@presentation/utils/data'
import BaseService from '@domain/services/Base.abstract'

const DOMAIN = Config.ROOT_DOMAIN

export interface BulkCardSummaryItem {
  index: number
  name: string
  code: string
  blockCode: string
}

export class TPH extends BaseService {
  create = (form: CreateFormType<TPHFormData>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/tphs/create', form, {
      headers: form.options?.headers,
    })
  }

  update = (form: UpdateFormType<TPHFormData>): StandardSuccessOrError => {
    return axios.post(
      DOMAIN + '/api/eplant-server/web/v0/tphs/update/' + form.id,
      form,
      {
        headers: form.options?.headers,
      }
    )
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(
      DOMAIN + '/api/eplant-server/web/v0/tphs/delete/' + args.id,
      {},
      {
        headers: args.options?.headers,
      }
    )
  }

  paging = (
    args: TPHPagingParams & ArgsOptions
  ): StandardSuccessOrError<TPHPaging> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(
      DOMAIN +
      '/api/eplant-server/web/v0/tphs/?' +
      querystring.stringify(stringAble),
      {
        headers: args.options?.headers,
      }
    )
  }
  detail = (args: DetailFormType): StandardSuccessOrError<TPHType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/tphs/' + args.id, {
      headers: args.options?.headers,
    })
  }

  list = (args: TPHListParams & ArgsOptions): StandardSuccessOrError<TPHType[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(
      DOMAIN +
      '/api/eplant-server/web/v0/tphs/list?' +
      querystring.stringify(stringAble),
      {
        headers: args.options?.headers,
      }
    )
  }

  downloadTemplate = (args: ArgsOptions): StandardSuccessOrError => {
    return super.download(DOMAIN + '/api/eplant-server/web/v0/tphs/download-template', {}, args.options?.headers)
  }

  import = (form: { file: File } & ArgsOptions): StandardSuccessOrError => {
    const formData = new FormData()
    formData.append('file', form.file)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/tphs/import', formData, {
      headers: {
        ...form.options?.headers,
        'Content-Type': 'multipart/form-data'
      }
    })
  }

  printCard = (args: { tphId: string } & ArgsOptions): Promise<AxiosResponse<Blob>> => {
    return axios.post(
      DOMAIN + '/api/eplant-server/web/v0/tphs/' + args.tphId + '/print-card',
      {},
      {
        headers: args.options?.headers,
        responseType: 'blob'
      }
    )
  }

  bulkCardCount = (
    args: { organizationId: string; divisionId?: string; blockId?: string } & ArgsOptions
  ): Promise<AxiosResponse<{ status: string; code: number; response: { count: number; cards?: BulkCardSummaryItem[] } }>> => {
    const stringAble = _.omit(cleanObject(args), ['options'])
    return axios.get(
      DOMAIN +
      '/api/eplant-server/web/v0/tphs/bulk-card-count?' +
      querystring.stringify(stringAble),
      {
        headers: args.options?.headers,
      }
    )
  }

  bulkDownloadCards = (
    args: { organizationId: string; divisionId?: string; blockId?: string; format: 'pdf' | 'zip'; cardRange?: string; incrementVersion?: boolean } & ArgsOptions
  ): Promise<AxiosResponse<Blob>> => {
    const payload = _.omit(cleanObject(args), ['options'])
    const queryParams = querystring.stringify(payload)
    return axios.post(
      DOMAIN + '/api/eplant-server/web/v0/tphs/bulk-download-cards?' + queryParams,
      payload,
      {
        headers: args.options?.headers,
        responseType: 'blob',
      }
    )
  }
}
