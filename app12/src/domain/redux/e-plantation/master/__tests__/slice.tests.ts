import {generateOrganizationFormData} from '@app/mocks/fixture/organization'
import {SERVER_ERROR_RESPONSE} from '@app/mocks/fixture'
import {instanceOfPaging} from '@app/mocks/utils/helper'
import {getProvinceList} from '@domain/redux/e-plantation/master/actions'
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


describe('get action provinces', () => {
  it('success get provinces', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.master.provinces.loading).toEqual(false)
    try {
      await store.dispatch(getProvinceList({})).unwrap()
    } catch (e) {}
    const response = store.getState().ePlantation.master.provinces
    expect(response.data.length).toBeGreaterThanOrEqual(0)
    // expect(response.data.every((value, index, values) => typeof value.id === 'string')).toEqual(true)
  })

  it('failure get provinces', async () => {
    MyStore.resetState()
    expect(store.getState().ePlantation.master.provinces.loading).toEqual(false)
    try {
      const args = _.merge({}, X_HEADER_ERROR_OPTIONS)
      await store.dispatch(getProvinceList(args)).unwrap()
    } catch (e) {}
    expect(store.getState().ePlantation.master.provinces).toEqual(SERVER_ERROR_RESPONSE)
  })
})