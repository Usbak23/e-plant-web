import { generateRawMaterialFormData } from '@app/mocks/fixture/raw-material'
import { SERVER_ERROR_RESPONSE } from '@app/mocks/fixture'
import { instanceOfPaging } from '@app/mocks/utils/helper'
import {
  createRawMaterial, getRawMaterialDetail, getRawMaterialPaging
} from '@domain/redux/e-plantation/raw-material/actions'

import { MyStore } from '@domain/redux/store'
import { X_HEADER_ERROR_OPTIONS } from '@domain/redux/utils/action'
import * as faker from 'faker'
import * as _ from 'lodash'

const store = MyStore.getStore()

// import { sum } from "lodash"

// describe('add',()=>{
//   it('should be 4',()=>{
//     expect(sum([2,2])).toBe(4)
//   })
// })

// describe('async action create raw material', () => {
//   it('success create raw material', async () => {
//     MyStore.resetState()
//     expect(store.getState().ePlantation.rawMaterial.createStatus.loading).toEqual(false)
//     try {
//       await store.dispatch(createRawMaterial(generateRawMaterialFormData().next().value)).unwrap()
//     } catch (e) {}
//     expect(store.getState().ePlantation.rawMaterial.createStatus.data).toEqual('ok')
//   })

//   it('failure create raw material', async () => {
//     MyStore.resetState()
//     expect(store.getState().ePlantation.rawMaterial.createStatus.loading).toEqual(false)
//     try {
//       const args = _.merge(generateRawMaterialFormData().next().value, X_HEADER_ERROR_OPTIONS)
//       await store.dispatch(createRawMaterial(args)).unwrap()
//     } catch (e) {}
//     expect(store.getState().ePlantation.rawMaterial.createStatus).toEqual(SERVER_ERROR_RESPONSE)
//   })
// })


describe('get action detail raw material', () => {
  it('success get raw material', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.rawMaterial.rawMaterialDetail.loading).toEqual(false)
    const id = faker.datatype.uuid()
    try {
      await store.dispatch(getRawMaterialDetail({ id: id })).unwrap()
    } catch (e) { }
    expect(store.getState().ePlantation.rawMaterial.rawMaterialDetail.data.id).toEqual(id)
  })

  // it('failure get raw material', async () => {
  //   MyStore.resetState()
  //   expect(store.getState().ePlantation.rawMaterial.rawMaterialDetail.loading).toEqual(false)
  //   const id = faker.datatype.uuid()
  //   try {
  //     const args = _.merge({id: id}, X_HEADER_ERROR_OPTIONS)
  //     await store.dispatch(getRawMaterialDetail(args)).unwrap()
  //   } catch (e) {}
  //   expect(store.getState().ePlantation.rawMaterial.rawMaterialDetail).toEqual(SERVER_ERROR_RESPONSE)
  // })
})


// describe('get action paging raw material', () => {
//   it('success get paging raw material', async () => {
//     MyStore.resetState()
//     expect(store.getState().ePlantation.rawMaterial.rawMaterialPaging.loading).toEqual(false)
//     try {
//       await store.dispatch(getRawMaterialPaging({
//         page: 1,
//         limit: 10,
//       })).unwrap()
//     } catch (e) {}
//     const response = store.getState().ePlantation.rawMaterial.rawMaterialPaging

//     expect(instanceOfPaging(response.data)).toEqual(true)
//     expect(response.data.page).toEqual(1)
//     expect(response.data.docs.length).toBeLessThanOrEqual(10)
//   })

//   it('failure get paging raw material', async () => {
//     MyStore.resetState()
//     expect(store.getState().ePlantation.rawMaterial.rawMaterialPaging.loading).toEqual(false)
//     try {
//       const args = _.merge({
//         page: 1,
//         limit: 10,
//       }, X_HEADER_ERROR_OPTIONS)
//       await store.dispatch(getRawMaterialPaging(args)).unwrap()
//     } catch (e) {}
//     expect(store.getState().ePlantation.rawMaterial.rawMaterialPaging).toEqual(SERVER_ERROR_RESPONSE)
//   })
// })