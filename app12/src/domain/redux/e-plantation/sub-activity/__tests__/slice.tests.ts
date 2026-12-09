import {generateSubActivityFormData} from '@app/mocks/fixture/sub-activity'
import {SERVER_ERROR_RESPONSE} from '@app/mocks/fixture'
import {instanceOfPaging} from '@app/mocks/utils/helper'
import {
  createSubActivity,
  deleteSubActivity,
  // getSubActivityDetail,
  getSubActivityList,
  getSubActivityPaging,
  updateSubActivity
} from '@domain/redux/e-plantation/sub-activity/actions'
import {MyStore} from '@domain/redux/store'
import {X_HEADER_ERROR_OPTIONS} from '@domain/redux/utils/action'
import * as faker from 'faker'
import * as _ from 'lodash'

const store = MyStore.getStore()

describe('async action create subactivity', () => {
  it('success create subactivity', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.subActivity.createStatus.loading).toEqual(false)
    try {
      await store.dispatch(createSubActivity(generateSubActivityFormData().next().value)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.subActivity.createStatus.data).toEqual('ok')
  })

  it('failure create subactivity', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.subActivity.createStatus.loading).toEqual(false)
    try {
      const args = _.merge(generateSubActivityFormData().next().value, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(createSubActivity(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.subActivity.createStatus).toEqual(SERVER_ERROR_RESPONSE)
  })
})

describe('async action update subactivity', () => {
  it('success update subactivity', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.subActivity.updateStatus.loading).toEqual(false)
    try {
      const args = _.merge(generateSubActivityFormData().next().value, {id: '1'})
      await store.dispatch(updateSubActivity(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.subActivity.updateStatus.data).toEqual('ok')
  })

  it('failure update subactivity', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.subActivity.updateStatus.loading).toEqual(false)
    try {
      const args = _.merge(generateSubActivityFormData().next().value, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(createSubActivity(_.merge(args, {id: '1'}))).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.subActivity.createStatus).toEqual(SERVER_ERROR_RESPONSE)
  })
})

describe('delete action update subactivity', () => {
  it('success delete subactivity', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.subActivity.deleteStatus.loading).toEqual(false)
    try {
      await store.dispatch(deleteSubActivity({id: '1'})).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.subActivity.deleteStatus.data).toEqual('ok')
  })

  it('failure delete subactivity', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.subActivity.deleteStatus.loading).toEqual(false)
    try {
      const args = _.merge({id: '1'}, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(deleteSubActivity(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.subActivity.deleteStatus).toEqual(SERVER_ERROR_RESPONSE)
  })
})

// describe('get action detail subactivity', () => {
//   it('success get subactivity', async () => {
//     MyStore.resetState()
//     expect(store.getState().ePlantation.subActivity.subActivityDetail.loading).toEqual(false)
//     const id = faker.datatype.uuid()
//     try {
//       await store.dispatch(getSubActivityDetail({id: id})).unwrap()
//     } catch (e) {}
//     expect(store.getState().ePlantation.subActivity.subActivityDetail.data.id).toEqual(id)
//   })

//   it('failure get subactivity', async () => {
//     MyStore.resetState()
//     expect(store.getState().ePlantation.subActivity.subActivityDetail.loading).toEqual(false)
//     const id = faker.datatype.uuid()
//     try {
//       const args = _.merge({id: id}, X_HEADER_ERROR_OPTIONS)
//       await store.dispatch(getSubActivityDetail(args)).unwrap()
//     } catch (e) {}
//     expect(store.getState().ePlantation.subActivity.SubActivityDetail).toEqual(SERVER_ERROR_RESPONSE)
//   })
// })

describe('get action paging subactivity', () => {
  it('success get paging subactivity', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.subActivity.subActivitysPaging.loading).toEqual(false)
    try {
      await store.dispatch(getSubActivityPaging({
        page: 1,
        limit: 10,
      })).unwrap()
    } catch (e) {}
    const response = store.getState().ePlantation.subActivity.subActivitysPaging

    expect(instanceOfPaging(response.data)).toEqual(true)
    expect(response.data.page).toEqual(1)
    expect(response.data.docs.length).toBeLessThanOrEqual(10)
  })

  it('failure get paging subactivity', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.subActivity.subActivitysPaging.loading).toEqual(false)
    try {
      const args = _.merge({
        page: 1,
        limit: 10,
      }, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(getSubActivityPaging(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.subActivity.subActivitysPaging).toEqual(SERVER_ERROR_RESPONSE)
  })
})

describe('get action list subactivity', () => {
  it('success get list subactivity', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.subActivity.subActivitysList.loading).toEqual(false)
    try {
      await store.dispatch(getSubActivityList({})).unwrap()
    } catch (e) {}
    const response = store.getState().ePlantation.subActivity.subActivitysList

    expect(response.data.length).toBeGreaterThanOrEqual(0)
    // expect(response.data.every((value, index, values) => typeof value.id === 'string')).toEqual(true)
  })

  it('failure get list subactivity', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.subActivity.subActivitysList.loading).toEqual(false)
    try {
      const args = _.merge({}, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(getSubActivityList(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.subActivity.subActivitysList).toEqual(SERVER_ERROR_RESPONSE)
  })
})