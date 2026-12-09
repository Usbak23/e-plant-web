import { ArgsOptions } from '@app/model/ComponentProps'
import { RESTAPIResponse, StandardSuccessOrError } from '@app/model/ResponseType'
import { AuthResponse, ChangePasswordArgs, CheckSessionArgs } from '@app/model/User'
import * as Config from '@root/Config'
import axios, { AxiosResponse } from 'axios'
import Cookies from 'js-cookie'

const DOMAIN = Config.ROOT_DOMAIN

export type LoginArgs = { nipOrEmail: string, password: string, rememberMe: boolean }
export type LoginErrorDetail = Partial<LoginArgs>
export class Auth {

  constructor() { }

  login = async (user: LoginArgs & ArgsOptions): StandardSuccessOrError<AuthResponse, LoginErrorDetail> => {
    const res: AxiosResponse<RESTAPIResponse<AuthResponse>> = await axios.post(DOMAIN + '/api/eplant-server/web/v0/auth/login', user, {
      headers: user.options?.headers
    })
    const data = res.data?.response
    Cookies.set("refreshToken", data?.refreshToken || '')
    return res
  }

  logOut = async (args: ArgsOptions): Promise<void> => {
    return axios.post(DOMAIN + '/api/eplant-server/web/v0/auth/logout', null, {
      headers: args.options?.headers
    })
  }

  refreshToken = DOMAIN + '/api/eplant-server/web/v0/auth/refresh-token'

  checkSession = (args: CheckSessionArgs): StandardSuccessOrError<AuthResponse> => axios.post(DOMAIN + '/api/eplant-server/web/v0/auth/refresh-token', {
    refreshToken: args.idToken
  }, {
    headers: args.options?.headers
  })
}