import { Paging, PagingParams } from "./Base"
import { BlockType } from "./Block"
import { DivisionType } from "./Division"
import { SubActivityCategory, SubActivityType } from "./SubActivity"
import { UserDetail } from "./User"
export interface officialReportAttachmentsJSON {
  fieldname?: string
  originalname?: string
  encoding?: string
  mimetype?: string
  size?: number
  bucket?: string
  key?: string
  acl?: string
  contentType?: string
  contentDisposition?: any | null
  contentEncoding?: string
  storageClass?: string
  serverSideEncryption?: string
  metadata?: any | null
  location?: string
  etag?: string
}

export interface officialReportAttachments {
  id?: string
  name?: string
  type?: string
  mime?: string
  size?: number
  dir?: string
  json?: officialReportAttachmentsJSON
}

export interface metaLinkType {
  contentType?: string
  description?: string
  favicons?: string[]
  images?: string[]
  mediaType?: string
  siteName?: string
  title?: string
  url?: string
  videos?: any[]
}


export interface OfficialReportType {
  id: string
  reportNumber: string
  block?: BlockType
  category?: SubActivityCategory
  subject?: string
  date?: string
  subActivity?: SubActivityType
  description?: string
  videos?: string[]
  metaLink?: metaLinkType[]
  user?: UserDetail
  officialReportAttachments?: officialReportAttachments[]
  requestNumber?: string | number
  isDelete?: boolean
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
}

export interface OfficialReportFormData {
  organizationId?: string
  divisionId?: string
  userId?: string
  files?: File[] | null | any
  blockId?: string
  subject: string
  date: string
  dateString?: string
  category?: SubActivityCategory | string
  subActivityId?: string
  description: string
  videos?: string[]
  callback?: (e: any) => void
}

export type OfficialReportPaging = Paging<OfficialReportType>

export type OfficialReportPagingParams = PagingParams & {
  divisionId: DivisionType['id']
  month: string
  year: string
  blockCode?: BlockType['code']
  subActivityName?: SubActivityType['name']
  userName?: string
  sort?: `user_name:${'asc' | 'desc'}` | `officialReports_createdAt:${'asc' | 'desc'}` | `officialReports_updatedAt:${'asc' | 'desc'}`
}

export type OfficialReportExportParam = {
  id?: officialReportAttachments['id']
}