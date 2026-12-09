import { Paging, PagingParams, StandardType } from '@app/model/Base'
import { UserDetail } from '@app/model/User'
import { ArgsOptions } from '@app/model/ComponentProps'
import { OrganizationType } from './Organization'
import { DivisionType } from './Division'
import { RoleType } from './Role'

export interface AttendanceFormDataUpload {
  organization?: string
  divisionId?: string
  date?: string
  file?: File | null,
  callback?: (e: any) => void
}

export interface AttendanceFormDataFilter {
  organization?: string
  dateAttendance?: Date | null
}

export interface AttendanceFormData {
  divisionId?: string
  name?: string
  nip?: string
  dates?: Date | null
  date?: string
  userId?: string
  in?: string
  out?: string
  inDate?: Date | null
  outDate?: Date | null
}

export interface EmployeesAttendanceType {
  id?: string
  user?: UserDetail
  role?: RoleType
  in?: string
  out?: string
  workingHours?: number
  workingHoursAdjBreak?: number
  type?: string
}

export interface AttendanceType {
  id?: string
  organization?: OrganizationType
  division?: DivisionType
  dates?: Date | null
  date?: string
  attendanceEmployees?: EmployeesAttendanceType[]
  createdAt?: string
  createdBy?: string
  updatedAt?: string
  deletedAt?: string
}

export type AttendancePaging = Paging<AttendanceType>

export type AttendanceListParams = {
  organizationId?: OrganizationType['id']
  divisionId?: DivisionType['id']
  date?: string
  nip?: string
  role?: string
  type?: string
  sort?: string
  name?: AttendanceType['name']
}

export type AttendancePagingParams = PagingParams & {
  name?: AttendanceType['name']
  division?: string
  date?: string
  nip?: string
  role?: string
  type?: string
  sort?: string
}

export type AttendanceExportParams = {
  name?: string
} & ArgsOptions