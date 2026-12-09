import {generateBlockFormData} from '@app/mocks/fixture/block'
import {SERVER_ERROR_RESPONSE} from '@app/mocks/fixture'
import {instanceOfPaging} from '@app/mocks/utils/helper'
import {
  createBlock,
  deleteBlock,
  getBlockDetail,
  getBlockList,
  getBlockPaging,
  updateBlock
} from '@domain/redux/e-plantation/block/actions'
import {MyStore} from '@domain/redux/store'
import {X_HEADER_ERROR_OPTIONS} from '@domain/redux/utils/action'
import * as faker from 'faker'
import * as _ from 'lodash'

const store = MyStore.getStore()

describe('async action create block', () => {
  it('success create block', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.block.createStatus.loading).toEqual(false)
    try {
      await store.dispatch(createBlock(generateBlockFormData().next().value)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.block.createStatus.data).toEqual('ok')
  })

  it('failure create block', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.block.createStatus.loading).toEqual(false)
    try {
      const args = _.merge(generateBlockFormData().next().value, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(createBlock(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.block.createStatus).toEqual(SERVER_ERROR_RESPONSE)
  })
})

describe('async action update block', () => {
  it('success update block', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.block.updateStatus.loading).toEqual(false)
    try {
      const args = _.merge(generateBlockFormData().next().value, {id: '1'})
      await store.dispatch(updateBlock(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.block.updateStatus.data).toEqual('ok')
  })

  it('failure update block', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.block.updateStatus.loading).toEqual(false)
    try {
      const args = _.merge(generateBlockFormData().next().value, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(createBlock(_.merge(args, {id: '1'}))).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.block.createStatus).toEqual(SERVER_ERROR_RESPONSE)
  })
})

describe('delete action update block', () => {
  it('success delete block', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.block.deleteStatus.loading).toEqual(false)
    try {
      await store.dispatch(deleteBlock({id: '1'})).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.block.deleteStatus.data).toEqual('ok')
  })

  it('failure delete block', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.block.deleteStatus.loading).toEqual(false)
    try {
      const args = _.merge({id: '1'}, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(deleteBlock(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.block.deleteStatus).toEqual(SERVER_ERROR_RESPONSE)
  })
})

describe('get action detail block', () => {
  it('success get block', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.block.blockDetail.loading).toEqual(false)
    const id = faker.datatype.uuid()
    try {
      await store.dispatch(getBlockDetail({id: id})).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.block.blockDetail.data.id).toEqual(id)
  })

  it('failure get block', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.block.blockDetail.loading).toEqual(false)
    const id = faker.datatype.uuid()
    try {
      const args = _.merge({id: id}, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(getBlockDetail(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.block.blockDetail).toEqual(SERVER_ERROR_RESPONSE)
  })
})

describe('get action paging block', () => {
  it('success get paging block', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.block.blocksPaging.loading).toEqual(false)
    try {
      await store.dispatch(getBlockPaging({
        page: 1,
        limit: 10,
      })).unwrap()
    } catch (e) {}
    const response = store.getState().ePlantation.block.blocksPaging

    expect(instanceOfPaging(response.data)).toEqual(true)
    expect(response.data.page).toEqual(1)
    expect(response.data.docs.length).toBeLessThanOrEqual(10)
  })

  it('failure get paging block', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.block.blocksPaging.loading).toEqual(false)
    try {
      const args = _.merge({
        page: 1,
        limit: 10,
      }, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(getBlockPaging(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.block.blocksPaging).toEqual(SERVER_ERROR_RESPONSE)
  })
})

describe('get action list block', () => {
  it('success get list block', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.block.blocksList.loading).toEqual(false)
    try {
      await store.dispatch(getBlockList({})).unwrap()
    } catch (e) {}
    const response = store.getState().ePlantation.block.blocksList

    expect(response.data.length).toBeGreaterThanOrEqual(0)
    // expect(response.data.every((value, index, values) => typeof value.id === 'string')).toEqual(true)
  })

  it('failure get list block', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.block.blocksList.loading).toEqual(false)
    try {
      const args = _.merge({}, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(getBlockList(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.block.blocksList).toEqual(SERVER_ERROR_RESPONSE)
  })
})