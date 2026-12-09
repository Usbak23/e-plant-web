import {
  DEFAULT_SUCCESS_RESPONSE,
  mockCurrentUser,
  mockLoginSuccessResponse,
  SERVER_ERROR_RESPONSE
} from '@app/mocks/fixture'
import events from '@domain/redux/events'
import {MyStore, resetState} from '@domain/redux/store'
import {forgotPassword, getCurrentUser, loginWithNipOrEmail, logOut} from '@domain/redux/user/actions'
import {createRole} from '@domain/redux/user/role/actions'

const store = MyStore.getStore()

describe('async action login success', () => {
  MyStore.resetState()
  it('should dispatch login request first and then get the result', async () => {

    expect(store.getState().user.authStatus.loading).toEqual(false)

    await store.dispatch(loginWithNipOrEmail({
      nipOrEmail: 'testing@arvis.id',
      password: '12345678',
      rememberMe: true,
    })).unwrap()

    expect(store.getState().user.authStatus).toEqual({
      error: null,
      loading: false,
      data: {
        ...mockLoginSuccessResponse.response,
      }
    })
  })
})

describe('async action login failure', () => {
  it('Nip/Email tidak ditemukan', async () => {
    MyStore.resetState()
    const initState = store.getState()
    expect(initState.user.authStatus.loading).toEqual(false)

    try {
      await store.dispatch(loginWithNipOrEmail({
        nipOrEmail: 'not-found@arvis.id',
        password: '12345678',
        rememberMe: true,
      })).unwrap()
    } catch (e) {}

    expect(store.getState().user.authStatus).toEqual({
      error: {
        status: 'Unauthorized',
        code: 401,
        message: 'Unauthorized',
        errorDetail: {
          nipOrEmail: 'Nip/Email tidak ditemukan',
          password: null,
        },
        severity: 'warning',
      },
      loading: false,
      data: null,
    })
  })

  it('wrong password', async () => {
    MyStore.resetState()
    expect(store.getState().user.authStatus.loading).toEqual(false)

    try {
      await store.dispatch(loginWithNipOrEmail({
        nipOrEmail: 'testing@arvis.id',
        password: 'jabajasdasdasd',
        rememberMe: true,
      })).unwrap()
    } catch (e) {}

    expect(store.getState().user.authStatus).toEqual({
      error: {
        status: 'Unauthorized',
        code: 401,
        message: 'Unauthorized',
        errorDetail: {
          nipOrEmail: null,
          password: 'Password salah',
        },
        severity: 'warning',
      },
      loading: false,
      data: null,
    })
  })
})

describe('async action forgot password failure', () => {
  it('Email not found', async () => {
    MyStore.resetState()

    try {
      await store.dispatch(forgotPassword({email: 'not-found@email.com'})).unwrap()
    } catch(e) {}

    expect(store.getState().user.forgotPasswordStatus).toEqual({
      error: {
        status: "Bad Request",
        code: 400,
        message: "Email not found",
        severity: "warning",
      },
      loading: false,
      data: null,
    })
  })
})

describe('async action forgot password success', () => {
  it('Email sent', async () => {
    MyStore.resetState()

    try {
      await store.dispatch(forgotPassword({email: 'testing@arvis.id'})).unwrap()
    } catch(e) {}

    expect(store.getState().user.forgotPasswordStatus).toEqual({
      error: null,
      loading: false,
      data: {

      }
    })
  })
})

describe('async action logout', () => {
  it('Logout Failure', async () => {
    MyStore.resetState()

    try {
      await store.dispatch(logOut({options: {headers: {'x-mock-error': true}}})).unwrap()
    } catch (e) {}

    expect(store.getState().user.logOutStatus).toEqual(SERVER_ERROR_RESPONSE)
  })

  it('Logout Success', async () => {
    try {
      await store.dispatch(logOut({})).unwrap()
    } catch (e) {}

    expect(store.getState().user.logOutStatus).toEqual(DEFAULT_SUCCESS_RESPONSE)
  })

  it('Reset all state after success logout', async () => {
    try {
      await events.user.auth.logOut({})
      // await store.dispatch(logOut({})).unwrap()
      // store.dispatch(resetState({}))
    } catch (e) {}

    expect(store.getState()).toEqual(MyStore.initialState)
  })
})

describe('get current usr', () => {
  it('success', async () => {
    MyStore.resetState()
    try {
      await store.dispatch(getCurrentUser({})).unwrap()
      // await events.user.profile.getCurrentUser({}).unwrap()
    } catch (e) {}
    expect(store.getState().user.currentUser).toEqual({
      loading: false,
      error: null,
      data: mockCurrentUser,
    })
  })

  it('failure', async () => {
    MyStore.resetState()
    try {
      await store.dispatch(getCurrentUser({options: {headers: {'x-mock-error': true}}})).unwrap()
      // await events.user.profile.getCurrentUser({options: {headers: {'x-mock-error': true}}}).unwrap()
    } catch (e) {}
    expect(store.getState().user.currentUser).toEqual(SERVER_ERROR_RESPONSE)
  })
})

// TEST ROLES

describe('create roles', () => {
  it('success', async () => {
    MyStore.resetState()
    try {
      await store.dispatch(createRole({
        organizationId: '1',
        name: 'a',
        categoryId: 'c',
        access: ['a'],
      })).unwrap()
      // await events.user.profile.getCurrentUser({}).unwrap()
    } catch (e) {}
    expect(store.getState().user.role.createStatus).toEqual({
      loading: false,
      error: null,
      data: mockCurrentUser,
    })
  })

})