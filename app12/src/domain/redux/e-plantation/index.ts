import { initialState as blockInitialState } from '@domain/redux/e-plantation/block/slice'
import { initialState as divisionInitialState } from '@domain/redux/e-plantation/division/slice'
import { initialState as masterInitialState } from '@domain/redux/e-plantation/master/slice'
import { initialState as organizationInitialState } from '@domain/redux/e-plantation/organization/slice'
import { initialState as roleInitialState } from '@domain/redux/e-plantation/role/slice'
import { initialState as historyPurchase } from '@domain/redux/e-plantation/raw-material/history-purchase/slice'
import { initialState as historyAcceptance } from '@domain/redux/e-plantation/raw-material/history-acceptance/slice'
import { initialState as rawMaterialInitialState } from '@domain/redux/e-plantation/raw-material/slice'
import { initialState as employeeInitialState } from '@domain/redux/e-plantation/employee/slice'
import { initialState as assistantInitialState } from '@domain/redux/e-plantation/assistant/slice'
import { initialState as categoryItemInitialState } from '@domain/redux/e-plantation/category-item/slice'
import { initialState as masterItemInitialState } from '@domain/redux/e-plantation/master-item/slice'
import { initialState as itemInitialState } from '@domain/redux/e-plantation/item/slice'
import { initialState as akpInitialState } from '@domain/redux/e-plantation/akp/slice'
import { initialState as taxationInitialState } from '@domain/redux/e-plantation/taxation/slice'
import { initialState as rkhTakeCareInitialState } from '@domain/redux/e-plantation/rkhTakeCare/slice'
import { initialState as rktTakeCareInitialState } from '@domain/redux/e-plantation/rkt/slice'
import { initialState as attendanceState } from '@domain/redux/e-plantation/attendance/slice'
import { initialState as bkmInitialState } from '@domain/redux/e-plantation/bkm/slice'
import { initialState as bpbksInitialState } from '@domain/redux/e-plantation/bpbks/slice'
import { initialState as baseAndNormInitialState } from '@domain/redux/e-plantation/base-and-norm/slice'
import { initialState as myRequestInitialState } from '@domain/redux/e-plantation/my-request/slice'
import { initialState as itemCheckupInitialState } from '@domain/redux/e-plantation/item/vehicle-item/checkup/slice'
import { initialState as ItemMaintenanceInitialState } from '@domain/redux/e-plantation/item/vehicle-item/maintainance/slice'
import { initialState as officialReportInitialState } from '@domain/redux/e-plantation/official-report/slice'
import { initialState as spbInitialState } from '@domain/redux/e-plantation/spb/slice'
import { initialState as dashboardInitialState } from '@domain/redux/e-plantation/dashboard/slice'



export const initialState = {
  block: blockInitialState,
  division: divisionInitialState,
  organization: organizationInitialState,
  master: masterInitialState,
  // Role is moved to user.role
  // role: roleInitialState,
  employee: employeeInitialState,
  /*
   * Do not use assistant, please use employee
   */
  assistant: assistantInitialState,
  rawMaterial: {
    ...rawMaterialInitialState,
    historyPurchase,
    historyAcceptance,
  },
  categoryItem: categoryItemInitialState,
  masterItem: masterItemInitialState,
  item: itemInitialState,
  ItemCheckup: itemCheckupInitialState,
  akp: akpInitialState,
  taxation: taxationInitialState,
  rkhTakeCare: rkhTakeCareInitialState,
  rkt: rktTakeCareInitialState,
  attendance: attendanceState,
  bkm: bkmInitialState,
  bpbks: bpbksInitialState,
  baseAndNorm: baseAndNormInitialState,
  myRequest: myRequestInitialState,
  officialReport: officialReportInitialState,
  spb: spbInitialState,
  dashboard: dashboardInitialState,
  
}
export type EPlantationState = typeof initialState