import {System} from '@domain/services/System'
import {Profile} from '@domain/services/user/Profile'
import {Auth} from '@domain/services/user/Auth'

test('System should return object', () => {
  const system = System.instance
  expect(system).toBeInstanceOf(System)
  expect(system.user.profile).toBeInstanceOf(Profile)
  expect(system.user.auth).toBeInstanceOf(Auth)
})

test('System instance is singleton', () => {
  const system1 = System
  const system2 = System

  expect(system1.instance === system2.instance).toEqual(true)
})