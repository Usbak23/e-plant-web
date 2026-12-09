import {
  CreateFormType,
  DeleteFormType,
  DetailFormType,
  UpdateFormType,
} from '@app/model/Base'
import { ArgsOptions } from '@app/model/ComponentProps'
import { StandardSuccessOrError } from '@app/model/ResponseType'
import {
  MyRequestFormData,
  MyRequestListParams,
  MyRequestPaging,
  MyRequestPagingParams,
  MyRequestType,
  RequestReasonFormData,
} from '@app/model/MyRequest'
import * as Config from '@root/Config'
import axios, { AxiosResponse } from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import BaseService from '@domain/services/Base.abstract'

const DOMAIN = Config.ROOT_DOMAIN
export class MyRequest extends BaseService {
  create = (form: CreateFormType<MyRequestFormData>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/myrequest/create', form, {
      headers: form.options?.headers,
    })
  }

  update = (form: UpdateFormType<MyRequestFormData>): StandardSuccessOrError => {
    return axios.put(
      DOMAIN + '/api/eplant-server/web/v0/myrequest/update/' + form.id,
      form,
      {
        headers: form.options?.headers,
      }
    )
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.delete(
      DOMAIN + '/api/eplant-server/web/v0/myrequest/delete/' + args.id,
      {
        headers: args.options?.headers,
      }
    )
  }

  paging = (
    args: MyRequestPagingParams & ArgsOptions
  ): StandardSuccessOrError<MyRequestPaging> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(
      DOMAIN +
      '/api/eplant-server/web/v0/myrequest/?' +
      querystring.stringify(stringAble),
      {
        headers: args.options?.headers,
      }
    )
  }
  detail = (args: DetailFormType): StandardSuccessOrError<MyRequestType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/myrequest/' + args.id, {
      headers: args.options?.headers,
    })
  }

  list = (args: MyRequestListParams & ArgsOptions): StandardSuccessOrError<MyRequestType[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(
      DOMAIN +
      '/api/eplant-server/web/v0/myrequest/list/?' +
      querystring.stringify(stringAble),
      {
        headers: args.options?.headers,
      }
    )
  }

  process = (form: UpdateFormType<RequestReasonFormData>): StandardSuccessOrError => {
    return axios.put(
      DOMAIN + '/api/eplant-server/web/v0/myrequest/process/' + form.id,
      form,
      {
        headers: form.options?.headers,
      }
    )
  }
}
