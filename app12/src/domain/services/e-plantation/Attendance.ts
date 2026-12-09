import {
  CreateFormType,
  DeleteFormType,
  DetailFormType,
  UpdateFormType,
} from '@app/model/Base'
import { ArgsOptions } from '@app/model/ComponentProps'
import { StandardSuccessOrError } from '@app/model/ResponseType'
import {
  AttendanceFormData,
  AttendanceFormDataUpload,
  AttendanceListParams,
  AttendancePaging,
  AttendancePagingParams,
  AttendanceType,
} from '@app/model/Attendance'
import * as Config from '@root/Config'
import axios, { AxiosResponse } from 'axios'
import * as _ from 'lodash'
import * as querystring from 'querystring'
import BaseService from '../Base.abstract'

const DOMAIN = Config.ROOT_DOMAIN
export class Attendance extends BaseService {
  create = (form: CreateFormType<AttendanceFormData>): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/attendances/employee/create', form, {
      headers: form.options?.headers,
    })
  }

  update = (form: UpdateFormType<AttendanceFormData>): StandardSuccessOrError => {
    return axios.post(
      DOMAIN + '/api/eplant-server/web/v0/attendances/employee/update/' + form.id,
      form,
      {
        headers: form.options?.headers,
      }
    )
  }

  uploadAttendance = (form: CreateFormType<AttendanceFormDataUpload>): StandardSuccessOrError => {
    const formData = {
      divisionId: form.divisionId,
      date: form.date,
      file: form.file
    }
    return super.upload(DOMAIN + '/api/eplant-server/web/v0/attendances/employee/upload/', formData, form.callback || function(chunk:any){})
  }

  delete = (args: DeleteFormType): StandardSuccessOrError => {
    return axios.post(
      DOMAIN + '/api/eplant-server/web/v0/attendances/employee/delete/' + args.id,
      {},
      {
        headers: args.options?.headers,
      }
    )
  }

  downloadXls = (args: any): StandardSuccessOrError => { 
    const params = _.omit(args, ['options'])
    return super.download(DOMAIN + '/api/eplant-server/web/v0/attendances/employee/download-template')
  }

  // paging = (
  //   args: AttendancePagingParams & ArgsOptions
  // ): StandardSuccessOrError<AttendancePaging> => {
  //   const stringAble = _.omit(args, ['options'])
  //   return axios.get(
  //     DOMAIN +
  //       '/api/eplant-server/web/v0/attendances/?' +
  //       querystring.stringify(stringAble),
  //     {
  //       headers: args.options?.headers,
  //     }
  //   )
  // }
  // detail = (args: DetailFormType): StandardSuccessOrError<AttendanceType> => {
  //   return axios.get(DOMAIN + '/api/eplant-server/web/v0/attendances/' + args.id, {
  //     headers: args.options?.headers,
  //   })
  // }

  list = (args: AttendanceListParams & ArgsOptions): StandardSuccessOrError => {
    const stringAble = _.omit(args, ['options'])
    return axios.get(
      DOMAIN +
      '/api/eplant-server/web/v0/attendances/employee/list/?' +
      querystring.stringify(stringAble),
      {
        headers: args.options?.headers,
      }
    )
  }
}
