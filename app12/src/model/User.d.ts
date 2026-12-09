import { ArgsOptions } from '@app/model/ComponentProps'
import { OrganizationType } from './Organization'
import { RoleType } from '@app/model/Role'
import { StandardType } from './Base'

export interface UserDetail {
  id: string
  nip?: string
  email?: string
  password?: string
  name?: string
  address?: string
  phoneNumber?: string
  gender?: string
  organization?: OrganizationType
  approver?: string
  token?: string
  tokenExpired?: Date
  isApproved?: boolean
  isActive?: boolean
  registerDate?: Date
  isEmailConfirm?: boolean
  role?: RoleType
  typeEmployee?: StandardType
}

export interface User extends UserDetail {
  position: string
  name?: string
  nip?: string
  email?: string
  data?: {
    id: string
    nip?: string
    email?: string
  }
}

export interface UserFormDataUpload {
  file?: File | null
  callback?: (e: any) => void
}

export interface ConfirmEmailType {
  email?: string
}

export interface UpdateEmailType {
  email?: string
}

export type AuthResponse = User & {
  idToken: string
  expiresIn: number
  expiresDate?: number
  expiresDateRefreshtoken?: number
  refreshToken?: string
}

export type ChangePasswordArgs = {
  email?: string
  token?: string
  password?: string
} & ArgsOptions

export type UpdatePasswordArgs = {
  currentPassword?: string
  password?: string
} & ArgsOptions

export type CheckSessionArgs = {
  idToken: string
} & ArgsOptions