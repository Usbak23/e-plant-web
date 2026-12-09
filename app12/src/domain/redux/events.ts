import {
  OrganizationExportParams, OrganizationFormData, OrganizationListParams, OrganizationPagingParams
} from '@app/model/Organization'
import {RoleFormData, RoleListParams, RolePagingParams} from '@app/model/Role'
import {TPHFormData, TPHListParams, TPHPagingParams} from '@app/model/TPH'
import {AttendanceFormData, AttendanceFormDataUpload, AttendanceListParams, AttendancePagingParams} from '@app/model/Attendance'
import {ChangePasswordArgs, ConfirmEmailType, UpdateEmailType, UpdatePasswordArgs, UserFormDataUpload} from '@app/model/User'
import {CreateFormType, DeleteFormType, DetailFormType, DetailRKhFormType, DetailUserFormType, StandardParam, UpdateFormType} from '@app/model/Base'
import {BlockExportParams, BlockFormData, BlockListParams, BlockPagingParams} from '@app/model/Block'
import {ArgsOptions} from '@app/model/ComponentProps'
import {DivisionExportParams, DivisionFormData, DivisionListParams, DivisionPagingParams} from '@app/model/Division'
import {EmployeeExportParams, EmployeeFormData, EmployeeListCostParams, EmployeeListParams, EmployeePagingParams} from '@app/model/Employee'
import {getAssistantList} from '@domain/redux/e-plantation/assistant/actions'
import {
  clearStateCreateBlock,
  clearStateDeleteBlock,
  clearStateExportBlocksCsv,
  clearStateUpdateBlock,
  createBlock,
  deleteBlock,
  exportBlocksCsv,
  getBlockDetail,
  getBlockList,
  getBlockListForeman,
  getBlockPaging,
  updateBlock
} from '@domain/redux/e-plantation/block/actions'
import {
  clearStateCreateDivision,
  clearStateDeleteDivision,
  clearStateExportDivisionsCsv,
  clearStateGetDivisionList,
  clearStateUpdateDivision,
  createDivision,
  deleteDivision,
  exportDivisionsCsv,
  getDivisionDetail,
  getDivisionList,
  getDivisionPaging,
  updateDivision
} from '@domain/redux/e-plantation/division/actions'
import {
  clearStateExportEmployeesCsv,
  createEmployee,
  deleteEmployee,
  exportEmployeesCsv,
  getEmployeeDetail,
  getEmployeeList,
  getEmployeePaging,
  updateEmployee,
  getEmployeeListCost
} from '@domain/redux/e-plantation/employee/actions'
import {
  getAllLoad,
  getForeman,
  getModules,
  getProvinceList,
  getSupervisions,
  getTypeEmployees, getUom,
  getWorkStatus,
  getYearRange,
  unitLoad
} from '@domain/redux/e-plantation/master/actions'
import {
  clearStateCreateOrganization,
  clearStateDeleteOrganization,
  clearStateExportOrganizationsCsv,
  clearStateGetOrganizationDetail,
  clearStateUpdateOrganization,
  createOrganization,
  deleteOrganization,
  exportOrganizationsCsv,
  getOrganizationDetail,
  getOrganizationList,
  getOrganizationPaging,
  updateOrganization,
  uploadLogoOrganization
} from '@domain/redux/e-plantation/organization/actions'
import {
  createCategoryItem,
  clearStateCreateCategoryItem,
  updateCategoryItem,
  clearStateUpdateCategoryItem,
  deleteCategoryItem,
  clearStateDeleteCategoryItem,
  getCategoryItemDetail,
  getCategoryItemPaging,
  getCategoryItemList,
  exportCategoriesItemCsv,
  clearStateExportCategoriesItemCsv,
  clearStateGetCategoryItemList,
  downloadTemplateCategoryItem,
  importCategoryItem,
  clearStateImportCategoryItem
} from '@domain/redux/e-plantation/category-item/actions'
import {
  createMasterItem,
  clearStateCreateMasterItem,
  updateMasterItem,
  clearStateUpdateMasterItem,
  deleteMasterItem,
  clearStateDeleteMasterItem,
  getMasterItemDetail,
  getMasterItemPaging,
  exportMasterItemCsv,
  clearStateExportMasterItemCsv,
  getMasterItemList,
  downloadTemplateMasterItem,
  clearStateDownloadTemplateMasterItem,
  importMasterItem,
  clearStateImportMasterItem
} from '@domain/redux/e-plantation/master-item/actions'

import {
  createItem,
  clearStateCreateItem,
  updateItem,
  clearStateUpdateItem,
  deleteItem,
  clearStateDeleteItem,
  getItemDetail,
  getItemPaging,
  getItemList,
  exportItemCsv,
  clearStateExportItemCsv,
  downloadTemplateItem,
  clearStateDownloadTemplateItem,
  importItem,
  clearStateImportItem
} from '@domain/redux/e-plantation/item/actions'

import {clearStateCreateRole, clearStateDeleteRole, clearStateUpdateRole} from '@domain/redux/e-plantation/role/actions'
import {
  clearStateCreateTPH,
  clearStateDeleteTPH,
  clearStateUpdateTPH,
  createTPH,
  deleteTPH,
  getTHPList,
  getTPHDetail,
  getTPHPaging,
  updateTPH,
  downloadTemplateTPH,
  clearStateDownloadTemplateTPH,
  importTPH,
  clearStateImportTPH
} from '@domain/redux/e-plantation/tph/actions'
import {
  clearStateCreateMyRequest,
  clearStateDeleteMyRequest,
  clearStateUpdateMyRequest,
  createMyRequest,
  deleteMyRequest,
  getMyRequestList,
  getMyRequestDetail,
  clearStateGetMyRequestDetail,
  getMyRequestPaging,
  updateMyRequest,
  processMyRequest,
  clearStateProcessMyRequest
} from '@domain/redux/e-plantation/my-request/actions'
import {
  clearDownloadAttandanceXls,
  clearStateCreateAttendance,
  clearStateDeleteAttendance,
  clearStateListAttandance,
  clearStateUpdateAttendance,
  createAttendance,
  deleteAttendance,
  downloadAttandanceXls,
  getAttendanceList,
  updateAttendance,
  uploadAttendance
} from '@domain/redux/e-plantation/attendance/actions'
import {MyStore, resetState} from '@domain/redux/store'
import {
  changePassword,
  clearStateAuthRequest,
  clearStateChangePasswordRequest,
  clearStateConfirmEmailRequest,
  clearStateForgotPasswordRequest,
  clearStateGeneratePasswordRequest,
  clearStateLogOutRequest,
  clearStateResetPasswordRequest,
  clearStateUpdateEmailRequest,
  clearStateUpdatePasswordRequest,
  clearStateUploadImageProfilRequest,
  confirmEmail,
  forgotPassword,
  generatePassword,
  getCurrentUser,
  loginWithNipOrEmail,
  logOut,
  resetPassword,
  updateEmail,
  updatePassword,
  uploadImageProfil
} from '@domain/redux/user/actions'
import {LoginArgs} from '@domain/services/user/Auth'
import * as role2 from '@domain/redux/user/role/actions'
import {clearStateExportRolesCsv, exportRolesCsv} from '@domain/redux/user/role/actions'
import {ForgotPasswordArgs, ResetPasswordArgs} from '@domain/services/user/Profile'
import {AllLoadParams, AllLoadType, ModuleAccessParam, SupervisionType, TypeEmployeeParams, TypeEmployeeStatusParams, TypeFormanParams, UnitLoadParams} from '@app/model/Master'
import {
  RawMaterialExportCsvParam,
  RawMaterialFormData,
  RawMaterialListParams,
  RawMaterialPagingParams, RawMaterialUsedFormData,
  RMHistoryAcceptanceFormData,
  RMHistoryAcceptancePaging,
  RMHistoryAcceptancePagingParams,
  RMHistoryPurchaseFormData,
  RMHistoryPurchasePagingParams
} from '@app/model/RawMaterial'
import {
  clearStateCreateRawMaterial,
  clearStateDeleteRawMaterial,
  clearStateExportRawMaterialCsv,
  clearStateUpdateRawMaterial, clearStateUsedStockRawMaterial,
  createRawMaterial,
  deleteRawMaterial,
  exportRawMaterialCsv,
  getRawMaterialDetail,
  getRawMaterialList,
  getRawMaterialPaging,
  updateRawMaterial,
  usedStockRawMaterial
} from './e-plantation/raw-material/actions'
import {SubActivityFormData, SubActivityListParams, SubActivityPagingParams} from '@app/model/SubActivity'
import {clearStateCreateSubActivity, clearStateDownloadTemplateSubActivity, clearStateExportSubActivitysCsv, clearStateImportSubActivity, clearStateUpdateSubActivity, createSubActivity, deleteSubActivity, downloadTemplateSubActivity, exportSubActivitiesCsv, getSubActivityList, getSubActivityPaging, importSubActivity, updateSubActivity} from './e-plantation/sub-activity/actions'
import {CostFormData, CostPagingParams} from '@app/model/Cost'
import {clearStateExportCostsCsv, createCost, deleteCost, exportCostsCsv, getCostPaging, updateCost} from './e-plantation/cost/actions'
import {CensusExportParams, CensusFormData, CensusPagingParams} from '@app/model/Census'
import {clearStateExportCensussCsv, createCensus, deleteCensus, exportCensussCsv, getCensusPaging, updateCensus, getCensusDetail, clearStateUpdateCensus, clearStateDeleteCensus, clearStateCreateCensus} from './e-plantation/census/actions'
import {CategoryItemExportParams, CategoryItemFormData, CategoryItemListParams, CategoryItemPagingParams} from '@app/model/CategoryItem'
import {MasterItemExportParams, MasterItemFormData, MasterItemListParams, MasterItemPagingParams} from '@app/model/MasterItem'
import {ItemListParams, ItemExportParams, ItemFormData, ItemPagingParams} from '@app/model/Item'
import {AkpExportParams, AkpFormData, AkpListParams, AkpPagingParams} from '@app/model/Akp'
import {
  createAkp,
  clearStateCreateAkp,
  updateAkp,
  clearStateUpdateAkp,
  deleteAkp,
  clearStateDeleteAkp,
  getAkponDetail,
  getAkponPaging,
  // getAkponList,
  clearStateGetAKPPaging,
  exportAkponCsv,
  clearStateExportAkpCsv,
  getAkponList
} from '@domain/redux/e-plantation/akp/actions'
import {TaxationExportParams, TaxationFormData, TaxationListParams, TaxationPagingParams, TaxationRealizationThisDay} from '@app/model/Taxation'
import {
  clearStateCreateTaxation,
  createTaxation,
  deleteTaxation,
  clearStateUpdateTaxation,
  clearStateDeleteTaxation,
  updateTaxation,
  getTaxationDetail,
  clearStateDeleteTaxationDetail,
  getTaxationPaging,
  getTaxationList,
  exportTaxationCsv,
  clearStateExportTaxationCsv,
  getRealization,
  clearStateGetTaxationPaging
} from './e-plantation/taxation/actions'
import routes from '@presentation/Routes'
import {
  clearStateCreateRMHistoryPurchase,
  clearStateDeleteRMHistoryPurchase,
  clearStateUpdateRMHistoryPurchase,
  createRMHistoryPurchase,
  deleteRMHistoryPurchase, getRMHistoryPurchaseDetail,
  getRMHistoryPurchasePaging,
  updateRMHistoryPurchase
} from '@domain/redux/e-plantation/raw-material/history-purchase/actions'
import {
  clearStateCreateRMHistoryAcceptance,
  clearStateDeleteRMHistoryAcceptance,
  clearStateUpdateRMHistoryAcceptance,
  createRMHistoryAcceptance,
  deleteRMHistoryAcceptance, getRMHistoryAcceptanceDetail,
  getRMHistoryAcceptancePaging,
  updateRMHistoryAcceptance
} from '@domain/redux/e-plantation/raw-material/history-acceptance/actions'
import {RkhBlockListParams, RkhExportDetailParams, RkhExportParams, RkhFormData, RkhNormSubActivity, RkhPagingParams} from '@app/model/Rkh'
import {clearStateCreateRKH, clearStateDeleteRKH, clearStateExportDetailRKHCsv, clearStateExportRKHCsv, clearStateUpdateRKH, createRKH, deleteRKH, exportDetailRKHCsv, exportRKHCsv, getRkhBlockList, getRKHDetail, getRkhListNormSubActivity, getRKHPaging, updateRKH} from './e-plantation/rkh/actions'
import {RkhHarvestExportParams, RkhHarvestFormData, RkhHarvestPagingParams} from '@app/model/RkhHarvest'
import {clearStateCreateRKHHarvest, clearStateExportRKHHarvestCsv, clearStateUpdateRKHHarvest, createRKHHarvest, exportRKHHarvestCsv, getRKHHarvestDetail, getRKHHarvestPaging, updateRKHHarvest} from './e-plantation/rkh-harvest/actions'
import {RkhTakeCareExportParams, RkhTakeCareFormData, RkhTakeCareListParams, RkhTakeCarePagingParams} from '@app/model/RkhTakeCare'
import {
  createRKHTakeCare,
  clearStateCreateRKHTakeCare,
  updateRKHTakeCare,
  clearStateUpdateRKHTakeCare,
  deleteRKHTakeCare,
  clearStateDeleteRKHTakeCare,
  getRKHTakeCareDetail,
  getRKHTakeCarePaging,
  exportRKHTakeCareCsv,
  clearStateExportRKHTakeCareCsv,
  getRKHTakeCareList,
  clearStateGetRKHTakeCareDetail
} from '@domain/redux/e-plantation/rkhTakeCare/actions'
import {NormDetailParams, NormItemUpdate, RktApproveForm, RktExportParams, RktFormNormaType, RktFormType, RktPagingParams, RktPublishLockType, SummaryParams} from '@app/model/Rkt'
import {
  approveRkt,
  clearStateApproveRkt,
  rejectRkt,
  clearStateRejectRkt,
  clearStateCreateNorma,
  clearStateCreateRkt,
  clearStateDeleteRkt,
  clearStatePublish,
  clearStateExportRktCsv,
  clearStateNormDetail, clearStateRktDetail,
  clearStateUpdateItemNorma,
  clearStateUpdateRkt,
  createNorma,
  createRkt,
  deleteRkt,
  detailNorma,
  exportRktCsv,
  getdetailRkt,
  getRktPaging,
  getSummaryRkt,
  itemDetailNorma,
  lock,
  publish,
  updateItemNorma,
  updateRkt
} from '@domain/redux/e-plantation/rkt/actions'
import {BkmExportParams, BkmFormData, BkmListParams, BkmPagingParams} from '@app/model/Bkm'
import {clearStateCreateBkm, clearStateDeleteBkm, clearStateDeleteEmployeeBkm, clearStateExportBkmCsv, clearStateGetBkmPaging, clearStateUpdateBkm, createBkm, deleteBkm, deleteEmployeeBkm, exportBkmCsv, getBkmDetail, getBkmList, getBkmPaging, updateBkm} from '@domain/redux/e-plantation/bkm/actions'
import {clearStateCreatePma, clearStateDeletePma, clearStateDeletePmaEmployee, clearStateExportPmaCsv, clearStatePmaPaging, clearStateUpdatePma, createPma, deletePma, deletePmaEmployee, exportPmaCsv, getPmaDetail, getPmaList, getPmaPaging, updatePma} from '@domain/redux/e-plantation/pma/actions'
import {PmaFormData, PmaPagingParams, PmaListParams, PmaExportParams} from '@app/model/Pma'
import {GardenTonnageExportParams, GardenTonnageFormData, GardenTonnageFormDataUpload, GardenTonnageListParams, GardenTonnagePagingParams} from '@app/model/GardenTonnage'
import {clearDownloadGardenTonnageXls, clearStateCreateGardentonnage, clearStateDeleteGardentonnage, clearStateExportGardenTonnagesXls, clearStateGetGardentonnagePaging, clearStateUpdateGardentonnage, createGardentonnage, deleteGardentonnage, downloadGardenTonnageXls, exportGardenTonnagesXls, getGardentonnageDetail, getGardentonnageList, getGardentonnagePaging, updateGardentonnage, uploadGardentonnage} from '@domain/redux/e-plantation/garden-tonnage/actions'
import {clearStateCreateGardenpks, clearStateDeleteGardenpks, clearStateExportGardenPKSsXls, clearStateUpdateGardenpks, createGardenpks, deleteGardenpks, exportGardenPKSsXls, getGardenpksDetail, getGardenpksList, getGardenpksPaging, updateGardenpks, uploadGardenpks} from '@domain/redux/e-plantation/garden-pks/actions'
// @ts-ignore
import {GardenPKSExportParams, GardenPKSFormData, GardenPKSFormDataUpload, GardenPKSListParams, GardenPKSPagingParams} from '@app/model/GardenPKS'
import {clearStateCreateBPBKS, clearStateDeleteBPBKS, clearStateExportBPBKSXls, clearStatePagingBPBKS, clearStateUpdateBPBKS, createBPBKS, deleteBPBKS, exportBPBKSXls, getBPBKSList, getBPBKSPaging, updateBPBKS, scanQRBPBKS, clearStateScanQRBPBKS} from './e-plantation/bpbks/actions'
import {BPBKSEXportParams, BPBKSFormData, BPBKSListParams, BPBKSPagingParams, BPBPKSFormDataUpdate} from '@app/model/Bpbks'
import {BkmTakeCareExportParams, BkmTakeCareFormData, BkmTakeCareFormEditData, BkmTakeCarePagingParams} from '@app/model/BkmTakeCare'
import {clearStateCreateBkmTakeCare, clearStateDeleteBkmTakeCare, clearStateExportBkmTakeCaresCsv, clearStateUpdateBkmTakeCare, createBkmTakeCare, deleteBkmTakeCare, exportBkmTakeCaresCsv, getBkmTakeCareDetail, getBkmTakeCarePaging, updateBkmTakeCare, clearStateGetBKMTakeCarePaging} from '@app/domain/redux/e-plantation/bkm-take-care/actions'
import {BudgetingParams, DashboardParams, DashboardProduksiChartsParams, DashboardProduksiOrganisasiParams} from '@app/model/Dashboard'
import {getDasboardAKPChart, getDasboardAKPTablePlanning, getDasboardAKPTableRealization, getDasboardAllChart, getDasboardBjrBlockTable, getBjrDashboard, getAkpDashboard, getYieldDashboard, getProduksiDashboard, getDasboardBPBKSTable, getDasboardEmployeeWageDeductionTable, getDasboardEmployeeWagesTable, getDasboardRefresh, getDasboardRKBTableHarvest, getDasboardRKBTableTakecare, getDasboardYieldTable, getGardenTonnageReport, getPMA, getTonnagePKS, getDasboardAKPTableReport, getDasboardRrp, getDasboardRpma, getDasboardCropbook, getDasboardRKBMaterial, getDasboardBpk, getDasboardBpkDetail, getDasboardBmp, getBudgetingPlan, getBudgetingRealization, getTableChapel, exportBudgetingPlan, clearStateExportBudgetingPlan, exportBudgetingRealization, clearStateExportBudgetingRealization, exportChapel, clearStateExportChapel, getDashboardCostHarvestperKgTable, getDashboardCostrRawatTable, getDashboardTotalProductionTable, getBudgetingVsRealization, getDashboardProduksiOrganisasi, getDashboardProduksiCharts, exportEmployeeWages} from './e-plantation/dashboard/actions'
import {RKBDetailParam, RKBExportParams, RKBFormData, RKBPagingParams, RKBSummaryParams} from '@app/model/RKB'
import {clearStateCreateRKB, clearStateCreateRKBSummary, clearStateDeleteRKB, clearStateExportRKBsXls, clearStateGetRKBPaging, clearStateUpdateRKB, createRKB, deleteRKB, exportRKBXls, getRKBDetail, getRKBPaging, getRKBSummary, updateRKB} from './e-plantation/rkb/actions'
import {BaseAndNormParams, BaseEmployeeWagesFormCreateThirdVersionType, BaseTransportaionFormData, NormFormData, NormItemFormData, NormMaterialFormData, NormSubActivityFormData} from '@app/model/BaseAndNorm'
import {clearDeleteTransportation, clearStateCreateBaseEmployeeWageDeduction, clearStateCreateBaseEmployeeWages, clearStateCreateBaseTransportationEmployee, clearStateCreateNorm, clearStateCreateNormItem, clearStateCreateNormMaterial, clearStateCreateNormSubActivity, clearStateDeleteNormItem, clearStateDeleteNormMaterial, clearStateDeleteNormSubActivity, clearStateUpdateNormItem, clearStateUpdateNormMaterial, clearStateUpdateNormSubActivity, clearStateUpdateTransportation, createBaseEmployeeWageDeduction, createBaseEmployeeWages, createBaseTransportationEmployee, createNorm, createNormItem, createNormMaterial, createNormSubActivity, deleteNormItem, deleteNormMaterial, deleteNormSubActivity, deleteTransportation, getBaseEmployeeWageDeductionDetail, getBaseEmployeeWagesDetail, getBaseTransportationEmployeeDetail, getBaseTransportationEmployeeList, getNormDetail, getNormItemList, getNormMaterialList, getNormSubActivityList, updateNormItem, updateNormMaterial, updateNormSubActivity, updateTransportation} from './e-plantation/base-and-norm/actions'
import {MyRequestFormData, MyRequestListParams, MyRequestPagingParams, RequestReasonFormData} from '@app/model/MyRequest'
import {clearStateCreateItemCheckup, clearStateUpdateItemCheckup, createItemCheckup, getItemCheckupPaging, updateItemCheckup, deleteItemCheckup, clearStateDeleteItemCheckup, getItemCheckupDetail, exportCheckup, clearStateExportCheckup} from './e-plantation/item/vehicle-item/checkup/actions'
// import {ItemCheckupFormData, ItemCheckupPagingParams} from '@app/model/CheckupItem'
import {ItemMaintenanceFormData, ItemMaintenancePagingParams, ItemMaintenanceParams} from '@app/model/Maintenance'
import {clearStateCreateItemMaintenance, clearStateDeleteItemMaintenance, clearStateExportMaintenance, clearStateUpdateItemMaintenance, createItemMaintenance, deleteItemMaintenance, exportMaintenance, getItemMaintenanceDetail, getItemMaintenancePaging, updateItemMaintenance} from './e-plantation/item/vehicle-item/maintainance/actions'
import {OfficialReportExportParam, OfficialReportFormData, OfficialReportPagingParams} from '@app/model/OfficialReport'
import {clearStateCreateOfficialReport, clearStateDeleteFile, clearStateDeleteOfficialReport, clearStateDetailOfficialReport, clearStateExportReportFile, clearStateUpdateOfficialReport, createOfficialReport, deleteFile, deleteOfficialReport, exportOfficialReportFile, getOfficialReportDetail, getOfficialReportPaging, updateOfficialReport} from './e-plantation/official-report/actions'
import {WarehouseApproveFormData, WarehouseBPUFormData, WarehousePagingParams} from '@app/model/WarehouseManagement'
import {clearStateCreateBPUWarehouseManagent, clearStateCreateWarehouseApprovalManagement, createWarehouseManagementAppoval, createWarehouseManagementBPU, getWarehouseManagementDetail, getWarehouseManagementPaging} from './e-plantation/warehouse-management/actions'
import {FertilizationFormData, FertilizationPagingParams} from '@app/model/Fertilization'
import {clearStateCreateFertilization, clearStateDeleteFertilization, clearStateUpdateFertilization, createFertilization, deleteFertilization, getFertilizationDetail, getFertilizationPaging, updateFertilization} from './e-plantation/fertilization/actions'
import {SPBExportParams, SPBFormData, SPBListParams, SPBPagingParams} from '@app/model/Spb'
import {clearStateCreateSPB, clearStateDeleteSPB, clearStateExportSPBCsv, clearStateGetSPBDetail, clearStateUpdateSPB, createSPB, deleteSPB, exportSPBCsv, getSPBDetail, getSPBList, getSPBPaging, updateSPB} from './e-plantation/spb/actions'
import {ItemCheckupFormData, ItemCheckupPagingParams, ItemCheckupParams} from '@app/model/ItemCheckup'


const store = MyStore.getStore()

const events = {
  user: {
    auth: {
      loginWithEmailPassword: (args: LoginArgs & ArgsOptions) => store.dispatch(loginWithNipOrEmail(args)),
      clearStateAuthRequest: () => store.dispatch(clearStateAuthRequest()),
      logOut: (args: ArgsOptions) => {
        return store
          .dispatch(logOut(args))
          .unwrap()
          .then((_) => {
            store.dispatch(resetState({}))
            // if (window) {
            //   window.location.replace(routes.signIn)
            // }
          })
      },
      clearStateLogOutRequest: () => store.dispatch(clearStateLogOutRequest())
    }, profile: {
      getCurrentUser: (args: ArgsOptions) => store.dispatch(getCurrentUser(args)),
      forgotPassword: (args: ForgotPasswordArgs & ArgsOptions) => store.dispatch(forgotPassword(args)),
      clearStateForgotPasswordRequest: () => store.dispatch(clearStateForgotPasswordRequest()),
      resetPassword: (args: ResetPasswordArgs & ArgsOptions) => store.dispatch(resetPassword(args)),
      clearStateResetPasswordRequest: () => store.dispatch(clearStateResetPasswordRequest()),
      changePassword: (args: ChangePasswordArgs) => store.dispatch(changePassword(args)),
      clearStateChangePasswordRequest: () => store.dispatch(clearStateChangePasswordRequest()),
      generatePassword: (args: DetailFormType) => store.dispatch(generatePassword(args)),
      clearStateGeneratePasswordRequest: () => store.dispatch(clearStateGeneratePasswordRequest()),
      updatePassword: (args: UpdatePasswordArgs) => store.dispatch(updatePassword(args)),
      clearStateUpdatePasswordRequest: () => store.dispatch(clearStateUpdatePasswordRequest()),
      updateEmail: (args: UpdateEmailType & ArgsOptions) => store.dispatch(updateEmail(args)),
      clearStateUpdateEmailRequest: () => store.dispatch(clearStateUpdateEmailRequest()),
      confirmEmail: (args: ConfirmEmailType & ArgsOptions) => store.dispatch(confirmEmail(args)),
      clearStateConfirmEmailRequest: () => store.dispatch(clearStateConfirmEmailRequest()),
      uploadImageProfil: (args: UserFormDataUpload) => store.dispatch(uploadImageProfil(args)),
      clearStateUploadImageProfilRequest: () => store.dispatch(clearStateUploadImageProfilRequest()),
    }, role: {
      createRole: (args: CreateFormType<RoleFormData>) => store.dispatch(role2.createRole(args)),
      clearStateCreateRole: () => store.dispatch(role2.clearStateCreateRole()),
      updateRole: (args: UpdateFormType<RoleFormData>) => store.dispatch(role2.updateRole(args)),
      clearStateUpdateRole: () => store.dispatch(role2.clearStateUpdateRole()),
      deleteRole: (args: DeleteFormType) => store.dispatch(role2.deleteRole(args)),
      clearStateDeleteRole: () => store.dispatch(role2.clearStateDeleteRole()),
      getRoleDetail: (args: DetailFormType) => {
        return store.dispatch(role2.getRoleDetail(args))
      },
      getRolePaging: (args: RolePagingParams) => store.dispatch(role2.getRolePaging(args)),
      getRoleList: (args: RoleListParams & ArgsOptions) => store.dispatch(role2.getRoleList(args)),
      exportRolesCsv: (args: OrganizationExportParams) => store.dispatch(exportRolesCsv(args)),
      clearStateExportRolesCsv: () => store.dispatch(clearStateExportRolesCsv())
    }
  }, ePlantation: {
    master: {
      getProvinceList: (args: StandardParam & ArgsOptions) => store.dispatch(getProvinceList(args)),
      typeEmployees: (args: TypeEmployeeParams) => store.dispatch(getTypeEmployees(args)),
      // @ts-ignore
      getWorkStatus: (args: TypeEmployeeStatusParams) => store.dispatch(getWorkStatus(args)),
      // @ts-ignore
      getSupervisions: (args: TypeEmployeeParams) => store.dispatch(getSupervisions(args)),
      getModules: (args: ModuleAccessParam) => store.dispatch(getModules(args)),
      getYearRange: (args: ArgsOptions) => store.dispatch(getYearRange(args)),
      getUom: (args: ArgsOptions) => store.dispatch(getUom(args)),
      getForeman: (args: TypeFormanParams) => store.dispatch(getForeman(args)),
      getAllLoad: (args: AllLoadParams) => store.dispatch(getAllLoad(args)),
      unitLoad: (args: UnitLoadParams) => store.dispatch(unitLoad(args)),
    }, assistant: {
      getAssistantList: (args: StandardParam & ArgsOptions) => store.dispatch(getAssistantList(args))
    }, block: {
      createBlock: (args: CreateFormType<BlockFormData>) => store.dispatch(createBlock(args)),
      clearStateCreateBlock: () => store.dispatch(clearStateCreateBlock()),
      updateBlock: (args: UpdateFormType<BlockFormData>) => store.dispatch(updateBlock(args)),
      clearStateUpdateBlock: () => store.dispatch(clearStateUpdateBlock()),
      deleteBlock: (args: DeleteFormType) => store.dispatch(deleteBlock(args)),
      clearStateDeleteBlock: () => store.dispatch(clearStateDeleteBlock()),
      getBlockDetail: (args: DetailFormType) => store.dispatch(getBlockDetail(args)),
      getBlockPaging: (args: BlockPagingParams) => store.dispatch(getBlockPaging(args)),
      getBlockList: (args: BlockListParams) => store.dispatch(getBlockList(args)),
      getBlockListForeman: (args: BlockListParams) => store.dispatch(getBlockListForeman(args)),
      exportBlocksCsv: (args: BlockExportParams) => store.dispatch(exportBlocksCsv(args)),
      clearStateExportBlocksCsv: () => store.dispatch(clearStateExportBlocksCsv())
    }, division: {
      createDivision: (args: CreateFormType<DivisionFormData>) => store.dispatch(createDivision(args)),
      clearStateCreateDivision: () => store.dispatch(clearStateCreateDivision()),
      updateDivision: (args: UpdateFormType<DivisionFormData>) => store.dispatch(updateDivision(args)),
      clearStateUpdateDivision: () => store.dispatch(clearStateUpdateDivision()),
      deleteDivision: (args: DeleteFormType) => store.dispatch(deleteDivision(args)),
      clearStateDeleteDivision: () => store.dispatch(clearStateDeleteDivision()),
      getDivisionDetail: (args: DetailFormType) => store.dispatch(getDivisionDetail(args)),
      getDivisionPaging: (args: DivisionPagingParams) => store.dispatch(getDivisionPaging(args)),
      getDivisionList: (args: DivisionListParams) => store.dispatch(getDivisionList(args)),
      clearStateGetDivisionList: () => store.dispatch(clearStateGetDivisionList()),
      exportDivisionsCsv: (args: DivisionExportParams) => store.dispatch(exportDivisionsCsv(args)),
      clearStateExportDivisionsCsv: () => store.dispatch(clearStateExportDivisionsCsv())
    }, organization: {
      createOrganization: (args: CreateFormType<OrganizationFormData>) => store.dispatch(createOrganization(args)),
      clearStateCreateOrganization: () => store.dispatch(clearStateCreateOrganization()),
      updateOrganization: (args: UpdateFormType<OrganizationFormData>) => store.dispatch(updateOrganization(args)),
      clearStateUpdateOrganization: () => store.dispatch(clearStateUpdateOrganization()),
      deleteOrganization: (args: DeleteFormType) => store.dispatch(deleteOrganization(args)),
      clearStateDeleteOrganization: () => store.dispatch(clearStateDeleteOrganization()),
      getOrganizationDetail: (args: DetailFormType) => store.dispatch(getOrganizationDetail(args)),
      clearStateGetOrganizationDetail: () => store.dispatch(clearStateGetOrganizationDetail()),
      getOrganizationPaging: (args: OrganizationPagingParams) => store.dispatch(getOrganizationPaging(args)),
      getOrganizationList: (args: OrganizationListParams) => store.dispatch(getOrganizationList(args)),
      exportOrganizationsCsv: (args: OrganizationExportParams) => store.dispatch(exportOrganizationsCsv(args)),
      clearStateExportOrganizationsCsv: () => store.dispatch(clearStateExportOrganizationsCsv()),
      uploadLogoOrganization: (args: { id: string; file: File }) => store.dispatch(uploadLogoOrganization(args))
    }, tph: {
      createTPH: (args: CreateFormType<TPHFormData>) => store.dispatch(createTPH(args)),
      clearStateCreateTPH: () => store.dispatch(clearStateCreateTPH()),
      updateTPH: (args: UpdateFormType<TPHFormData>) => store.dispatch(updateTPH(args)),
      clearStateUpdateTPH: () => store.dispatch(clearStateUpdateTPH()),
      deleteTPH: (args: DeleteFormType) => store.dispatch(deleteTPH(args)),
      clearStateDeleteTPH: () => store.dispatch(clearStateDeleteTPH()),
      getTPHDetail: (args: DetailFormType) => store.dispatch(getTPHDetail(args)),
      getTPHPaging: (args: TPHPagingParams) => store.dispatch(getTPHPaging(args)),
      getTHPList: (args: TPHListParams) => store.dispatch(getTHPList(args)),
      downloadTemplateTPH: (args: ArgsOptions) => store.dispatch(downloadTemplateTPH(args)),
      clearStateDownloadTemplateTPH: () => store.dispatch(clearStateDownloadTemplateTPH()),
      importTPH: (args: { file: File } & ArgsOptions) => store.dispatch(importTPH(args)),
      clearStateImportTPH: () => store.dispatch(clearStateImportTPH())
    }, fertilization: {
      createFertilization: (args: CreateFormType<FertilizationFormData>) => store.dispatch(createFertilization(args)),
      clearStateCreateFertilization: () => store.dispatch(clearStateCreateFertilization()),
      updateFertilization: (args: UpdateFormType<FertilizationFormData>) => store.dispatch(updateFertilization(args)),
      clearStateUpdateFertilization: () => store.dispatch(clearStateUpdateFertilization()),
      deleteFertilization: (args: DeleteFormType) => store.dispatch(deleteFertilization(args)),
      clearStateDeleteFertilization: () => store.dispatch(clearStateDeleteFertilization()),
      getFertilizationDetail: (args: DetailFormType) => store.dispatch(getFertilizationDetail(args)),
      getFertilizationPaging: (args: FertilizationPagingParams) => store.dispatch(getFertilizationPaging(args)),
    }, myRequest: {
      createMyRequest: (args: CreateFormType<MyRequestFormData>) => store.dispatch(createMyRequest(args)),
      clearStateCreateMyRequest: () => store.dispatch(clearStateCreateMyRequest()),
      updateMyRequest: (args: UpdateFormType<MyRequestFormData>) => store.dispatch(updateMyRequest(args)),
      clearStateUpdateMyRequest: () => store.dispatch(clearStateUpdateMyRequest()),
      deleteMyRequest: (args: DeleteFormType) => store.dispatch(deleteMyRequest(args)),
      clearStateDeleteMyRequest: () => store.dispatch(clearStateDeleteMyRequest()),
      getMyRequestDetail: (args: DetailFormType) => store.dispatch(getMyRequestDetail(args)),
      clearStateGetMyRequestDetail: () => store.dispatch(clearStateGetMyRequestDetail()),
      getMyRequestPaging: (args: MyRequestPagingParams) => store.dispatch(getMyRequestPaging(args)),
      getMyRequestList: (args: MyRequestListParams) => store.dispatch(getMyRequestList(args)),
      updateProcessMyRequest: (args: UpdateFormType<RequestReasonFormData>) => store.dispatch(processMyRequest(args)),
      clearStateUpdateProcessMyRequest: () => store.dispatch(clearStateProcessMyRequest()),
    }, employee: {
      createEmployee: (args: CreateFormType<EmployeeFormData>) => store.dispatch(createEmployee(args)),
      clearStateCreateEmployee: () => store.dispatch(clearStateCreateRole()),
      updateEmployee: (args: UpdateFormType<EmployeeFormData>) => store.dispatch(updateEmployee(args)),
      clearStateUpdateEmployee: () => store.dispatch(clearStateUpdateRole()),
      deleteEmployee: (args: DeleteFormType) => store.dispatch(deleteEmployee(args)),
      clearStateDeleteEmployee: () => store.dispatch(clearStateDeleteRole()),
      getEmployeeDetail: (args: DetailUserFormType) => store.dispatch(getEmployeeDetail(args)),
      getEmployeeList: (args: EmployeeListParams) => store.dispatch(getEmployeeList(args)),
      getEmployeeListCost: (args: EmployeeListCostParams) => store.dispatch(getEmployeeListCost(args)),
      getEmployeePaging: (args: EmployeePagingParams) => store.dispatch(getEmployeePaging(args)),
      exportEmployeesCsv: (args: EmployeeExportParams) => store.dispatch(exportEmployeesCsv(args)),
      clearStateExportEmployeesCsv: () => store.dispatch(clearStateExportEmployeesCsv())
    }, subActivity: {
      createSubActivity: (args: CreateFormType<SubActivityFormData>) => store.dispatch(createSubActivity(args)),
      clearStateCreateSubActivity: () => store.dispatch(clearStateCreateSubActivity()),
      updateSubActivity: (args: UpdateFormType<SubActivityFormData>) => store.dispatch(updateSubActivity(args)),
      clearStateUpdateSubActivity: () => store.dispatch(clearStateUpdateSubActivity()),
      deleteSubActivity: (args: DeleteFormType) => store.dispatch(deleteSubActivity(args)),
      clearStateDeleteSubActivity: () => store.dispatch(clearStateDeleteRole()),
      // getSubActivityDetail: (args: DetailFormType) => store.dispatch(getSubActivityDetail(args)),
      getSubActivityPaging: (args: SubActivityPagingParams) => store.dispatch(getSubActivityPaging(args)),
      getSubActivityList: (args: SubActivityListParams) => store.dispatch(getSubActivityList(args)),
      clearStateGetCategoryItemList: () => store.dispatch(clearStateGetCategoryItemList()),
      exportSubActivitiesCsv: (args: OrganizationExportParams) => store.dispatch(exportSubActivitiesCsv(args)),
      clearStateExportSubActivitiesCsv: () => store.dispatch(clearStateExportSubActivitysCsv()),
      downloadTemplateSubActivity: (args: ArgsOptions) => store.dispatch(downloadTemplateSubActivity(args)),
      clearStateDownloadTemplateSubActivity: () => store.dispatch(clearStateDownloadTemplateSubActivity()),
      importSubActivity: (args: { file: File } & ArgsOptions) => store.dispatch(importSubActivity(args)),
      clearStateImportSubActivity: () => store.dispatch(clearStateImportSubActivity())
    }, cost: {
      createCost: (args: CreateFormType<CostFormData>) => store.dispatch(createCost(args)),
      clearStateCreateCost: () => store.dispatch(clearStateCreateRole()),
      updateCost: (args: UpdateFormType<CostFormData>) => store.dispatch(updateCost(args)),
      clearStateUpdateCost: () => store.dispatch(clearStateUpdateRole()),
      deleteCost: (args: DeleteFormType) => store.dispatch(deleteCost(args)),
      clearStateDeleteCost: () => store.dispatch(clearStateDeleteRole()),
      // getCostDetail: (args: DetailFormType) => store.dispatch(getCostDetail(args)),
      getCostPaging: (args: CostPagingParams) => store.dispatch(getCostPaging(args)),
      exportCostsCsv: (args: OrganizationExportParams) => store.dispatch(exportCostsCsv(args)),
      clearStateExportCostsCsv: () => store.dispatch(clearStateExportCostsCsv())
    }, census: {
      createCensus: (args: CreateFormType<CensusFormData>) => store.dispatch(createCensus(args)),
      clearStateCreateCensus: () => store.dispatch(clearStateCreateCensus()),
      updateCensus: (args: UpdateFormType<CensusFormData>) => store.dispatch(updateCensus(args)),
      clearStateUpdateCensus: () => store.dispatch(clearStateUpdateCensus()),
      deleteCensus: (args: DeleteFormType) => store.dispatch(deleteCensus(args)),
      clearStateDeleteCensus: () => store.dispatch(clearStateDeleteCensus()),
      getCensusDetail: (args: DetailFormType) => store.dispatch(getCensusDetail(args)),
      getCensusPaging: (args: CensusPagingParams) => store.dispatch(getCensusPaging(args)),
      exportCensussCsv: (args: CensusExportParams) => store.dispatch(exportCensussCsv(args)),
      clearStateExportCensussCsv: () => store.dispatch(clearStateExportCensussCsv())
    },
    rawMaterial: {
      createRawMaterial: (args: CreateFormType<RawMaterialFormData>) => store.dispatch(createRawMaterial(args)),
      clearStateCreateRawMaterial: () => store.dispatch(clearStateCreateRawMaterial()),
      updateRawMaterial: (args: UpdateFormType<RawMaterialFormData>) => store.dispatch(updateRawMaterial(args)),
      clearStateUpdateRawMaterial: () => store.dispatch(clearStateUpdateRawMaterial()),
      deleteRawMaterial: (args: DeleteFormType) => store.dispatch(deleteRawMaterial(args)),
      clearStateDeleteRawMaterial: () => store.dispatch(clearStateDeleteRawMaterial()),
      getRawMaterialDetail: (args: DetailFormType) => store.dispatch(getRawMaterialDetail(args)),
      getRawMaterialPaging: (args: RawMaterialPagingParams) => store.dispatch(getRawMaterialPaging(args)),
      getRawMaterialList: (args: RawMaterialListParams) => store.dispatch(getRawMaterialList(args)),
      exportRawMaterialCsv: (args: RawMaterialExportCsvParam) => store.dispatch(exportRawMaterialCsv(args)),
      clearStateExportRawMaterialCsv: () => store.dispatch(clearStateExportRawMaterialCsv()),
      usedStockRawMaterial: (args: RawMaterialUsedFormData) => store.dispatch(usedStockRawMaterial(args)),
      clearStateUsedStockRawMaterial: () => store.dispatch(clearStateUsedStockRawMaterial()),
      historyPurchase: {
        getRMHistoryPurchasePaging: (args: RMHistoryPurchasePagingParams) => store.dispatch(getRMHistoryPurchasePaging(args)),
        createRMHistoryPurchase: (args: CreateFormType<RMHistoryPurchaseFormData>) => store.dispatch(createRMHistoryPurchase(args)),
        clearStateCreateRMHistoryPurchase: () => store.dispatch(clearStateCreateRMHistoryPurchase()),
        updateRMHistoryPurchase: (args: UpdateFormType<RMHistoryPurchaseFormData>) => store.dispatch(updateRMHistoryPurchase(args)),
        clearStateUpdateRMHistoryPurchase: () => store.dispatch(clearStateUpdateRMHistoryPurchase()),
        deleteRMHistoryPurchase: (args: DeleteFormType) => store.dispatch(deleteRMHistoryPurchase(args)),
        clearStateDeleteRMHistoryPurchase: () => store.dispatch(clearStateDeleteRMHistoryPurchase()),
        getRMHistoryPurchaseDetail: (args: DetailFormType) => store.dispatch(getRMHistoryPurchaseDetail(args)),
      },
      historyAcceptance: {
        getRMHistoryAcceptancePaging: (args: RMHistoryAcceptancePagingParams) => store.dispatch(getRMHistoryAcceptancePaging(args)),
        createRMHistoryAcceptance: (args: RMHistoryAcceptanceFormData & { rawMaterialHistoryId: string }) => store.dispatch(createRMHistoryAcceptance(args)),
        clearStateCreateRMHistoryAcceptance: () => store.dispatch(clearStateCreateRMHistoryAcceptance()),
        updateRMHistoryAcceptance: (args: UpdateFormType<RMHistoryAcceptanceFormData>) => store.dispatch(updateRMHistoryAcceptance(args)),
        clearStateUpdateRMHistoryAcceptance: () => store.dispatch(clearStateUpdateRMHistoryAcceptance()),
        deleteRMHistoryAcceptance: (args: DeleteFormType) => store.dispatch(deleteRMHistoryAcceptance(args)),
        clearStateDeleteRMHistoryAcceptance: () => store.dispatch(clearStateDeleteRMHistoryAcceptance()),
        getRMHistoryAcceptanceDetail: (args: DetailFormType) => store.dispatch(getRMHistoryAcceptanceDetail(args)),
      },
    },
    categoryItem: {
      createCategoryItem: (args: CreateFormType<CategoryItemFormData>) => store.dispatch(createCategoryItem(args)),
      clearStateCreateCategoryItem: () => store.dispatch(clearStateCreateCategoryItem()),
      updateCategoryItem: (args: UpdateFormType<CategoryItemFormData>) => store.dispatch(updateCategoryItem(args)),
      clearStateUpdateCategoryItem: () => store.dispatch(clearStateUpdateCategoryItem()),
      deleteCategoryItem: (args: DeleteFormType) => store.dispatch(deleteCategoryItem(args)),
      clearStateDeleteCategoryItem: () => store.dispatch(clearStateDeleteCategoryItem()),
      getCategoryItemDetail: (args: DetailFormType) => store.dispatch(getCategoryItemDetail(args)),
      getCategoryItemPaging: (args: CategoryItemPagingParams) => store.dispatch(getCategoryItemPaging(args)),
      getCategoryItemList: (args: CategoryItemListParams) => store.dispatch(getCategoryItemList(args)),
      exportCategoriesItemCsv: (args: CategoryItemExportParams) => store.dispatch(exportCategoriesItemCsv(args)),
      clearStateExportCategoriesItemCsv: () => store.dispatch(clearStateExportCategoriesItemCsv()),
      downloadTemplateCategoryItem: () => store.dispatch(downloadTemplateCategoryItem({})),
      importCategoryItem: (args: { file: File } & ArgsOptions) => store.dispatch(importCategoryItem(args)),
      clearStateImportCategoryItem: () => store.dispatch(clearStateImportCategoryItem())
    },
    item: {
      createItem: (args: CreateFormType<ItemFormData>) => store.dispatch(createItem(args)),
      clearStateCreateItem: () => store.dispatch(clearStateCreateItem()),
      updateItem: (args: UpdateFormType<ItemFormData>) => store.dispatch(updateItem(args)),
      clearStateUpdateItem: () => store.dispatch(clearStateUpdateItem()),
      deleteItem: (args: DeleteFormType) => store.dispatch(deleteItem(args)),
      clearStateDeleteItem: () => store.dispatch(clearStateDeleteItem()),
      getItemDetail: (args: DetailFormType) => store.dispatch(getItemDetail(args)),
      getItemPaging: (args: ItemPagingParams) => store.dispatch(getItemPaging(args)),
      getItemList: (args: ItemListParams) => store.dispatch(getItemList(args)),
      exportItemCsv: (args: ItemExportParams) => store.dispatch(exportItemCsv(args)),
      clearStateExportItemCsv: () => store.dispatch(clearStateExportItemCsv()),
      downloadTemplateItem: () => store.dispatch(downloadTemplateItem()),
      clearStateDownloadTemplateItem: () => store.dispatch(clearStateDownloadTemplateItem()),
      importItem: (args: File) => store.dispatch(importItem(args)),
      clearStateImportItem: () => store.dispatch(clearStateImportItem()),
      checkUp: {
        createItemCheckup: (args: CreateFormType<ItemCheckupFormData>) => store.dispatch(createItemCheckup(args)),
        clearStateCreateItemCheckup: () => store.dispatch(clearStateCreateItemCheckup()),
        updateItemCheckup: (args: UpdateFormType<ItemCheckupFormData>) => store.dispatch(updateItemCheckup(args)),
        clearStateUpdateItemCheckup: () => store.dispatch(clearStateUpdateItemCheckup()),
        getItemCheckupPaging: (args: ItemCheckupPagingParams) => store.dispatch(getItemCheckupPaging(args)),
        deleteItemCheckup: (args: DeleteFormType) => store.dispatch(deleteItemCheckup(args)),
        clearStateDeleteItemCheckup: () => store.dispatch(clearStateDeleteItemCheckup()),
        getItemCheckupDetail: (args: DetailFormType) => store.dispatch(getItemCheckupDetail(args)),
        exportCheckupCsv: (args: ItemCheckupParams) => store.dispatch(exportCheckup(args)),
        clearStateExportCheckup: () => store.dispatch(clearStateExportCheckup)
      },
      maintenance: {
        createItemMaintenance: (args: CreateFormType<ItemMaintenanceFormData>) => store.dispatch(createItemMaintenance(args)),
        clearStateCreateItemMaintenance: () => store.dispatch(clearStateCreateItemMaintenance()),
        updateItemMaintenance: (args: UpdateFormType<ItemMaintenanceFormData>) => store.dispatch(updateItemMaintenance(args)),
        clearStateUpdateItemMaintenance: () => store.dispatch(clearStateUpdateItemMaintenance()),
        getItemMaintenancePaging: (args: ItemMaintenancePagingParams) => store.dispatch(getItemMaintenancePaging(args)),
        deleteItemMaintenance: (args: DeleteFormType) => store.dispatch(deleteItemMaintenance(args)),
        clearStateDeleteItemMaintenance: () => store.dispatch(clearStateDeleteItemMaintenance()),
        getItemMaintenanceDetail: (args: DetailFormType) => store.dispatch(getItemMaintenanceDetail(args)),
        exportMaintenanceCsv: (args: ItemMaintenanceParams) => store.dispatch(exportMaintenance(args)),
        clearStateExportMaintenance: () => store.dispatch(clearStateExportMaintenance())
      }
    },
    masterItem: {
      createMasterItem: (args: CreateFormType<MasterItemFormData>) => store.dispatch(createMasterItem(args)),
      clearStateCreateMasterItem: () => store.dispatch(clearStateCreateMasterItem()),
      updateMasterItem: (args: UpdateFormType<MasterItemFormData>) => store.dispatch(updateMasterItem(args)),
      clearStateUpdateMasterItem: () => store.dispatch(clearStateUpdateMasterItem()),
      deleteMasterItem: (args: DeleteFormType) => store.dispatch(deleteMasterItem(args)),
      clearStateDeleteMasterItem: () => store.dispatch(clearStateDeleteMasterItem()),
      getMasterItemDetail: (args: DetailFormType) => store.dispatch(getMasterItemDetail(args)),
      getMasterItemPaging: (args: MasterItemPagingParams) => store.dispatch(getMasterItemPaging(args)),
      getMasterItemList: (args: MasterItemListParams) => store.dispatch(getMasterItemList(args)),
      exportMasterItemCsv: (args: MasterItemExportParams) => store.dispatch(exportMasterItemCsv(args)),
      clearStateExportMasterItemCsv: () => store.dispatch(clearStateExportMasterItemCsv()),
      downloadTemplateMasterItem: () => store.dispatch(downloadTemplateMasterItem({})),
      clearStateDownloadTemplateMasterItem: () => store.dispatch(clearStateDownloadTemplateMasterItem()),
      importMasterItem: (args: { file: File } & ArgsOptions) => store.dispatch(importMasterItem(args)),
      clearStateImportMasterItem: () => store.dispatch(clearStateImportMasterItem())
    },
    akp: {
      createAkp: (args: CreateFormType<AkpFormData>) => store.dispatch(createAkp(args)),
      clearStateCreateAkp: () => store.dispatch(clearStateCreateAkp()),
      updateAkp: (args: UpdateFormType<AkpFormData>) => store.dispatch(updateAkp(args)),
      clearStateUpdateAkp: () => store.dispatch(clearStateUpdateAkp()),
      deleteAkp: (args: DeleteFormType) => store.dispatch(deleteAkp(args)),
      clearStateDeleteAkp: () => store.dispatch(clearStateDeleteAkp()),
      getAkponDetail: (args: DetailFormType) => store.dispatch(getAkponDetail(args)),
      getAkponPaging: (args: AkpPagingParams) => store.dispatch(getAkponPaging(args)),
      clearStateGetAKPPaging: () => store.dispatch(clearStateGetAKPPaging()),
      getAkponList: (args: AkpListParams) => store.dispatch(getAkponList(args)),
      exportAkponCsv: (args: AkpExportParams) => store.dispatch(exportAkponCsv(args)),
      clearStateExportAkpCsv: () => store.dispatch(clearStateExportAkpCsv())
    },
    taxation: {
      createTaxation: (args: CreateFormType<TaxationFormData>) => store.dispatch(createTaxation(args)),
      clearStateCreateTaxation: () => store.dispatch(clearStateCreateTaxation()),
      updateTaxation: (args: UpdateFormType<TaxationFormData>) => store.dispatch(updateTaxation(args)),
      clearStateUpdateTaxation: () => store.dispatch(clearStateUpdateTaxation()),
      deleteTaxation: (args: DeleteFormType) => store.dispatch(deleteTaxation(args)),
      clearStateDeleteTaxation: () => store.dispatch(clearStateDeleteTaxation()),
      getTaxationDetail: (args: DetailFormType) => store.dispatch(getTaxationDetail(args)),
      clearStateDeleteTaxationDetail: () => store.dispatch(clearStateDeleteTaxationDetail()),
      getTaxationPaging: (args: TaxationPagingParams) => store.dispatch(getTaxationPaging(args)),
      getTaxationList: (args: TaxationListParams) => store.dispatch(getTaxationList(args)),
      exportTaxationCsv: (args: TaxationExportParams) => store.dispatch(exportTaxationCsv(args)),
      clearStateExportTaxationCsv: () => store.dispatch(clearStateExportTaxationCsv()),
      getRealization: (args: TaxationRealizationThisDay) => store.dispatch(getRealization(args)),
      clearStateGetTaxationPaging: () => store.dispatch(clearStateGetTaxationPaging())
    },
    rkh: {
      createRKH: (args: CreateFormType<RkhFormData>) => store.dispatch(createRKH(args)),
      clearStateCreateRKH: () => store.dispatch(clearStateCreateRKH()),
      updateRKH: (args: UpdateFormType<RkhFormData>) => store.dispatch(updateRKH(args)),
      clearStateUpdateRKH: () => store.dispatch(clearStateUpdateRKH()),
      deleteRKH: (args: DeleteFormType) => store.dispatch(deleteRKH(args)),
      clearStateDeleteRKH: () => store.dispatch(clearStateDeleteRKH()),
      getRKHDetail: (args: DetailFormType) => store.dispatch(getRKHDetail(args)),
      getRKHPaging: (args: RkhPagingParams) => store.dispatch(getRKHPaging(args)),
      exportRKHCsv: (args: RkhExportParams) => store.dispatch(exportRKHCsv(args)),
      exportDetailRKHCsv: (args: RkhExportDetailParams) => store.dispatch(exportDetailRKHCsv(args)),
      clearStateExportRKHCsv: () => store.dispatch(clearStateExportRKHCsv()),
      clearStateExportDetailRKHCsv: () => store.dispatch(clearStateExportDetailRKHCsv()),
      getRkhBlockList: (args: RkhBlockListParams) => store.dispatch(getRkhBlockList(args)),
      getRkhListNormSubActivity: (args: RkhNormSubActivity) => store.dispatch(getRkhListNormSubActivity(args)),
    },
    rkhHarvest: {
      createRKHHarvest: (args: CreateFormType<RkhHarvestFormData>) => store.dispatch(createRKHHarvest(args)),
      clearStateCreateRKHHarvest: () => store.dispatch(clearStateCreateRKHHarvest()),
      updateRKHHarvest: (args: UpdateFormType<RkhHarvestFormData>) => store.dispatch(updateRKHHarvest(args)),
      clearStateUpdateRKHHarvest: () => store.dispatch(clearStateUpdateRKHHarvest()),
      // deleteRKHHarvest: (args: DeleteFormType) => store.dispatch(deleteRKHHarvest(args)),
      // clearStateDeleteRKHHarvest: () => store.dispatch(clearStateDeleteRKHHarvest()),
      getRKHHarvestDetail: (args: DetailFormType) => store.dispatch(getRKHHarvestDetail(args)),
      getRKHHarvestPaging: (args: RkhHarvestPagingParams) => store.dispatch(getRKHHarvestPaging(args)),
      exportRKHHarvestCsv: (args: RkhHarvestExportParams) => store.dispatch(exportRKHHarvestCsv(args)),
      clearStateExportRKHHarvestCsv: () => store.dispatch(clearStateExportRKHHarvestCsv())
    },
    rkhTakeCare: {
      createRKHTakeCare: (args: CreateFormType<RkhTakeCareFormData>) => store.dispatch(createRKHTakeCare(args)),
      clearStateCreateRKHTakeCare: () => store.dispatch(clearStateCreateRKHTakeCare()),
      updateRKHTakeCare: (args: UpdateFormType<RkhTakeCareFormData>) => store.dispatch(updateRKHTakeCare(args)),
      clearStateUpdateTakeCare: () => store.dispatch(clearStateUpdateRKHTakeCare()),
      deleteRKHTakeCare: (args: DeleteFormType) => store.dispatch(deleteRKHTakeCare(args)),
      clearStateDeleteRKHTakeCare: () => store.dispatch(clearStateDeleteRKHTakeCare()),
      getRKHTakeCareDetail: (args: DetailFormType) => store.dispatch(getRKHTakeCareDetail(args)),
      clearStateGetRKHTakeCareDetail: () => store.dispatch(clearStateGetRKHTakeCareDetail()),
      getRKHTakeCarePaging: (args: RkhTakeCarePagingParams) => store.dispatch(getRKHTakeCarePaging(args)),
      getRkhTakeCareList: (args: RkhTakeCareListParams) => store.dispatch(getRKHTakeCareList(args)),
      exportRKHTakeCareCsv: (args: RkhTakeCareExportParams) => store.dispatch(exportRKHTakeCareCsv(args)),
      clearStateExportRKHTakeCareCsv: () => store.dispatch(clearStateExportRKHTakeCareCsv()),
    },
    rkt: {
      createNorma: (args: CreateFormType<RktFormNormaType>) => store.dispatch(createNorma(args)),
      clearStateCreateNorma: () => store.dispatch(clearStateCreateNorma()),
      createRkt: (args: CreateFormType<RktFormType>) => store.dispatch(createRkt(args)),
      clearStateCreateRkt: () => store.dispatch(clearStateCreateRkt()),
      detailNorma: (args: NormDetailParams) => store.dispatch(detailNorma(args)),
      itemDetailNorma: (args: RktPublishLockType) => store.dispatch(itemDetailNorma(args)),
      updateItemNorma: (args: RktPublishLockType) => store.dispatch(updateItemNorma(args)),
      clearStateUpdateItemNorma: () => store.dispatch(clearStateUpdateItemNorma()),
      publish: (args: RktPublishLockType) => store.dispatch(publish(args)),
      clearStatePublish: () => store.dispatch(clearStatePublish()),
      lock: (args: RktPublishLockType) => store.dispatch(lock(args)),
      updateRkt: (args: UpdateFormType<RktFormType>) => store.dispatch(updateRkt(args)),
      clearStateUpdateRkt: () => store.dispatch(clearStateUpdateRkt()),
      deleteRkt: (args: DeleteFormType) => store.dispatch(deleteRkt(args)),
      clearStateDeleteRkt: () => store.dispatch(clearStateDeleteRkt()),
      getdetailRkt: (args: DetailFormType) => store.dispatch(getdetailRkt(args)),
      getSummaryRkt: (args: SummaryParams) => store.dispatch(getSummaryRkt(args)),
      getRktPaging: (args: RktPagingParams) => store.dispatch(getRktPaging(args)),
      exportRktCsv: (args: RktExportParams) => store.dispatch(exportRktCsv(args)),
      clearStateExportRktCsv: () => store.dispatch(clearStateExportRktCsv()),
      approveRkt: (args: RktApproveForm) => store.dispatch(approveRkt(args)),
      clearStateApproveRkt: () => store.dispatch(clearStateApproveRkt()),
      rejectRkt: (args: { id: string; notes: string }) => store.dispatch(rejectRkt(args)),
      clearStateRejectRkt: () => store.dispatch(clearStateRejectRkt()),
      clearStateNormDetail: () => store.dispatch(clearStateNormDetail()),
      clearStateRktDetail: () => store.dispatch(clearStateRktDetail()),
    },
    attendance: {
      createAttendance: (args: CreateFormType<AttendanceFormData>) => store.dispatch(createAttendance(args)),
      clearStateCreateAttendance: () => store.dispatch(clearStateCreateAttendance()),
      updateAttendance: (args: UpdateFormType<AttendanceFormData>) => store.dispatch(updateAttendance(args)),
      uploadAttendance: (args: AttendanceFormDataUpload) => store.dispatch(uploadAttendance(args)),
      clearStateUpdateAttendance: () => store.dispatch(clearStateUpdateAttendance()),
      deleteAttendance: (args: DeleteFormType) => store.dispatch(deleteAttendance(args)),
      clearStateDeleteAttendance: () => store.dispatch(clearStateDeleteAttendance()),
      clearStateListAttandance: () => store.dispatch(clearStateListAttandance()),
      // getAttendanceDetail: (args: DetailFormType) => store.dispatch(getAttendanceDetail(args)),
      // getAttendancePaging: (args: AttendancePagingParams) => store.dispatch(getAttendancePaging(args)),
      getAttendanceList: (args: AttendanceListParams) => store.dispatch(getAttendanceList(args)),
      // downloadAttandanceXls: () => store.dispatch(downloadAttandanceXls()),
      downloadAttandanceXls: (args: any) => store.dispatch(downloadAttandanceXls(args)),
      clearDownloadAttandanceXls: () => store.dispatch(clearDownloadAttandanceXls()),

    },
    gardenTonnage: {
      createGardenTonnage: (args: CreateFormType<GardenTonnageFormData>) => store.dispatch(createGardentonnage(args)),
      clearStateCreateGardenTonnage: () => store.dispatch(clearStateCreateGardentonnage()),
      updateGardenTonnage: (args: UpdateFormType<GardenTonnageFormData>) => store.dispatch(updateGardentonnage(args)),
      uploadGardenTonnage: (args: GardenTonnageFormDataUpload) => store.dispatch(uploadGardentonnage(args)),
      clearStateUpdateGardenTonnage: () => store.dispatch(clearStateUpdateGardentonnage()),
      deleteGardenTonnage: (args: DeleteFormType) => store.dispatch(deleteGardentonnage(args)),
      clearStateDeleteGardenTonnage: () => store.dispatch(clearStateDeleteGardentonnage()),
      getGardenTonnageDetail: (args: DetailFormType) => store.dispatch(getGardentonnageDetail(args)),
      getGardenTonnagePaging: (args: GardenTonnagePagingParams) => store.dispatch(getGardentonnagePaging(args)),
      clearStateGetGardentonnagePaging: () => store.dispatch(clearStateGetGardentonnagePaging()),
      getGardenTonnageList: (args: GardenTonnageListParams) => store.dispatch(getGardentonnageList(args)),
      exportGardenTonnageXls: (args: GardenTonnageExportParams) => store.dispatch(exportGardenTonnagesXls(args)),
      clearStateExportGardenTonnageXls: () => store.dispatch(clearStateExportGardenTonnagesXls()),
      downloadGardenTonnageXls: (args: any) => store.dispatch(downloadGardenTonnageXls(args)),
      clearDownloadGardenTonnageXls: () => store.dispatch(clearDownloadGardenTonnageXls()),
    },
    gardenPKS: {
      createGardenPKS: (args: CreateFormType<GardenPKSFormData>) => store.dispatch(createGardenpks(args)),
      clearStateCreateGardenPKS: () => store.dispatch(clearStateCreateGardenpks()),
      updateGardenPKS: (args: UpdateFormType<GardenPKSFormData>) => store.dispatch(updateGardenpks(args)),
      uploadGardenPKS: (args: GardenPKSFormDataUpload) => store.dispatch(uploadGardenpks(args)),
      clearStateUpdateGardenPKS: () => store.dispatch(clearStateUpdateGardenpks()),
      deleteGardenPKS: (args: DeleteFormType) => store.dispatch(deleteGardenpks(args)),
      clearStateDeleteGardenPKS: () => store.dispatch(clearStateDeleteGardenpks()),
      getGardenPKSDetail: (args: DetailFormType) => store.dispatch(getGardenpksDetail(args)),
      getGardenPKSPaging: (args: GardenPKSPagingParams) => store.dispatch(getGardenpksPaging(args)),
      getGardenPKSList: (args: GardenPKSListParams) => store.dispatch(getGardenpksList(args)),
      exportGardenPKSXls: (args: GardenPKSExportParams) => store.dispatch(exportGardenPKSsXls(args)),
      clearStateExportGardenPKSXls: () => store.dispatch(clearStateExportGardenPKSsXls()),
    }, bkm: {
      createBkm: (args: CreateFormType<BkmFormData>) => store.dispatch(createBkm(args)),
      clearStateCreateBkm: () => store.dispatch(clearStateCreateBkm()),
      updateBkm: (args: UpdateFormType<BkmFormData>) => store.dispatch(updateBkm(args)),
      clearStateUpdateBkm: () => store.dispatch(clearStateUpdateBkm()),
      deleteBkm: (args: DeleteFormType) => store.dispatch(deleteBkm(args)),
      deleteEmployeeBkm: (args: DeleteFormType) => store.dispatch(deleteEmployeeBkm(args)),
      clearStateDeleteBkm: () => store.dispatch(clearStateDeleteBkm()),
      clearStateDeleteEmployeeBkm: () => store.dispatch(clearStateDeleteEmployeeBkm()),
      getBkmDetail: (args: DetailFormType) => store.dispatch(getBkmDetail(args)),
      getBkmPaging: (args: BkmPagingParams) => store.dispatch(getBkmPaging(args)),
      clearStateGetBkmPaging: () => store.dispatch(clearStateGetBkmPaging()),
      getBkmList: (args: BkmListParams) => store.dispatch(getBkmList(args)),
      exportBkmCsv: (args: BkmExportParams) => store.dispatch(exportBkmCsv(args)),
      clearStateExportBkmCsv: () => store.dispatch(clearStateExportBkmCsv()),
    },
    pma: {
      createPma: (args: CreateFormType<PmaFormData>) => store.dispatch(createPma(args)),
      clearStateCreatePma: () => store.dispatch(clearStateCreatePma()),
      updatePma: (args: UpdateFormType<PmaFormData>) => store.dispatch(updatePma(args)),
      clearStateUpdatePma: () => store.dispatch(clearStateUpdatePma()),
      deletePma: (args: DeleteFormType) => store.dispatch(deletePma(args)),
      deletePmaEmployee: (args: DeleteFormType) => store.dispatch(deletePmaEmployee(args)),
      clearStateDeletePma: () => store.dispatch(clearStateDeletePma()),
      clearStateDeletePmaEmployee: () => store.dispatch(clearStateDeletePmaEmployee()),
      getPmaDetail: (args: DetailFormType) => store.dispatch(getPmaDetail(args)),
      clearStatePmaPaging: () => store.dispatch(clearStatePmaPaging()),
      getPmaPaging: (args: PmaPagingParams) => store.dispatch(getPmaPaging(args)),
      getPmaList: (args: PmaListParams) => store.dispatch(getPmaList(args)),
      exportPmaCsv: (args: PmaExportParams) => store.dispatch(exportPmaCsv(args)),
      clearStateExportPmaCsv: () => store.dispatch(clearStateExportPmaCsv()),
    },
    bpbks: {
      createBPBKS: (args: CreateFormType<BPBKSFormData>) => store.dispatch(createBPBKS(args)),
      clearStateCreateBPKS: () => store.dispatch(clearStateCreateBPBKS()),
      updateBPBKS: (args: UpdateFormType<BPBPKSFormDataUpdate>) => store.dispatch(updateBPBKS(args)),
      clearStateUpdateBPBKS: () => store.dispatch(clearStateUpdateBPBKS()),
      deleteBPBKS: (args: DeleteFormType) => store.dispatch(deleteBPBKS(args)),
      clearStateDeleteBPBKS: () => store.dispatch(clearStateDeleteBPBKS()),
      getBPBKSPaging: (args: BPBKSPagingParams) => store.dispatch(getBPBKSPaging(args)),
      clearStatePagingBPBKS: () => store.dispatch(clearStatePagingBPBKS()),
      getBPBKSList: (args: BPBKSListParams) => store.dispatch(getBPBKSList(args)),
      exportBPBKSXls: (args: BPBKSEXportParams) => store.dispatch(exportBPBKSXls(args)),
      clearStateExportBPBKSXls: () => store.dispatch(clearStateExportBPBKSXls()),
      scanQRBPBKS: (qrCode: string) => store.dispatch(scanQRBPBKS(qrCode)),
      clearStateScanQRBPBKS: () => store.dispatch(clearStateScanQRBPBKS()),
    },
    bkmTakeCare: {
      createBkmTakeCare: (args: CreateFormType<BkmTakeCareFormData>) => store.dispatch(createBkmTakeCare(args)),
      clearStateCreateBkmTakeCare: () => store.dispatch(clearStateCreateBkmTakeCare()),
      updateBkmTakeCare: (args: UpdateFormType<BkmTakeCareFormEditData>) => store.dispatch(updateBkmTakeCare(args)),
      clearStateUpdateBkmTakeCare: () => store.dispatch(clearStateUpdateBkmTakeCare()),
      deleteBkmTakeCare: (args: DeleteFormType) => store.dispatch(deleteBkmTakeCare(args)),
      clearStateDeleteBkmTakeCare: () => store.dispatch(clearStateDeleteBkmTakeCare()),
      getBkmTakeCareDetail: (args: DetailFormType) => store.dispatch(getBkmTakeCareDetail(args)),
      getBkmTakeCarePaging: (args: BkmTakeCarePagingParams) => store.dispatch(getBkmTakeCarePaging(args)),
      clearStateGetBKMTakeCarePaging: () => store.dispatch(clearStateGetBKMTakeCarePaging()),
      exportBkmTakeCaresCsv: (args: BkmTakeCareExportParams) => store.dispatch(exportBkmTakeCaresCsv(args)),
      clearStateExportBkmTakeCaresCsv: () => store.dispatch(clearStateExportBkmTakeCaresCsv())
    },
    dashboard: {
      getDasboardRefresh: (args: DashboardParams) => store.dispatch(getDasboardRefresh(args)),
      getDasboardAKPTableReport: (args: DashboardParams) => store.dispatch(getDasboardAKPTableReport(args)),
      getDasboardAKPTablePlanning: (args: DashboardParams) => store.dispatch(getDasboardAKPTablePlanning(args)),
      getDasboardAKPTableRealization: (args: DashboardParams) => store.dispatch(getDasboardAKPTableRealization(args)),
      getDasboardRKBTableTakecare: (args: DashboardParams) => store.dispatch(getDasboardRKBTableTakecare(args)),
      getDasboardRKBTableHarvest: (args: DashboardParams) => store.dispatch(getDasboardRKBTableHarvest(args)),
      getDasboardRKBMaterial: (args: DashboardParams) => store.dispatch(getDasboardRKBMaterial(args)),
      getDasboardBPBKSTable: (args: DashboardParams) => store.dispatch(getDasboardBPBKSTable(args)),
      getDasboardYieldTable: (args: DashboardParams) => store.dispatch(getDasboardYieldTable(args)),
      getDasboardCostHarvestTable: (args: DashboardParams) => store.dispatch(getDashboardCostHarvestperKgTable(args)),
      getDasboardCostRawatTable: (args: DashboardParams) => store.dispatch(getDashboardCostrRawatTable(args)),
      getDasboardTotalProduction: (args: DashboardParams) => store.dispatch(getDashboardTotalProductionTable(args)),
      getDasboardAKPChart: (args: DashboardParams) => store.dispatch(getDasboardAKPChart(args)),
      getDasboardAllChart: (args: DashboardParams) => store.dispatch(getDasboardAllChart(args)),
      getDashboardProduksiOrganisasi: (args: DashboardProduksiOrganisasiParams) => store.dispatch(getDashboardProduksiOrganisasi(args)),
      getDashboardProduksiCharts: (args: DashboardProduksiChartsParams) => store.dispatch(getDashboardProduksiCharts(args)),
      getDasboardBjrBlockTable: (args: DashboardParams) => store.dispatch(getDasboardBjrBlockTable(args)),
      getBjrDashboard: (args: DashboardParams) => store.dispatch(getBjrDashboard(args)),
      getAkpDashboard: (args: DashboardParams) => store.dispatch(getAkpDashboard(args)),
      getYieldDashboard: (args: DashboardParams) => store.dispatch(getYieldDashboard(args)),
      getProduksiDashboard: (args: DashboardParams) => store.dispatch(getProduksiDashboard(args)),
      getDasboardEmployeeWagesTable: (args: DashboardParams) => store.dispatch(getDasboardEmployeeWagesTable(args)),
      getDasboardEmployeeWageDeductionTable: (args: DashboardParams) => store.dispatch(getDasboardEmployeeWageDeductionTable(args)),
      getGardenTonnageReport: (args: DashboardParams) => store.dispatch(getGardenTonnageReport(args)),
      getTonnagePKS: (args: DashboardParams) => store.dispatch(getTonnagePKS(args)),
      getPMA: (args: DashboardParams) => store.dispatch(getPMA(args)),
      getDasboardRrp: (args: DashboardParams) => store.dispatch(getDasboardRrp(args)),
      getDasboardBpk: (args: DashboardParams) => store.dispatch(getDasboardBpk(args)),
      getDasboardBmp: (args: DashboardParams) => store.dispatch(getDasboardBmp(args)),
      getDasboardBpkDetail: (args: DashboardParams) => store.dispatch(getDasboardBpkDetail(args)),
      getDasboardCropbook: (args: DashboardParams) => store.dispatch(getDasboardCropbook(args)),
      getDasboardRpma: (args: DashboardParams) => store.dispatch(getDasboardRpma(args)),
      getTableChapel: (args: DashboardParams) => store.dispatch(getTableChapel(args)),
      getBudgetingPlan: (args: BudgetingParams) => store.dispatch(getBudgetingPlan(args)),
      getBudgetingRealization: (args: BudgetingParams) => store.dispatch(getBudgetingRealization(args)),
      getBudgetingVsRealization: (args: BudgetingParams) => store.dispatch(getBudgetingVsRealization(args)),
      exportBudgetingPlan: (args: DashboardParams) => store.dispatch(exportBudgetingPlan(args)),
      clearStateExportBudgetingPlan: () => store.dispatch(clearStateExportBudgetingPlan()),
      exportBudgetingRealization: (args: DashboardParams) => store.dispatch(exportBudgetingRealization(args)),
      clearStateExportBudgetingRealization: () => store.dispatch(clearStateExportBudgetingRealization()),
      exportChapel: (args: DashboardParams) => store.dispatch(exportChapel(args)),
      exportEmployeeWages: (args: DashboardParams  & {type?: 0 | 1 }) => store.dispatch(exportEmployeeWages(args)),
      clearStateExportChapel: () => store.dispatch(clearStateExportChapel()),
    },
    rkb: {
      createRKB: (args: CreateFormType<RKBFormData>) => store.dispatch(createRKB(args)),
      clearStateCreateRKB: () => store.dispatch(clearStateCreateRKB()),
      updateRKB: (args: UpdateFormType<RKBFormData>) => store.dispatch(updateRKB(args)),
      clearStateUpdateRKB: () => store.dispatch(clearStateUpdateRKB()),
      deleteRKB: (args: RKBDetailParam) => store.dispatch(deleteRKB(args)),
      clearStateDeleteRKB: () => store.dispatch(clearStateDeleteRKB()),
      getRKBDetail: (args: RKBDetailParam) => store.dispatch(getRKBDetail(args)),
      getRKBSummary: (args: RKBSummaryParams) => store.dispatch(getRKBSummary(args)),
      getRKBPaging: (args: RKBPagingParams) => store.dispatch(getRKBPaging(args)),
      clearStateGetRKBPaging: () => store.dispatch(clearStateGetRKBPaging()),
      exportRKBXls: (args: RKBExportParams) => store.dispatch(exportRKBXls(args)),
      clearStateExportRKBXls: () => store.dispatch(clearStateExportRKBsXls()),
      clearStateCreateRKBSummary: () => store.dispatch(clearStateCreateRKBSummary()),
    },
    baseAndNorm: {
      createNorm: (args: CreateFormType<NormFormData>) => store.dispatch(createNorm(args)),
      clearStateCreateNorm: () => store.dispatch(clearStateCreateNorm()),
      getNormDetail: (args: BaseAndNormParams) => store.dispatch(getNormDetail(args)),
      createNormSubActivity: (args: CreateFormType<NormSubActivityFormData>) => store.dispatch(createNormSubActivity(args)),
      clearStateCreateNormSubActivity: () => store.dispatch(clearStateCreateNormSubActivity()),
      updateNormSubActivity: (args: UpdateFormType<NormSubActivityFormData>) => store.dispatch(updateNormSubActivity(args)),
      clearStateUpdateNormSubActivity: () => store.dispatch(clearStateUpdateNormSubActivity()),
      getNormSubActivityList: (args: BaseAndNormParams) => store.dispatch(getNormSubActivityList(args)),
      deleteNormSubActivity: (args: DeleteFormType) => store.dispatch(deleteNormSubActivity(args)),
      clearStateDeleteNormSubActivity: () => store.dispatch(clearStateDeleteNormSubActivity()),
      createNormMaterial: (args: CreateFormType<NormMaterialFormData>) => store.dispatch(createNormMaterial(args)),
      clearStateCreateNormMaterial: () => store.dispatch(clearStateCreateNormMaterial()),
      updateNormMaterial: (args: UpdateFormType<NormMaterialFormData>) => store.dispatch(updateNormMaterial(args)),
      clearStateUpdateNormMaterial: () => store.dispatch(clearStateUpdateNormMaterial()),
      getNormMaterialList: (args: BaseAndNormParams) => store.dispatch(getNormMaterialList(args)),
      deleteNormMaterial: (args: DeleteFormType) => store.dispatch(deleteNormMaterial(args)),
      clearStateDeleteNormMaterial: () => store.dispatch(clearStateDeleteNormMaterial()),
      createNormItem: (args: CreateFormType<NormItemFormData>) => store.dispatch(createNormItem(args)),
      clearStateCreateNormItem: () => store.dispatch(clearStateCreateNormItem()),
      updateNormItem: (args: UpdateFormType<NormItemFormData>) => store.dispatch(updateNormItem(args)),
      clearStateUpdateNormItem: () => store.dispatch(clearStateUpdateNormItem()),
      getNormItemList: (args: BaseAndNormParams) => store.dispatch(getNormItemList(args)),
      deleteNormItem: (args: DeleteFormType) => store.dispatch(deleteNormItem(args)),
      clearStateDeleteNormItem: () => store.dispatch(clearStateDeleteNormItem()),
      createBaseEmployeeWages: (args: CreateFormType<BaseEmployeeWagesFormCreateThirdVersionType>) => store.dispatch(createBaseEmployeeWages(args)),
      clearStateCreateBaseEmployeeWages: () => store.dispatch(clearStateCreateBaseEmployeeWages()),
      getBaseEmployeeWagesDetail: (args: BaseAndNormParams) => store.dispatch(getBaseEmployeeWagesDetail(args)),
      createBaseEmployeeWageDeduction: (args: CreateFormType<NormFormData>) => store.dispatch(createBaseEmployeeWageDeduction(args)),
      clearStateCreateBaseEmployeeWageDeduction: () => store.dispatch(clearStateCreateBaseEmployeeWageDeduction()),
      getBaseEmployeeWageDeductionDetail: (args: BaseAndNormParams) => store.dispatch(getBaseEmployeeWageDeductionDetail(args)),
      createBaseTransportationEmployee: (args: CreateFormType<BaseTransportaionFormData>) => store.dispatch(createBaseTransportationEmployee(args)),
      clearStateCreateBaseTransportationEmployee: () => store.dispatch(clearStateCreateBaseTransportationEmployee()),
      getBaseTransportationEmployeeDetail: (args: BaseAndNormParams) => store.dispatch(getBaseTransportationEmployeeDetail(args)),
      getBseTransportationEmployeeList: (args: BaseAndNormParams) => store.dispatch(getBaseTransportationEmployeeList(args)),
      updateTransportation: (args: UpdateFormType<BaseTransportaionFormData>) => store.dispatch(updateTransportation(args)),
      clearUpdateTransportation: () => store.dispatch(clearStateUpdateTransportation()),
      deleteTransportation: (args: DeleteFormType) => store.dispatch(deleteTransportation(args)),
      clearDeleteTransportation: () => store.dispatch(clearDeleteTransportation()),
    },
    officialReport: {
      createOfficialReport: (args: CreateFormType<OfficialReportFormData>) => store.dispatch(createOfficialReport(args)),
      clearStateCreateOfficialReport: () => store.dispatch(clearStateCreateOfficialReport()),
      updateOfficialReport: (args: UpdateFormType<OfficialReportFormData>) => store.dispatch(updateOfficialReport(args)),
      clearStateUpdateOfficialReport: () => store.dispatch(clearStateUpdateOfficialReport()),
      deleteOfficialReport: (args: DeleteFormType) => store.dispatch(deleteOfficialReport(args)),
      clearStateDeleteOfficialReport: () => store.dispatch(clearStateDeleteOfficialReport()),
      deleteFile: (args: DeleteFormType) => store.dispatch(deleteFile(args)),
      clearStateDeleteFile: () => store.dispatch(clearStateDeleteFile()),
      getOfficialReportPaging: (args: OfficialReportPagingParams) => store.dispatch(getOfficialReportPaging(args)),
      getOfficialReportDetail: (args: DetailFormType) => store.dispatch(getOfficialReportDetail(args)),
      clearStateDetailOfficialReport: () => store.dispatch(clearStateDetailOfficialReport()),
      exportOfficialReportFile: (args: OfficialReportExportParam) => store.dispatch(exportOfficialReportFile(args)),
      clearStateExportReportFile: () => store.dispatch(clearStateExportReportFile())
    },
    warehouseManagement: {
      createApproval: (args: CreateFormType<WarehouseApproveFormData>) => store.dispatch(createWarehouseManagementAppoval(args)),
      clearStateCreateApproval: () => store.dispatch(clearStateCreateWarehouseApprovalManagement()),
      createBPU: (args: CreateFormType<WarehouseBPUFormData>) => store.dispatch(createWarehouseManagementBPU(args)),
      clearStateCreateBPU: () => store.dispatch(clearStateCreateBPUWarehouseManagent()),
      getWarehouseManagementDetail: (args: DetailFormType) => store.dispatch(getWarehouseManagementDetail(args)),
      getWarehouseManagementPaging: (args: WarehousePagingParams) => store.dispatch(getWarehouseManagementPaging(args)),
    },
    spb: {
      createSPB: (args: CreateFormType<SPBFormData>) => store.dispatch(createSPB(args)),
      clearStateCreateSPB: () => store.dispatch(clearStateCreateSPB()),
      updateSPB: (args: UpdateFormType<SPBFormData>) => store.dispatch(updateSPB(args)),
      clearStateUpdateSPB: () => store.dispatch(clearStateUpdateSPB()),
      deleteSPB: (args: DeleteFormType) => store.dispatch(deleteSPB(args)),
      clearStateDeleteSPB: () => store.dispatch(clearStateDeleteSPB()),
      getSPBDetail: (args: DetailFormType) => store.dispatch(getSPBDetail(args)),
      clearStateGetSPBDetail: () => store.dispatch(clearStateGetSPBDetail()),
      getSPBPaging: (args: SPBPagingParams) => store.dispatch(getSPBPaging(args)),
      getSPBList: (args: SPBListParams) => store.dispatch(getSPBList(args)),
      exportSPBCsv: (args: SPBExportParams) => store.dispatch(exportSPBCsv(args)),
      clearStateExportCsv: () => store.dispatch(clearStateExportSPBCsv())
    }

  }
}


export default events

