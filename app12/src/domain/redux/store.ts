import { initialState as ePlantationInitialState } from '@domain/redux/e-plantation'
import { blockSlice } from '@domain/redux/e-plantation/block/slice'
import { divisionSlice } from '@domain/redux/e-plantation/division/slice'
import { employeeSlice } from '@domain/redux/e-plantation/employee/slice'
import { masterSlice } from '@domain/redux/e-plantation/master/slice'
import { roleSlice as roleSlice2 } from '@domain/redux/user/role/slice'
import { organizationSlice } from '@domain/redux/e-plantation/organization/slice'
import { tphSlice } from '@domain/redux/e-plantation/tph/slice'
import { assistantSlice } from '@domain/redux/e-plantation/assistant/slice'
import { initialState as userInitialState, userSlice } from '@domain/redux/user/slice'
import { AnyAction, combineReducers, configureStore, createAction, getDefaultMiddleware } from '@reduxjs/toolkit'
import { createWrapper } from 'next-redux-wrapper'
import { rawMaterialSlice } from './e-plantation/raw-material/slice'
import { managerSlice } from '@domain/redux/e-plantation/manager/slice'
import { historyPurchaseSlice } from '@domain/redux/e-plantation/raw-material/history-purchase/slice'
import { historyAcceptanceSlice } from '@domain/redux/e-plantation/raw-material/history-acceptance/slice'
import { subActivitySlice } from '@domain/redux/e-plantation/sub-activity/slice'
import { costSlice } from '@domain/redux/e-plantation/cost/slice'
import { censusSlice } from '@domain/redux/e-plantation/census/slice'
import { categoryItemSlice } from '@domain/redux/e-plantation/category-item/slice'
import { masterItemSlice } from '@domain/redux/e-plantation/master-item/slice'
import { itemSlice } from '@domain/redux/e-plantation/item/slice'
import { akpSlice } from '@domain/redux/e-plantation/akp/slice'
import { taxationSlice } from '@domain/redux/e-plantation/taxation/slice'
import { rkhSlice } from '@domain/redux/e-plantation/rkh/slice'
import { RKHHarvestSlice } from './e-plantation/rkh-harvest/slice'
import { rkhTakeCareSlice } from '@domain/redux/e-plantation/rkhTakeCare/slice'
import { rktSlice } from '@domain/redux/e-plantation/rkt/slice'
import { attendanceSlice } from '@domain/redux/e-plantation/attendance/slice'
import { bkmSlice } from '@domain/redux/e-plantation/bkm/slice'
import { pmaSlice } from '@domain/redux/e-plantation/pma/slice'
import { bpbksSlice } from '@domain/redux/e-plantation/bpbks/slice'
import { gardenTonnageSlice } from './e-plantation/garden-tonnage/slice'
import { gardenPKSSlice } from './e-plantation/garden-pks/slice'
import { bkmTakeCareSlice } from './e-plantation/bkm-take-care/slice'
import { dashboardSlice } from '@domain/redux/e-plantation/dashboard/slice'
import { rkbSlice } from '@domain/redux/e-plantation/rkb/slice'
import { baseAndNormSlice } from '@domain/redux/e-plantation/base-and-norm/slice'
import { myRequestSlice } from '@domain/redux/e-plantation/my-request/slice'
import { itemCheckup } from './e-plantation/item/vehicle-item/checkup/slice'
import { itemMaintenance } from './e-plantation/item/vehicle-item/maintainance/slice'
import { officialReportSlice } from './e-plantation/official-report/slice'
import { warehouseManagementSlice } from './e-plantation/warehouse-management/slice'
import { fertilizationSlice } from './e-plantation/fertilization/slice'
import { spbSlice } from './e-plantation/spb/slice'

const RESET_REDUX_STATE = 'RESET_REDUX_STATE'
const DEV_TOOLS = process.env.NEXT_PUBLIC_DEV_TOOLS === 'true'
export const resetState = createAction<{}>(RESET_REDUX_STATE)

export class MyStore {
  private static _store: AppStore | null = null
  static initialState = {
    user: userInitialState,
    ePlantation: ePlantationInitialState,
  }

  static reducer = (state: any, action: AnyAction) => {
    // References: https://github.com/reduxjs/redux-toolkit/issues/259#issuecomment-604496169
    const userAndRoleReducerCombined = (state: any, action: AnyAction) => ({
      ...state,
      ...userSlice.reducer(state, action),
      ...(combineReducers({ role: roleSlice2.reducer }))({ role: state?.role }, action)
    })
    const rawHistory2ReducerCombined = (state: any, action: AnyAction) => ({
      ...state,
      ...rawMaterialSlice.reducer(state, action),
      ...(combineReducers({
        historyPurchase: historyPurchaseSlice.reducer,
        historyAcceptance: historyAcceptanceSlice.reducer,
      }))({ historyPurchase: state?.historyPurchase, historyAcceptance: state?.historyAcceptance }, action)
    })
    const appReducer = combineReducers({
      user: userAndRoleReducerCombined,
      ePlantation: combineReducers({
        block: blockSlice.reducer,
        division: divisionSlice.reducer,
        organization: organizationSlice.reducer,
        master: masterSlice.reducer,
        tph: tphSlice.reducer,
        // role is moved to user.role
        // role: roleSlice.reducer,
        employee: employeeSlice.reducer,
        rawMaterial: rawHistory2ReducerCombined,
        manager: managerSlice.reducer,
        assistant: assistantSlice.reducer,
        subActivity: subActivitySlice.reducer,
        cost: costSlice.reducer,
        census: censusSlice.reducer,
        categoryItem: categoryItemSlice.reducer,
        masterItem: masterItemSlice.reducer,
        item: itemSlice.reducer,
        akp: akpSlice.reducer,
        taxation: taxationSlice.reducer,
        rkh: rkhSlice.reducer,
        rkhHarvest: RKHHarvestSlice.reducer,
        rkhTakeCare: rkhTakeCareSlice.reducer,
        rkt: rktSlice.reducer,
        attendance: attendanceSlice.reducer,
        bkm: bkmSlice.reducer,
        pma: pmaSlice.reducer,
        bpbks: bpbksSlice.reducer,
        gardenTonnage: gardenTonnageSlice.reducer,
        gardenPKS: gardenPKSSlice.reducer,
        bkmTakeCare: bkmTakeCareSlice.reducer,
        dashboard: dashboardSlice.reducer,
        rkb: rkbSlice.reducer,
        baseAndNorm: baseAndNormSlice.reducer,
        myRequest: myRequestSlice.reducer,
        itemCheckup: itemCheckup.reducer,
        itemMaintenance: itemMaintenance.reducer,
        officialReport: officialReportSlice.reducer,
        warehouseManagement: warehouseManagementSlice.reducer,
        fertilization: fertilizationSlice.reducer,
        spb: spbSlice.reducer,
      }),
    })
    if (action.type === RESET_REDUX_STATE) {
      return appReducer(undefined, action)
    }
    return appReducer(state, action)
  }

  private static configureStore = () => MyStore.makeStore()

  private static makeStore = () => {
    return configureStore({
      reducer: MyStore.reducer,
      middleware: [
        ...getDefaultMiddleware({
          serializableCheck: false,
        })
      ],
      devTools: DEV_TOOLS
    })
  }

  static getStore(): ReturnType<typeof MyStore.makeStore> {
    if (MyStore._store === null) {
      MyStore._store = MyStore.configureStore()
      return MyStore._store
    }
    return MyStore._store
  }

  static resetState() {
    if (MyStore._store) {
      MyStore._store.dispatch(resetState({}))
    }
  }
}

export type AppStore = ReturnType<typeof MyStore.getStore>
const store: AppStore = MyStore.getStore()
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

export const wrapper = createWrapper<AppStore>(MyStore.getStore, { debug: false })