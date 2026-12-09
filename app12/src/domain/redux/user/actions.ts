import { CreateFormType, DeleteFormType, DetailFormType, UpdateFormType } from '@app/model/Base'
import { ArgsOptions } from '@app/model/ComponentProps'
import { RoleFormData, RolePagingParams } from '@app/model/Role'
import { ChangePasswordArgs, CheckSessionArgs, ConfirmEmailType, UpdateEmailType, UpdatePasswordArgs, UserFormDataUpload } from '@app/model/User'
import * as Constants from '@domain/redux/user/constants'
import { actionThunk } from '@domain/redux/utils/action'
import { System } from '@domain/services/System'
import { Auth, LoginArgs } from '@domain/services/user/Auth'
import { ForgotPasswordArgs, ResetPasswordArgs } from '@domain/services/user/Profile'
import { createAction, createAsyncThunk } from '@reduxjs/toolkit'
import { AxiosError } from 'axios'
import Cookies from 'js-cookie'
import routes from '@presentation/Routes'

export const clearStateAuthRequest = createAction(Constants.LOGIN_USER_CLEAR_STATE)
export const clearStateLogOutRequest = createAction(Constants.LOGOUT_USER_CLEAR_STATE)
export const clearStateForgotPasswordRequest = createAction(Constants.FORGOT_PASSWORD_CLEAR_STATE)
export const clearStateResetPasswordRequest = createAction(Constants.RESET_PASSWORD_CLEAR_STATE)

export const loginWithNipOrEmail = createAsyncThunk<ReturnType<System['user']['auth']['login'] | any>, LoginArgs & ArgsOptions>(
  Constants.LOGIN_USER_REQUEST,
  async (args, thunkAPI) => {
    try {
      const res = await System.instance.user.auth.login(args)
      await Cookies.set('idToken', res.data?.response?.idToken)
    } catch (e) {
      const error = e as AxiosError
      throw JSON.stringify(error.response?.data)
    }
  }
)

export const logOut = createAsyncThunk<ReturnType<System['user']['auth']['logOut'] | any>, ArgsOptions>(Constants.LOGOUT_USER_REQUEST, async (args, api) => {
  try {
    await System.instance.user.auth.logOut(args)
    Cookies.remove('idToken')
    Cookies.remove('refreshToken')
    localStorage.removeItem("roleModules")
    if (window) {
      window.location.replace(routes.signIn)
    }
  } catch (e) {
    const error = e as AxiosError
    throw JSON.stringify(error.response?.data)
  }
})

export const getCurrentUser = actionThunk<ReturnType<System['user']['profile']['currentUser']>>(Constants.GET_CURRENT_USER_REQUEST, {
  requestFn: System.instance.user.profile.currentUser
})

export const forgotPassword = actionThunk<ReturnType<System['user']['profile']['forgotPassword']>, ForgotPasswordArgs>(Constants.FORGOT_PASSWORD_REQUEST, {
  requestFn: System.instance.user.profile.forgotPassword
})

export const resetPassword = actionThunk<ReturnType<System['user']['profile']['resetPassword']>, ResetPasswordArgs>(Constants.RESET_PASSWORD_REQUEST, {
  requestFn: System.instance.user.profile.resetPassword
})

export const changePassword = actionThunk<ReturnType<System['user']['profile']['changePassword']>, ChangePasswordArgs>(Constants.CHANGE_PASSWORD_REQUEST, {
  requestFn: System.instance.user.profile.changePassword
})
export const clearStateChangePasswordRequest = createAction(Constants.CHANGE_PASSWORD_CLEAR_STATE)

export const generatePassword = actionThunk<ReturnType<System['user']['profile']['generatePassword']>, DetailFormType>(Constants.GENERATE_PASSWORD_REQUEST, {
  requestFn: System.instance.user.profile.generatePassword
})
export const clearStateGeneratePasswordRequest = createAction(Constants.GENERATE_PASSWORD_CLEAR_STATE)

export const updateEmail = actionThunk<ReturnType<System['user']['profile']['updateEmail']>, UpdateEmailType & ArgsOptions>(Constants.UPDATE_EMAIL_REQUEST, {
  requestFn: System.instance.user.profile.updateEmail
})
export const clearStateUpdateEmailRequest = createAction(Constants.UPDATE_EMAIL_CLEAR_STATE)

export const confirmEmail = actionThunk<ReturnType<System['user']['profile']['confirmEmail']>, ConfirmEmailType & ArgsOptions>(Constants.CONFIRM_EMAIL_REQUEST, {
  requestFn: System.instance.user.profile.confirmEmail
})
export const clearStateConfirmEmailRequest = createAction(Constants.CONFIRM_EMAIL_CLEAR_STATE)

export const uploadImageProfil = actionThunk<ReturnType<System['user']['profile']['uploadImageProfil']>, UserFormDataUpload>(Constants.UPLOAD_IMAGE_PROFIL_REQUEST, {
  requestFn: System.instance.user.profile.uploadImageProfil
})
export const clearStateUploadImageProfilRequest = createAction(Constants.UPLOAD_IMAGE_PROFIL_CLEAR_STATE)

export const updatePassword = actionThunk<ReturnType<System['user']['profile']['updatePassword']>, UpdatePasswordArgs>(Constants.UPDATE_PASSWORD, {
  requestFn: System.instance.user.profile.updatePassword
})
export const clearStateUpdatePasswordRequest = createAction(Constants.UPDATE_PASSWORD_CLEAR_STATE)

/**
 * ROLES
 * All the related user role, starts from here
 */

// export const createRole = actionThunk<ReturnType<System['ePlantation']['role']['create']>, CreateFormType<RoleFormData>>(Constants.CREATE_ROLE_REQUEST, {
//   requestFn: System.instance.ePlantation.role.create
// })
//
// export const clearStateCreateRole = createAction(Constants.CREATE_ROLE_CLEAR_STATE)
//
// export const updateRole = actionThunk<ReturnType<System['ePlantation']['role']['update']>, UpdateFormType<RoleFormData>>(Constants.UPDATE_ROLE_REQUEST, {
//   requestFn: System.instance.ePlantation.role.update
// })
//
// export const clearStateUpdateRole = createAction(Constants.UPDATE_ROLE_CLEAR_STATE)
//
// export const deleteRole = actionThunk<ReturnType<System['ePlantation']['role']['delete']>, DeleteFormType>(Constants.DELETE_ROLE_REQUEST, {
//   requestFn: System.instance.ePlantation.role.delete
// })
//
// export const clearStateDeleteRole = createAction(Constants.DELETE_ROLE_CLEAR_STATE)
//
// export const getRolePaging = actionThunk<ReturnType<System['ePlantation']['role']['paging']>, RolePagingParams>(Constants.GET_ROLE_PAGING_REQUEST, {
//   requestFn: System.instance.ePlantation.role.paging
// })
//
// export const getRoleDetail = actionThunk<ReturnType<System['ePlantation']['role']['detail']>, DetailFormType>(Constants.GET_ROLE_DETAIL_REQUEST, {
//   requestFn: System.instance.ePlantation.role.detail
// })

export const checkSession = actionThunk<ReturnType<System['user']['auth']['checkSession']>, CheckSessionArgs>(Constants.CHECK_SESSION_REQ, {
  requestFn: System.instance.user.auth.checkSession
})