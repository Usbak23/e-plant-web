import {generateDivisionFormData} from '@app/mocks/fixture/division'
import {SERVER_ERROR_RESPONSE} from '@app/mocks/fixture'
import {instanceOfPaging} from '@app/mocks/utils/helper'
import {
  createDivision,
  deleteDivision,
  getDivisionDetail,
  getDivisionList,
  getDivisionPaging,
  updateDivision
} from '@domain/redux/e-plantation/division/actions'
import {MyStore} from '@domain/redux/store'
import {X_HEADER_ERROR_OPTIONS} from '@domain/redux/utils/action'
import * as faker from 'faker'
import * as _ from 'lodash'

const store = MyStore.getStore()

describe('async action create division', () => {
  it('success create division', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.division.createStatus.loading).toEqual(false)
    try {
      await store.dispatch(createDivision(generateDivisionFormData().next().value)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.division.createStatus.data).toEqual('ok')
  })

  it('failure create division', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.division.createStatus.loading).toEqual(false)
    try {
      const args = _.merge(generateDivisionFormData().next().value, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(createDivision(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.division.createStatus).toEqual(SERVER_ERROR_RESPONSE)
  })
})

describe('async action update division', () => {
  it('success update division', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.division.updateStatus.loading).toEqual(false)
    try {
      const args = _.merge(generateDivisionFormData().next().value, {id: '1'})
      await store.dispatch(updateDivision(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.division.updateStatus.data).toEqual('ok')
  })

  it('failure update division', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.division.updateStatus.loading).toEqual(false)
    try {
      const args = _.merge(generateDivisionFormData().next().value, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(createDivision(_.merge(args, {id: '1'}))).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.division.createStatus).toEqual(SERVER_ERROR_RESPONSE)
  })
})

describe('delete action update division', () => {
  it('success delete division', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.division.deleteStatus.loading).toEqual(false)
    try {
      await store.dispatch(deleteDivision({id: '1'})).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.division.deleteStatus.data).toEqual('ok')
  })

  it('failure delete division', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.division.deleteStatus.loading).toEqual(false)
    try {
      const args = _.merge({id: '1'}, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(deleteDivision(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.division.deleteStatus).toEqual(SERVER_ERROR_RESPONSE)
  })
})

describe('get action detail division', () => {
  it('success get division', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.division.divisionDetail.loading).toEqual(false)
    const id = faker.datatype.uuid()
    try {
      await store.dispatch(getDivisionDetail({id: id})).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.division.divisionDetail.data.id).toEqual(id)
  })

  it('failure get division', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.division.divisionDetail.loading).toEqual(false)
    const id = faker.datatype.uuid()
    try {
      const args = _.merge({id: id}, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(getDivisionDetail(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.division.divisionDetail).toEqual(SERVER_ERROR_RESPONSE)
  })
})

describe('get action paging division', () => {
  it('success get paging division', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.division.divisionsPaging.loading).toEqual(false)
    try {
      await store.dispatch(getDivisionPaging({
        page: 1,
        limit: 10,
      })).unwrap()
    } catch (e) {}
    const response = store.getState().ePlantation.division.divisionsPaging

    expect(instanceOfPaging(response.data)).toEqual(true)
    expect(response.data.page).toEqual(1)
    expect(response.data.docs.length).toBeLessThanOrEqual(10)
  })

  it('failure get paging division', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.division.divisionsPaging.loading).toEqual(false)
    try {
      const args = _.merge({
        page: 1,
        limit: 10,
      }, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(getDivisionPaging(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.division.divisionsPaging).toEqual(SERVER_ERROR_RESPONSE)
  })
})

describe('get action list division', () => {
  it('success get list division', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.division.divisionsList.loading).toEqual(false)
    try {
      await store.dispatch(getDivisionList({})).unwrap()
    } catch (e) {}
    const response = store.getState().ePlantation.division.divisionsList

    expect(response.data.length).toBeGreaterThanOrEqual(0)
    // expect(response.data.every((value, index, values) => typeof value.id === 'string')).toEqual(true)
  })

  it('failure get list division', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.division.divisionsList.loading).toEqual(false)
    try {
      const args = _.merge({}, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(getDivisionList(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.division.divisionsList).toEqual(SERVER_ERROR_RESPONSE)
  })
})