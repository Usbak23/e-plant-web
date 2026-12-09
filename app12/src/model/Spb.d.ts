import { Paging, PagingParams, StandardType } from '@app/model/Base'
import { BlockType } from './Block'
import { ArgsOptions } from './ComponentProps'
import { GardenTonnageBlocksType, GardenTonnageType } from './GardenTonnage'
import { ItemType } from './Item'
import { OrganizationType } from './Organization'

export interface SPBBlockType {
    id?: string
    totalJanjang?: number
    brondolan?: number
    handlingEachUnit?: number
    lansiran?: number
    createdAt?: Date
    updatedAt?: Date
    deletedAt?: Date
    blockId?: BlockType['id']
    block?: BlockType
    ketrek?: number
    gardenKg?: number
    pksKg?: number
    gardenBjr?: number
    pksBjr?: number
}

export type SPBFormData = {
    date?: any,
    poId?: string
    organizationId?: string
    pksName?: string
    transportType?: number
    itemId?: any
    driver?: string
    description?: string
    spbBlocks?: SPBBlockType[]
}

export type SPBFormDataCreate = {
    date?: any,
    poId?: {
        id?: string,
        value?: string,
        label: string,
        driverName: string,
        item?: ItemType,
        blokTonaseKebun: GardenTonnageBlocksType[]
    } | null
    organizationId?: string
    pksName?: string
    transportType?: number
    itemId?: any
    driver?: string
    description?: string
    spbBlocks?: SPBBlockType[]
}


// "date": "2021-10-07",
// "poId": "42775a77-732f-4cc1-a2bb-949f9dd89017",
// "organizationId": "42775a77-732f-4cc1-a2bb-949f9dd89017",
// "pksName": "Arvis",
// "transportType": 1,
// "itemId": "42775a77-732f-4cc1-a2bb-949f9dd89017",
// "driver": "Nanang",
// "description": "Description",
// "spbBlocks": [
//   {
//     "blockId": "6cce7de4-ae48-4a4f-9c86-45bed1f54041",
//     "totalJanjang": 3,
//     "brondolan": 10,
//     "handlingEachUnit": 45,
//     "lansiran": 34
//   }
// ]
// }

export interface SPBType {
    id: string
    item?: ItemType
    organization?: OrganizationType
    date?: any,
    noteNumber?: string
    poId?: string
    organizationId?: string
    pksName?: string
    transportType?: number
    itemId?: ItemType['id']
    driver?: string
    description?: string
    spbBlocks?: SPBBlockType[]
    po?: POType
}

export interface SPBTypeEditResponse {
    id: string
    date: string
    pksName: string
    transportType: number
    driver: string
    description: string
    createdAt: string
    updatedAt: string | null
    deletedAt: string | null
    spbBlocks: {
        id: string
        totalJanjang: number
        brondolan: number
        handlingEachUnit: number
        lansiran: number
        block: {
            id: string
            code: string
        }
    }[]
    organization: {
        id: string
        name: string
    }
    item: {
        id: string
        name: string
        serialNumber: string
    }
    po: {
        id: string
        date: string
        poNumber: string
        driver: string

    }
}

export type POType = {
    id?: string
    date?: string
    poNumber?: string
    driver: any
    grossWeight?: number
    tareWeight?: number
    netto?: number
    janjang?: number
    bjr?: number
    createdAt?: Date
    createdBy?: string
    updatedAt?: string
    deletedAt?: Date
}

export type SPBPaging = Paging<SPBType>

export type SPBPagingParams = PagingParams & {
    noteNumber?: SPBType['noteNumber']
    poNumber?: GardenTonnageType['poNumber']
    pksName?: SPBType['pksName']
    organization?: string
    organizationId?: string | undefined
    driver?: SPBType['driver']
    transportType?: any
    totalJanjang?: any
    sort?: `date:${'asc' | 'desc'} ` | `createdAt:${'asc' | 'desc'}` | `updatedAt:${'asc' | 'desc'}` | `poNumber:${'asc' | 'desc'}`
    searchingDetailLocalQuery?: string
    sortingDetailLocal?: `block_code:${'asc' | 'desc'}`
}

export type SPBListParams = {
    organizationId?: SPBType['organizationId']
}

export type SPBExportParams = {
    spbId?: string
} & ArgsOptions