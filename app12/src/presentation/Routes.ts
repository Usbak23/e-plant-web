import { string } from "yup/lib/locale"

class Routes {
  constructor() { }

  /**
   * Level 1 routes
   */
  home = '/'
  signIn = '/sign-in'
  forgotPassword = '/forgot-password'
  resetPassword = '/reset-password'
  app = '/app'

  /**
   * Level 2 routes
   */
  dashboard = this.app + '/dashboard'
  dashboardPerOrganisasi = this.dashboard + '/perorganisasi'
  
  /**
   * Level 3 routes
   * Dashboard Performance
   */
  dashboardBjr = this.dashboard + '/bjr'
  dashboardAkp = this.dashboard + '/akp'
  dashboardYield = this.dashboard + '/yield'
  dashboardProduksi = this.dashboard + '/produksi'
  master = this.app + '/master'
  myProfile = this.app + '/my-profile'
  database = this.app + '/database'
  schedule = this.app + '/schedule'
  traction = this.app + '/traction'
  harvest = this.app + '/harvest'
  attendance = this.app + '/attendance'
  time = this.app + '/times'
  takeCare = this.app + '/take-care'
  build = this.app + '/build'
  report = this.app + '/report'
  news = this.app + '/news'
  approval = this.app + '/approval'
  request = this.app + '/request'

  /**
   * Level 3 routes
   * Master
   */
  blocks = this.master + '/blocks'
  divisions = this.master + '/divisions'
  employees = this.master + '/employees'
  organizations = this.master + '/organizations'
  rawMaterials = this.master + '/raw-materials'
  roles = this.master + '/roles'
  subActivities = this.master + '/sub-activities'
  tph = this.master + '/tph'
  toolsAndEquipment = this.master + '/tools-and-equipment'
  costs = this.master + '/costs'
  categoryItem = this.toolsAndEquipment + '/category-item'
  masterItem = this.toolsAndEquipment + '/master-item'
  item = this.toolsAndEquipment + '/vehicle-item'
  baseAndNorm = this.master + '/base-and-norm'

  /**
   * 
   * Level 4 routes
   * Master
   * 
   */
  detailOrganization = this.organizations + '/:id'
  detailBlock = this.blocks + '/:id'
  detailDivision = this.divisions + '/:id'
  detailCategoryItem = this.categoryItem + '/:id'
  detailMasterItem = this.masterItem + '/:id'
  detailItem = this.item + '/:id'
  detailRole = this.roles + '/:id'
  detailEmployee = this.employees + '/:id'
  detailRawMaterial = this.rawMaterials + '/:id'

  /**
   * Level 3 routes
   * Database
   */

  /**
   * 
   * Level 3 routes
   * Schedule
   */
  akp = this.schedule + '/akp'
  bkmTraction = this.traction + '/bkm-traction'
  maintenance = this.traction + '/maintenance'
  taxations = this.schedule + '/taxations'
  censuses = this.schedule + '/censuses'
  rkt = this.schedule + '/rkt'
  rkb = this.schedule + '/rkb'
  rkh = this.schedule + '/rkh'





  /**
   * 
   * Level 4 routes
   * Schedule
  */
  detailAkp = this.akp + '/:id'
  detailTaxation = this.taxations + '/:id'
  detailCensus = this.censuses + '/:id'
  detailBKMTraction = this.bkmTraction + '/:id'
  detailMaintenance = this.maintenance + '/:id'
  detailRkt = this.rkt + '/:organizationId'
  getEditOrganizationRKTUrl = (organizationId: string, rktId: string) => {
    return this.rkt + `/${organizationId}` + `/edit` + `/${rktId}`
  }
  getCreateOrganizationRKTUrl = (organizationId: string, year: Date) => {
    return this.rkt + `/${organizationId}` + `/create/` + `?year=${year.toJSON()}`
  }
  getAKPByDivisionAndDateUrl = (divisionId: string, dateAKP: string) => {
    return this.akp + `/${divisionId}/?dateAKP=${dateAKP}`
  }

  getTaxationByDivisionAndDateUrl = (divisionId: string, dateHarvest: string) => {
    return this.taxations + `/${divisionId}/?dateHarvest=${dateHarvest}`
  }
  reportRkt = this.rkt + '/:id' + '/report'
  detailRkb = this.rkb + '/:id'
  detailRkh = this.rkh + '/:id'
  getDivisionRKHUrl = (divisionId: string, year: string, month: string) => {
    return this.rkh + `/${divisionId}/?year=${year}&month=${month}`
  }

  getRKHDetailUrl = (divisionId: string, rkhId: string, noRkh: string) => {
    return this.rkh + `/${divisionId}/${rkhId}?noRkh=${noRkh}`
  }

  getRKHDaysUrl = (divisionId: string, rkhId: string, noRKH?: string) => {
    return this.rkh + `/${divisionId}/${rkhId}/${noRKH}`
  }


  detailRkhDay = this.rkh + '/:id' + '/:idDay'
  getOrganizationRKTDetailUrl = (organizationId?: string, rktId?: string, year?: string) => {
    return this.rkt + `/${organizationId}` + `/${rktId}` + (year ? `/?year=${year}` : '')
  }

  getOrganizationRKTUrl = (organizationId?: string, year?: string) => {
    return this.rkt + `/${organizationId}` + (year ? `/?year=${year}&status=draft` : '')
  }

  getOrganizationRKBUrl = (divisionId?: string, year?: string, month?: string) => {
    return this.rkb + `/${divisionId}` + (year ? `/?year=${year}&month=${month}` : '')
  }

  getOrganizationRKTReportUrl = (organizationId: string) => {
    return this.rkt + `/${organizationId}/report`
  }

  getOrganizationRKTNormaUrl = (organizationId: string) => {
    return this.rkt + `/${organizationId}/norma`
  }

  getOrganizationRktUpdateUrl = (organizationId: string, rktId: string, year?: string) => {
    return this.rkt + `/${organizationId}/update/${rktId}/?year=${year}`
  }

  getMyRequestListUrl = (divisionId: string, year: string, month: string) => {
    return this.myRequest + `/${divisionId}?year=${year}&month=${month}`
  }

  getRequestListRequestUrl = (divisionId: string, year: string, month: string) => {
    return this.requestList + `/${divisionId}?year=${year}&month=${month}`
  }

  getMyRequestDetailUrl = (divisionId: string, id: string, year: string, month: string) => {
    return this.myRequest + `/${divisionId}/${id}/?year=${year}&month=${month}`
  }

  getRequestListRequestDetailUrl = (divisionId: string, id: string, year: string, month: string) => {
    return this.requestList + `/${divisionId}/${id}/?year=${year}&month=${month}`
  }


  getWarehouseManangementListCardUrl = (divisionId: string, year: string, month: string) => {
    return this.warehouseManagement + `/${divisionId}?year=${year}&month=${month}`
  }

  getWarehouseManangementDetaildUrl = (divisionId: string, id: string, year: string, month: string) => {
    return this.warehouseManagement + `/${divisionId}/${id}/?year=${year}&month=${month}`
  }



  getOfficialReportUrl = (divisionId: string, year: string, month: string) => {
    return this.officalReport + `/${divisionId}?year=${year}&month=${month}`
  }

  getFertilizationListUrl = (divisionId: string, subActivity: string, year: string, month: string) => {
    return this.fertilization + `/${divisionId}?subactivity=${subActivity}&year=${year}&month=${month}`
  }

  getOfficialDetailReportUlr = (divisionId: string, id: string, year: string, month: string) => {
    return this.officalReport + `/${divisionId}/${id}/?year=${year}&month=${month}`
  }

  detailRkhDayHarvest = this.rkh + '/:id' + '/:idDay' + '/idHarvest'
  detailRkhDayTakeCare = this.rkh + '/:id' + '/:idDay' + '/idTakeCare'

  /**
   * Level 3 Harvest:
   * Harvest 
   * 
   */
  bkm = this.harvest + '/bkm'
  bpbks = this.harvest + '/bpbks'
  pma = this.harvest + '/pma'
  gardenTonnage = this.harvest + '/garden-tonnage'
  spb = this.harvest + '/spb'
  PKSTonnage = this.harvest + '/pks-tonnage'
  monitoringTph = this.harvest + '/monitoring-tph'
  spbLocal = this.harvest + '/spb-local'

  /**
   * Level 3 Build
   */
  bkmRawat = this.takeCare + '/bkm-takecare'
  getBMKRawatUrl = (divisionId: string, dateBkm: string) => {
    return this.bkmRawat + `/${divisionId}` + `/?dateBKMTakeCare=${dateBkm}`
  }

  pmaDivision = this.pma + '/:divisionId'
  detailPma = this.pmaDivision + '/detail' + '/:id'
  /**
   * Level 4 routes 
   * Harvest
   */
  bkmDivision = this.bkm + '/:divisionId'
  getDivisionBKMUrl = (divisionId: string, dateBkm: string) => {
    return this.bkm + `/${divisionId}` + `/?dateBkm=${dateBkm}`
  }

  getDetailSPB = (spbId: string) => {
    return this.spb + `/${spbId}`
  }

  detailBkm = this.bkmDivision + '/detail' + '/:id'
  creatBkm = this.bkmDivision + '/create-edit'

  /**
   *
   * Level 3 routes
   * Attendance
   */
  employeeAttendance = this.attendance + '/employee-attendance'

  /**
  *
  * Level 4 routes
  * Schedule
  */
  employeeAttendances = this.employeeAttendance + '/:id'
  createEdit = this.bkm + '/create-edit'

  /**
   *
   * Level 3 routes
   * Report
   */
  akpReport = this.report + '/akp-report'
  akpPlan = this.report + '/akp-plan'
  akpRealization = this.report + '/akp-realization'
  yieldReport = this.report + '/yield'
  bpbksReport = this.report + '/bpbks'
  rPmb = this.report + '/r-pmb'
  rkbTakecareReport = this.report + '/rkb-takecare'
  rkbHarvestReport = this.report + '/rkb-harvest'
  bjr = this.report + '/bjr'
  wageDeduction = this.report + '/wage-deduction'
  wage = this.report + '/wage'
  rrp = this.report + '/rrp'
  cropbook = this.report + '/cropbook'
  rPma = this.report + '/r-pma'
  rGardenTonnage = this.report + '/r-garden-tonnage'
  rPksTonnage = this.report + '/r-pks-tonnage'
  rBpk = this.report + '/r-bpk'
  rBmp = this.report + '/r-bmp'
  rCapel = this.report + '/r-capel'
  rBudgetingPlan = this.report + '/r-budgeting-plan'
  rBudgetingRealization = this.report + '/r-budgeting-realization'
  rBudgetingVsRealization = this.report + '/r-budgeting-vs-realization'
  rCostHarvestPerKg = this.report + '/r-cost-harvest-per-kg'
  rCostRawat = this.report + '/r-cost-rawat'
  rTotalProduction = this.report + '/r-total-production'

  /**
  *
  * Level 4 routes
  * Report
  */

  rBpkMaterial = this.rBpk + '/r-bpk-material'


  /**
   *
   * Level 3 routes
   * Request
   */
  myRequest = this.request + '/my-request'
  requestList = this.request + '/list-request'
  warehouseManagement = this.request + '/warehouse-management'
  fertilization = this.takeCare + '/fertilization'
  /**
   *
   * Level 3 routes
   * Approval
   */
  rktApproval = this.approval + '/rkt-approval'

  /**
   *
   * Level 3 routes
   * Request
   */
  officalReport = this.news + '/official-report'
}

const routes = new Routes()
export default routes