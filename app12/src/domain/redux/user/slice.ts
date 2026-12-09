import { ErrorType, HTTPErrorType } from '@app/model/ResponseType'
import { RolePaging, RoleType } from '@app/model/Role'
import { AuthResponse, User } from '@app/model/User'
import {
  changePassword, checkSession,
  clearStateChangePasswordRequest,
  clearStateForgotPasswordRequest,
  clearStateAuthRequest,
  clearStateLogOutRequest,
  clearStateResetPasswordRequest,
  forgotPassword,
  getCurrentUser,
  loginWithNipOrEmail,
  logOut,
  resetPassword,
  updatePassword,
  clearStateUpdatePasswordRequest,
  updateEmail,
  clearStateUpdateEmailRequest,
  uploadImageProfil,
  clearStateUploadImageProfilRequest,
  confirmEmail,
  clearStateConfirmEmailRequest,
  clearStateGeneratePasswordRequest,
  generatePassword
} from '@domain/redux/user/actions'
import { createResetState } from '@domain/redux/utils/action'
import { createFulfilled, createPending, createRejected, makeResponse } from '@domain/redux/utils/state'
import { LoginErrorDetail } from '@domain/services/user/Auth'
import { createSlice } from '@reduxjs/toolkit'
import { initialState as initialRoleState } from '@domain/redux/user/role/slice'


export const initialState = {
  authStatus: makeResponse<AuthResponse, HTTPErrorType<LoginErrorDetail>>(),
  logOutStatus: makeResponse<any, HTTPErrorType>(),
  currentUser: makeResponse<User, HTTPErrorType>(),
  forgotPasswordStatus: makeResponse<any, HTTPErrorType>(),
  resetPasswordStatus: makeResponse<any, HTTPErrorType>(),
  changePasswordStatus: makeResponse<any, HTTPErrorType>(),
  generatePasswordStatus: makeResponse<any, HTTPErrorType>(),
  updatePasswordStatus: makeResponse<any, HTTPErrorType>(),
  uploadImageProfilStatus: makeResponse<any, HTTPErrorType>(),
  confirmEmailStatus: makeResponse<any, HTTPErrorType>(),
  updateEmailStatus: makeResponse<any, HTTPErrorType>(),
  role: initialRoleState,
}

export type UserState = typeof initialState

export const userSlice = createSlice({
  name: 'userSlice',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // USER LOGIN
      .addCase(loginWithNipOrEmail.pending, (state, action) => {
        state.authStatus.loading = true
      })
      .addCase(checkSession.pending, createPending('authStatus'))
      .addCase(loginWithNipOrEmail.fulfilled, (state, action) => {
        state.authStatus.data = action.payload
      })
      .addCase(checkSession.fulfilled, createFulfilled('authStatus'))
      .addCase(loginWithNipOrEmail.rejected, (state, action) => {
        try {
          if (action.error?.message) {
            state.authStatus.error = JSON.parse(action.error?.message) as ErrorType
          }
        } catch (e) {
          // console.error("Error", e)
        }
        state.authStatus.loading = false
      })
      .addCase(clearStateAuthRequest, createResetState('authStatus'))

      // USER LOGOUT
      .addCase(logOut.pending, createPending('logOutStatus'))
      .addCase(logOut.fulfilled, createFulfilled('logOutStatus'))
      .addCase(logOut.rejected, createRejected('logOutStatus'))
      .addCase(clearStateLogOutRequest, createResetState('logOutStatus'))

      // GET CURRENT USER
      .addCase(getCurrentUser.pending, (state, action) => {
        state.currentUser.loading = true
        state.currentUser.error = null
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        state.currentUser.loading = false
        state.currentUser.data = action.payload?.data?.response
        state.currentUser.error = null
      })
      .addCase(getCurrentUser.rejected, (state, action) => {
        state.currentUser.loading = false
        // @ts-ignore
        try {
          if (action.error?.message) {
            // @ts-ignore
            state.currentUser.error = JSON?.parse(action.error?.message) as ErrorType
          }
        } catch (e) {
          // console.error("Error", e)
        }

      })

      // FORGOT PASSWORD
      .addCase(forgotPassword.pending, createPending('forgotPasswordStatus'))
      .addCase(forgotPassword.fulfilled, createFulfilled('forgotPasswordStatus'))
      .addCase(forgotPassword.rejected, createRejected('forgotPasswordStatus'))
      .addCase(clearStateForgotPasswordRequest, createResetState('forgotPasswordStatus'))

      // RESET PASSWORD
      .addCase(resetPassword.pending, createResetState('resetPasswordStatus'))
      .addCase(resetPassword.fulfilled, createFulfilled('resetPasswordStatus'))
      .addCase(resetPassword.rejected, createRejected('resetPasswordStatus'))
      .addCase(clearStateResetPasswordRequest, createResetState('resetPasswordStatus'))

      // CHANGE PASSWORD
      .addCase(changePassword.pending, createResetState('changePasswordStatus'))
      .addCase(changePassword.fulfilled, createFulfilled('changePasswordStatus'))
      .addCase(changePassword.rejected, createRejected('changePasswordStatus'))
      .addCase(clearStateChangePasswordRequest, createResetState('changePasswordStatus'))

      // GENERATE PASSWORD
      .addCase(generatePassword.pending, createResetState('generatePasswordStatus'))
      .addCase(generatePassword.fulfilled, createFulfilled('generatePasswordStatus'))
      .addCase(generatePassword.rejected, createRejected('generatePasswordStatus'))
      .addCase(clearStateGeneratePasswordRequest, createResetState('generatePasswordStatus'))

      // UPDATE PASSWORD
      .addCase(updatePassword.pending, createResetState('updatePasswordStatus'))
      .addCase(updatePassword.fulfilled, createFulfilled('updatePasswordStatus'))
      .addCase(updatePassword.rejected, createRejected('updatePasswordStatus'))
      .addCase(clearStateUpdatePasswordRequest, createResetState('updatePasswordStatus'))

      // UPDATE EMAIL
      .addCase(updateEmail.pending, createResetState('updateEmailStatus'))
      .addCase(updateEmail.fulfilled, createFulfilled('updateEmailStatus'))
      .addCase(updateEmail.rejected, createRejected('updateEmailStatus'))
      .addCase(clearStateUpdateEmailRequest, createResetState('updateEmailStatus'))

      // CONFIRM EMAIL
      .addCase(confirmEmail.pending, createResetState('confirmEmailStatus'))
      .addCase(confirmEmail.fulfilled, createFulfilled('confirmEmailStatus'))
      .addCase(confirmEmail.rejected, createRejected('confirmEmailStatus'))
      .addCase(clearStateConfirmEmailRequest, createResetState('confirmEmailStatus'))

      // UPLOAD EMAIL
      .addCase(uploadImageProfil.pending, createResetState('uploadImageProfilStatus'))
      .addCase(uploadImageProfil.fulfilled, createFulfilled('uploadImageProfilStatus'))
      .addCase(uploadImageProfil.rejected, createRejected('uploadImageProfilStatus'))
      .addCase(clearStateUploadImageProfilRequest, createResetState('uploadImageProfilStatus'))

  }
})