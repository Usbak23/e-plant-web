import {
  CreateFormType,
  DeleteFormType,
  DetailFormType,
  UpdateFormType,
} from '@app/model/Base'
import { ArgsOptions } from '@app/model/ComponentProps'
import { StandardSuccessOrError } from '@app/model/ResponseType'
import {
  FertilizationFormData,
  FertilizationPaging,
  FertilizationPagingParams,
  FertilizationType,
} from '@app/model/Fertilization'
import * as Config from '@root/Config'
import axios, { AxiosResponse } from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'

const DOMAIN = Config.ROOT_DOMAIN
export class Fertilization {
  create = (form: CreateFormType<FertilizationFormData>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/fertilization/create', form, {
      headers: form.options?.headers,
    })
  }

  update = (form: UpdateFormType<FertilizationFormData>): StandardSuccessOrError => {
    return axios.put(
      DOMAIN + '/api/eplant-server/web/v0/fertilization/update/' + form.id,
      form,
      {
        headers: form.options?.headers,
      }
    )
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.delete(
      DOMAIN + '/api/eplant-server/web/v0/fertilization/delete/' + args.id,
      {
        headers: args.options?.headers,
      }
    )
  }

  paging = (
    args: FertilizationPagingParams & ArgsOptions
  ): StandardSuccessOrError<FertilizationPaging> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(
      DOMAIN +
      '/api/eplant-server/web/v0/fertilization/?' +
      querystring.stringify(stringAble),
      {
        headers: args.options?.headers,
      }
    )
  }
  detail = (args: DetailFormType): StandardSuccessOrError<FertilizationType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/fertilization/' + args.id, {
      headers: args.options?.headers,
    })
  }
}
