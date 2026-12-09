import { GeoJSON } from 'geojson'
import { Paging, PagingParams } from '@app/model/Base'
import { BlockType } from '@app/model/Block'
import { User } from '@app/model/User'

export interface TPHType {
  id: string
  name?: string
  code?: string
  qr?: string
  block?: {
    id: string
    code?: string
    division: {
      id?: string
      name?: string
      organization?: { id: string; name?: string }
    }
  }
  geoJson?: GeoJSON
  isDeleted?: boolean
  createdAt?: Date
  createdBy?: User
  updatedAt?: Date
  updatedBy?: User
}

export type TPHFormData = {
  blockId: string
  name: string
  organization: string
  division: string
  geoJson?: GeoJSON
}

export type TPHPaging = Paging<TPHType>

export type TPHListParams = {
  name?: TPHType['name']
  block?: BlockType['id']
  division?: string
  organization?: string
}

export type TPHPagingParams = PagingParams & TPHListParams & {
  sort?: `name:${'asc' | 'desc'}` | `createdAt:${'asc' | 'desc'}` | `updatedAt:${'asc' | 'desc'}`
  // name?: TPHType['name']
  // block?: BlockType['id']
}
