import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import { ArgsOptions } from '@app/model/ComponentProps'
import {
  TaxationPagingParams,
  TaxationFormData,
  TaxationPaging,
  TaxationType,
  TaxationListParams,
  TaxationExportParams,
  TaxationRealizationThisDay,
  TaxationRealizationType,
  TaxationListType
} from '@app/model/Taxation'
import { StandardSuccessOrError } from "@app/model/ResponseType";
import * as Config from '@root/Config'
import axios from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import { cleanObject } from "@app/presentation/utils/data";
import BaseService from "@domain/services/Base.abstract";

const DOMAIN = Config.ROOT_DOMAIN
export class Taxation extends BaseService {
  create = (form: CreateFormType<TaxationFormData>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/taxations/create', form, {
      headers: form.options?.headers
    })
  }

  update = (form: UpdateFormType<TaxationFormData>): StandardSuccessOrError => {
    const cleanForm = cleanObject(form)
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/taxations/update/' + form.id, cleanForm, {
      headers: form.options?.headers
    })
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/taxations/delete/' + args.id, {}, {
      headers: args.options?.headers
    })
  }

  detail = (args: DetailFormType): StandardSuccessOrError<TaxationListType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/taxations/' + args.id, {
      headers: args.options?.headers
    })
  }

  paging = (args: TaxationPagingParams & ArgsOptions): StandardSuccessOrError<TaxationPaging> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/taxations/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  list = (args: TaxationListParams & ArgsOptions): StandardSuccessOrError<TaxationType[]> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/taxations/list?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  exportCsv = (args: TaxationExportParams): StandardSuccessOrError => {
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/taxations/export', params, args.options?.headers)
  }


  realizationHa = (args: TaxationRealizationThisDay & ArgsOptions): StandardSuccessOrError<TaxationRealizationType> => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/taxations/get-realization-ha?' + querystring?.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

}