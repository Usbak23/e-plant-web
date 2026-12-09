import {generateCostFormData} from '@app/mocks/fixture/cost'
import {SERVER_ERROR_RESPONSE} from '@app/mocks/fixture'
import {instanceOfPaging} from '@app/mocks/utils/helper'
import {
  createCost,
  deleteCost,
  // getCostDetail,
  getCostList,
  getCostPaging,
  updateCost
} from '@domain/redux/e-plantation/cost/actions'
import {MyStore} from '@domain/redux/store'
import {X_HEADER_ERROR_OPTIONS} from '@domain/redux/utils/action'
import * as faker from 'faker'
import * as _ from 'lodash'

const store = MyStore.getStore()

describe('async action create cost', () => {
  it('success create cost', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.cost.createStatus.loading).toEqual(false)
    try {
      await store.dispatch(createCost(generateCostFormData().next().value)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.cost.createStatus.data).toEqual('ok')
  })

  it('failure create cost', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.cost.createStatus.loading).toEqual(false)
    try {
      const args = _.merge(generateCostFormData().next().value, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(createCost(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.cost.createStatus).toEqual(SERVER_ERROR_RESPONSE)
  })
})

describe('async action update cost', () => {
  it('success update cost', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.cost.updateStatus.loading).toEqual(false)
    try {
      const args = _.merge(generateCostFormData().next().value, {id: '1'})
      await store.dispatch(updateCost(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.cost.updateStatus.data).toEqual('ok')
  })

  it('failure update cost', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.cost.updateStatus.loading).toEqual(false)
    try {
      const args = _.merge(generateCostFormData().next().value, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(createCost(_.merge(args, {id: '1'}))).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.cost.createStatus).toEqual(SERVER_ERROR_RESPONSE)
  })
})

describe('delete action update cost', () => {
  it('success delete cost', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.cost.deleteStatus.loading).toEqual(false)
    try {
      await store.dispatch(deleteCost({id: '1'})).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.cost.deleteStatus.data).toEqual('ok')
  })

  it('failure delete cost', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.cost.deleteStatus.loading).toEqual(false)
    try {
      const args = _.merge({id: '1'}, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(deleteCost(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.cost.deleteStatus).toEqual(SERVER_ERROR_RESPONSE)
  })
})

// describe('get action detail cost', () => {
//   it('success get cost', async () => {
//     MyStore.resetState()
//     expect(store.getState().ePlantation.cost.costDetail.loading).toEqual(false)
//     const id = faker.datatype.uuid()
//     try {
//       await store.dispatch(getCostDetail({id: id})).unwrap()
//     } catch (e) {}
//     expect(store.getState().ePlantation.cost.costDetail.data.id).toEqual(id)
//   })

//   it('failure get cost', async () => {
//     MyStore.resetState()
//     expect(store.getState().ePlantation.cost.costDetail.loading).toEqual(false)
//     const id = faker.datatype.uuid()
//     try {
//       const args = _.merge({id: id}, X_HEADER_ERROR_OPTIONS)
//       await store.dispatch(getCostDetail(args)).unwrap()
//     } catch (e) {}
//     expect(store.getState().ePlantation.cost.CostDetail).toEqual(SERVER_ERROR_RESPONSE)
//   })
// })

describe('get action paging cost', () => {
  it('success get paging cost', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.cost.costsPaging.loading).toEqual(false)
    try {
      await store.dispatch(getCostPaging({
        page: 1,
        limit: 10,
      })).unwrap()
    } catch (e) {}
    const response = store.getState().ePlantation.cost.costsPaging

    expect(instanceOfPaging(response.data)).toEqual(true)
    expect(response.data.page).toEqual(1)
    expect(response.data.docs.length).toBeLessThanOrEqual(10)
  })

  it('failure get paging cost', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.cost.costsPaging.loading).toEqual(false)
    try {
      const args = _.merge({
        page: 1,
        limit: 10,
      }, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(getCostPaging(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.cost.costsPaging).toEqual(SERVER_ERROR_RESPONSE)
  })
})

describe('get action list cost', () => {
  it('success get list cost', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.cost.costsList.loading).toEqual(false)
    try {
      await store.dispatch(getCostList({})).unwrap()
    } catch (e) {}
    const response = store.getState().ePlantation.cost.costsList

    expect(response.data.length).toBeGreaterThanOrEqual(0)
    // expect(response.data.every((value, index, values) => typeof value.id === 'string')).toEqual(true)
  })

  it('failure get list cost', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.cost.costsList.loading).toEqual(false)
    try {
      const args = _.merge({}, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(getCostList(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.cost.costsList).toEqual(SERVER_ERROR_RESPONSE)
  })
})