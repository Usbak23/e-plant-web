import { RESTAPIResponse } from '@app/model/ResponseType'
import { AuthResponse } from '@app/model/User'
import { Block } from '@domain/services/e-plantation/Block'
import { Division } from '@domain/services/e-plantation/Division'
import { Employee } from '@domain/services/e-plantation/Employee'
import { Master } from '@domain/services/e-plantation/Master'
import { Organization } from '@domain/services/e-plantation/Organization'
import { TPH } from '@domain/services/e-plantation/TPH'
import { RawMaterial } from '@domain/services/e-plantation/raw-material/RawMaterial'
import { Role } from '@domain/services/e-plantation/Role'
import { Auth } from '@domain/services/user/Auth'
import { Profile } from '@domain/services/user/Profile'
import { Manager } from '@domain/services/e-plantation/Manager'
import { Assistant } from '@domain/services/e-plantation/Assistant'
import { Role as Role2 } from '@domain/services/user/Role'
import { SubActivity } from '@domain/services/e-plantation/SubActivity'
import { Cost } from '@domain/services/e-plantation/Cost'
import { Census } from './e-plantation/Census'
import { CategoryItem } from '@domain/services/e-plantation/CategoryItem'
import { MasterItem } from '@domain/services/e-plantation/MasterItem'
import { Item } from '@domain/services/e-plantation/Item'
import { Akp } from '@domain/services/e-plantation/Akp'
import { Taxation } from '@domain/services/e-plantation/Taxation'
import { Rkh } from '@domain/services/e-plantation/Rkh'
import { RKHHarvest } from '@domain/services/e-plantation/RkhHarvest'
import { RkhTakeCare } from '@domain/services/e-plantation/RkhTakeCare'
import { Rkt } from '@domain/services/e-plantation/Rkt'
import { Attendance } from '@domain/services/e-plantation/Attendance'
import { BKM } from '@domain/services/e-plantation/Bkm'
import { Pma } from '@domain/services/e-plantation/Pma'
import { BPBKS } from '@domain/services/e-plantation/Bpbks'
import { GardenTonnage } from '@domain/services/e-plantation/GardenTonnage'
import { GardenPKS } from '@domain/services/e-plantation/GardenPKS'
import { BKMTakeCare } from '@domain/services/e-plantation/BkmTakeCare'
import { Dashboard } from '@domain/services/e-plantation/Dashboard'
import { RKB } from '@domain/services/e-plantation/Rkb'
import { MyRequest } from '@domain/services/e-plantation/MyRequest'
import { Fertilization } from '@domain/services/e-plantation/Fertilization'
import axios from 'axios'
import Cookies from 'js-cookie'
import routes from '@presentation/Routes'
import { BaseAndNorm } from './e-plantation/BaseAndNorm'
import { ItemCheckup } from './e-plantation/item-vehicle/checkup'
import { ItemMaintainance } from './e-plantation/item-vehicle/maintenance'
import { OfficalReport } from './e-plantation/OfficialReport'
import { WarehouseManagement } from './e-plantation/Warehouse-management'
import { SPB } from '@domain/services/e-plantation/Spb'
import { MonitoringTph } from '@domain/services/e-plantation/MonitoringTph'
import { SpbLocal } from './e-plantation/SpbLocal'

export class System {
  private static _instance: System | null = null
  user = {
    auth: new Auth(),
    profile: new Profile(),
    role: new Role2(),
  }
  ePlantation = {
    block: new Block(),
    division: new Division(),
    master: new Master(),
    organization: new Organization(),
    tph: new TPH(),
    role: new Role(),
    employee: new Employee(),
    rawMaterial: new RawMaterial(),
    manager: new Manager(),
    assistant: new Assistant(),
    subActivity: new SubActivity(),
    cost: new Cost(),
    census: new Census(),
    categoryItem: new CategoryItem(),
    masterItem: new MasterItem(),
    item: new Item(),
    akp: new Akp(),
    taxation: new Taxation(),
    rkh: new Rkh(),
    rkhHarvest: new RKHHarvest(),
    rkhTakeCare: new RkhTakeCare(),
    rkt: new Rkt(),
    attendance: new Attendance(),
    bkm: new BKM(),
    pma: new Pma(),
    bpbks: new BPBKS(),
    gardenTonnage: new GardenTonnage(),
    gardenPKS: new GardenPKS(),
    bkmTakeCare: new BKMTakeCare(),
    dashboard: new Dashboard(),
    rkb: new RKB(),
    baseAndNorm: new BaseAndNorm(),
    myRequest: new MyRequest(),
    ItemCheckup: new ItemCheckup(),
    ItemMaintenance: new ItemMaintainance(),
    OfficalReport: new OfficalReport(),
    WarehouseManagement: new WarehouseManagement(),
    fertilization: new Fertilization(),
    SPB: new SPB(),
    monitoringTph: new MonitoringTph(),
    spbLocal: new SpbLocal(),
  }

  /**
   * Singleton pattern, instantiate only once
   * https://en.wikipedia.org/wiki/Singleton_pattern
   */
  static get instance(): System {
    if (System._instance === null) {
      System._instance = new System()
      axios.interceptors.request.use((config: any) => {
        const idToken = Cookies.get('idToken')
        // @ts-ignore
        if (idToken) {
          // @ts-ignore
          config.headers['Authorization'] = `${idToken}`
        }
        return config
      }, (error) => {
        Promise.reject(error)
      })
      const _retry = false
      axios.interceptors.response.use((response) => response, (error) => {
        const originalRequest = error.config
        const refreshToken = Cookies.get('refreshToken')
        if (refreshToken && error.response.status === "401" && !originalRequest._retry) {
          originalRequest._retry = true
          const refreshToken = Cookies.get('refreshToken')
          return axios.post<RESTAPIResponse<AuthResponse>>(System._instance!.user.auth.refreshToken, { "refreshToken": refreshToken })
            .then((res) => {
              if (res.status >= 200 && res.status < 300) {
                Cookies.set("idToken", res.data?.response?.idToken || '')
                Cookies.set("refreshToken", res.data?.response?.refreshToken || '')
                return axios(originalRequest)
              }
            })
            .catch((err) => {
              if (window) {
                window.location.replace(routes.signIn)
              }
            })
        }
        return Promise.reject(error)
      })
      return System._instance
    }
    return System._instance
  }
}