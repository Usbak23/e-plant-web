import {generateOrganizationFormData} from '@app/mocks/fixture/organization'
import {SERVER_ERROR_RESPONSE} from '@app/mocks/fixture'
import {instanceOfPaging} from '@app/mocks/utils/helper'
import {
  createOrganization,
  deleteOrganization,
  getOrganizationDetail,
  getOrganizationList,
  getOrganizationPaging,
  updateOrganization
} from '@domain/redux/e-plantation/organization/actions'
import {MyStore} from '@domain/redux/store'
import {X_HEADER_ERROR_OPTIONS} from '@domain/redux/utils/action'
import * as faker from 'faker'
import * as _ from 'lodash'

const store = MyStore.getStore()

describe('async action create organization', () => {
  it('success create organization', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.organization.createStatus.loading).toEqual(false)
    try {
      await store.dispatch(createOrganization(generateOrganizationFormData().next().value)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.organization.createStatus.data).toEqual('ok')
  })

  it('failure create organization', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.organization.createStatus.loading).toEqual(false)
    try {
      const args = _.merge(generateOrganizationFormData().next().value, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(createOrganization(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.organization.createStatus).toEqual(SERVER_ERROR_RESPONSE)
  })
})

describe('async action update organization', () => {
  it('success update organization', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.organization.updateStatus.loading).toEqual(false)
    try {
      const args = _.merge(generateOrganizationFormData().next().value, {id: '1'})
      await store.dispatch(updateOrganization(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.organization.updateStatus.data).toEqual('ok')
  })

  it('failure update organization', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.organization.updateStatus.loading).toEqual(false)
    try {
      const args = _.merge(generateOrganizationFormData().next().value, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(createOrganization(_.merge(args, {id: '1'}))).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.organization.createStatus).toEqual(SERVER_ERROR_RESPONSE)
  })
})

describe('delete action update organization', () => {
  it('success delete organization', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.organization.deleteStatus.loading).toEqual(false)
    try {
      await store.dispatch(deleteOrganization({id: '1'})).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.organization.deleteStatus.data).toEqual('ok')
  })

  it('failure delete organization', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.organization.deleteStatus.loading).toEqual(false)
    try {
      const args = _.merge({id: '1'}, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(deleteOrganization(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.organization.deleteStatus).toEqual(SERVER_ERROR_RESPONSE)
  })
})

describe('get action detail organization', () => {
  it('success get organization', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.organization.organizationDetail.loading).toEqual(false)
    const id = faker.datatype.uuid()
    try {
      await store.dispatch(getOrganizationDetail({id: id})).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.organization.organizationDetail.data.id).toEqual(id)
  })

  it('failure get organization', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.organization.organizationDetail.loading).toEqual(false)
    const id = faker.datatype.uuid()
    try {
      const args = _.merge({id: id}, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(getOrganizationDetail(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.organization.organizationDetail).toEqual(SERVER_ERROR_RESPONSE)
  })
})

describe('get action paging organization', () => {
  it('success get paging organization', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.organization.organizationsPaging.loading).toEqual(false)
    try {
      await store.dispatch(getOrganizationPaging({
        page: 1,
        limit: 10,
      })).unwrap()
    } catch (e) {}
    const response = store.getState().ePlantation.organization.organizationsPaging

    expect(instanceOfPaging(response.data)).toEqual(true)
    expect(response.data.page).toEqual(1)
    expect(response.data.docs.length).toBeLessThanOrEqual(10)
  })

  it('failure get paging organization', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.organization.organizationsPaging.loading).toEqual(false)
    try {
      const args = _.merge({
        page: 1,
        limit: 10,
      }, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(getOrganizationPaging(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.organization.organizationsPaging).toEqual(SERVER_ERROR_RESPONSE)
  })
})

describe('get action list organization', () => {
  it('success get list organization', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.organization.organizationsList.loading).toEqual(false)
    try {
      await store.dispatch(getOrganizationList({})).unwrap()
    } catch (e) {}
    const response = store.getState().ePlantation.organization.organizationsList
    expect(response.data.length).toBeGreaterThanOrEqual(0)
    // expect(response.data.every((value, index, values) => typeof value.id === 'string')).toEqual(true)
  })

  it('failure get list organization', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.organization.organizationsList.loading).toEqual(false)
    try {
      const args = _.merge({}, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(getOrganizationList(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.organization.organizationsList).toEqual(SERVER_ERROR_RESPONSE)
  })
})

test("one should be same as one", () => {
  expect(0+1).toEqual(1)
})