import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import { ArgsOptions } from '@app/model/ComponentProps'
import {
  BPBKSType,
  BPBKSEXportParams,
  BPBKSFormData,
  BPBKSListParams,
  BPBKSPagingParams,
  BPBKSPaging,
  BPBPKSFormDataUpdate
} from '@app/model/Bpbks'
import { StandardSuccessOrError } from '@app/model/ResponseType'
import * as Config from '@root/Config'
import axios from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import { cleanObject } from '@presentation/utils/data'
import BaseService from '@domain/services/Base.abstract'

const DOMAIN = Config.ROOT_DOMAIN
export class BPBKS extends BaseService {
  create = (form: CreateFormType<BPBKSFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/bpbks/create', cleanForm, {
      headers: form.options?.headers,
    })
  }

  update = (form: UpdateFormType<BPBPKSFormDataUpdate>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/bpbks/update/' + form.id, cleanForm, {
      headers: form.options?.headers
    })
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/bpbks/delete/' + args.id, {}, {
      headers: args.options?.headers
    })
  }

  paging = (args: BPBKSPagingParams & ArgsOptions): StandardSuccessOrError<BPBKSPaging> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/bpbks/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  list = (args: BPBKSListParams & ArgsOptions): StandardSuccessOrError<BPBKSType[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/bpbks/list?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  exportXls = (args: BPBKSEXportParams): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/bpbks/export', params, args.options?.headers)
  }

  scanQR = (qrCode: string, options?: ArgsOptions): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/bpbks/scan-qr', { qrCode }, {
      headers: options?.options?.headers
    })
  }

  uploadPhotos = (bpbksTphsId: string, photos: {
    photoFruitFront?: File
    photoFruitBack?: File
    photoFruitSide?: File
    photoKrani?: File
  }, options?: ArgsOptions): StandardSuccessOrError => {
    const formData = new FormData()
    formData.append('bpbksTphsId', bpbksTphsId)
    const fields = ['photoFruitFront', 'photoFruitBack', 'photoFruitSide', 'photoKrani'] as const
    for (const field of fields) {
      if (photos[field]) formData.append(field, photos[field] as File)
    }
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/bpbks/upload-photos', formData, {
      headers: { 'Content-Type': 'multipart/form-data', ...options?.options?.headers }
    })
  }
}