import { CreateFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import { ArgsOptions } from '@app/model/ComponentProps'
import { StandardSuccessOrError } from '@app/model/ResponseType'
import { ChangePasswordArgs, ConfirmEmailType, UpdateEmailType, UpdatePasswordArgs, User, UserFormDataUpload } from '@app/model/User'
import * as Config from '@root/Config'
import axios from 'axios'
import BaseService from '../Base.abstract'

const DOMAIN = Config.ROOT_DOMAIN
export type ForgotPasswordArgs = { email: string }
export type ResetPasswordArgs = { password: string, token: string }

export class Profile extends BaseService {

  /**
   * Check session with current session
   * @param {ArgsOptions} args
   * @return {StandardSuccessOrError}
   */
  currentUser = (args: ArgsOptions): StandardSuccessOrError<User> => {
    // const error = new Error('some error')
    // throw error;
    return axios.get(DOMAIN + '/api/eplant-server/web/v0/auth/current-user', {
      headers: args.options?.headers,
    })
  }

  forgotPassword = (user: ForgotPasswordArgs & ArgsOptions): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/auth/forgot-password', user, {
      headers: user.options?.headers
    })
  }

  resetPassword = (next: ResetPasswordArgs & ArgsOptions): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/auth/reset-password', next, {
      headers: next.options?.headers
    })
  }

  generatePassword = (args: DetailFormType): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/users/generate-password/' + args.id, {
      headers: args.options?.headers,
    })
  }

  changePassword = (args: ChangePasswordArgs): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/auth/change-password', args, {
      headers: args.options?.headers
    })
  }

  updateEmail = (args: UpdateEmailType & ArgsOptions): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/auth/update-email', args, {
      headers: args.options?.headers
    })
  }

  confirmEmail = (args: ConfirmEmailType & ArgsOptions): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/auth/confirm-email', args, {
      headers: args.options?.headers
    })
  }

  updatePassword = (args: UpdatePasswordArgs): StandardSuccessOrError => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/auth/update-password', args, {
      headers: args.options?.headers
    })
  }

  uploadImageProfil = (form: CreateFormType<UserFormDataUpload>): StandardSuccessOrError => {
    const formData = {
      file: form.file
    }
    return super.upload(DOMAIN + '/api/eplant-server/web/v0/auth/upload-image', formData, form.callback || function (chunk: any) { })
  }
}