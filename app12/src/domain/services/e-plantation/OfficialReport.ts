import {
  CreateFormType,
  DeleteFormType,
  DetailFormType,
  UpdateFormType
} from '@app/model/Base'
import { ArgsOptions } from '@app/model/ComponentProps'
import { StandardSuccessOrError } from '@app/model/ResponseType'
import {
  OfficialReportExportParam,
  OfficialReportFormData,
  OfficialReportPaging,
  OfficialReportPagingParams,
  OfficialReportType
} from '@app/model/OfficialReport'
import * as Config from '@root/Config'
import axios, { AxiosResponse } from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import BaseService from '../Base.abstract'

const DOMAIN = Config.ROOT_DOMAIN
export class OfficalReport extends BaseService {
  create = (form: CreateFormType<OfficialReportFormData>): StandardSuccessOrError => {
    return super.uploadMultipleCreate(DOMAIN + '/api/eplant-server/web/v0/official-report/create', form, form.callback || function (chunk: any) { })
  }

  update = (form: UpdateFormType<OfficialReportFormData>): StandardSuccessOrError => {
    return super.uploadMultipleUpdate(
      DOMAIN + '/api/eplant-server/web/v0/official-report/update/' + form.id, form, form.callback || function (chunk: any) { })
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.delete(DOMAIN + '/api/eplant-server/web/v0/official-report/delete/' + args.id, {
      headers: args.options?.headers
    })
  }

  deleteFile = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.delete(DOMAIN + '/api/eplant-server/web/v0/official-report/delete/file/' + args.id, {
      headers: args.options?.headers
    })
  }

  paging = (args: OfficialReportPagingParams & ArgsOptions): StandardSuccessOrError<OfficialReportPaging> => {
    const stringAble = _.omit(args, ['options']) as Omit<OfficialReportPagingParams, 'options'>
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/official-report/?' + querystring.stringify(stringAble), {
      headers: args.options?.headers
    })
  }

  detail = (args: DetailFormType): StandardSuccessOrError<OfficialReportType> => {
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/official-report/' + args.id, {
      headers: args.options?.headers
    })
  }

  exportFile = (args: OfficialReportExportParam & ArgsOptions): StandardSuccessOrError => {
    return super.download(DOMAIN + '/api/eplant-server/web/v0/official-report/file/' + args?.id, {}, args.options?.headers)
  }

}