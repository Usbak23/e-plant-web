import React, { useState } from 'react'
import FormRktCreate from '@presentation/screens/app/schedule/rkt/rkt/_components/create-edit/index'
import { ComponentProps } from '@app/model/ComponentProps';
import RKTFormType, { PhysicalVolumeRktType } from '@app/model/Rkt';
import { SubActivityCategory, SubActivityType } from '@app/model/SubActivity'
import { OptionProps } from '@app/model/Base'
import { OrganizationType } from '@app/model/Organization'
import { DivisionType } from '@app/model/Division'
import { BlockType } from '@app/model/Block'
import { RawMaterialType } from '@app/model/RawMaterial'

export type RowStateForTakeCaringTableType = Record<number, Record<number, { haTotal: number, rotationHa: number, month: number }>>
export type RowStateForHarvestingTableType = Record<number, Record<number, { volume: number, month: number }>>
export type MaterialContextType = OptionProps & {
  unit?: string
} & {
  table?: Record<number, {
    rowIndex?: number,
    months: Record<number, number>
  }>
}

export type PhysicalVolumeMonthData = {
  month?: number // 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12
  qty?: number
  janjang?: number
  bjr?: number
  yield?: number
  totalHa?: number
  blockArea?: number

}
export type PhysicalVolumeBlockData = {
  blockId?: BlockType['id']
  rotation?: number
  physicalVolume?: number
  dataEveryMonth?: PhysicalVolumeMonthData[]
}

export type WorkerMonthData = {
  month?: number // 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12
  qty?: number
  totalHk?: number
}
export type WorkerBlockData = {
  blockId?: BlockType['id']
  rotation?: number,
  qty?: number,
  dataEveryMonth?: WorkerMonthData[]
}

export type MaterialBlockMonth = {
  month?: number
  qty?: number
}
export type MaterialBlockData = {
  blockId?: BlockType['id']
  qty?: number
  rotation?: number
  totalMaterial?: number
  dataEveryMonth?: MaterialBlockMonth[]
}
export type MaterialData = {
  rawMaterialId?: RawMaterialType['id']
  dataMaterial?: MaterialBlockData[]
}
export interface RKTCreateEditStateType {
  stepIndex: number
  rktData: any[]
  finalRktData: any[]
  step1FormData: {
    year?: number,
    organizationId?: OrganizationType['id']
    divisionId?: DivisionType['id']
    subActivityId?: SubActivityType['id']
    subActivityType?: string, // Omit<SubActivityCategory, 'Transportasi'>
  }
  step2FormData: PhysicalVolumeBlockData[]
  step3FormData: WorkerBlockData[]
  step4FormData: MaterialData[]
  step1FormValues: {
    divisionId: string
    organizationId: string
    subActivityId: string
    typeSubActivity: SubActivityCategory | ''
  },
  step2FormValues: {
    takeCaringData: RowStateForTakeCaringTableType
    harvestingData: RowStateForHarvestingTableType
  },
  step3FormValues: any,
  step4FormValues: {
    selectedMaterials: MaterialContextType[]
  },
}

export type RKTCreateEditStateContextType = {
  state: RKTCreateEditStateType,
  setState: (state: RKTCreateEditStateType) => void,
}

export const _INITIAL_STATE_: RKTCreateEditStateContextType = {
  state: {
    stepIndex: 0,
    rktData: [],
    finalRktData: [],
    step1FormData: {},
    step2FormData: [],
    step3FormData: [],
    step4FormData: [],
    step1FormValues: {
      divisionId: '',
      organizationId: '',
      subActivityId: '',
      typeSubActivity: '',
    },
    step2FormValues: {
      takeCaringData: {},
      harvestingData: {},
    },
    step3FormValues: [],
    step4FormValues: {
      selectedMaterials: []
    },
  },
  setState: (state: any) => {

  }
}

export const RKTCreateEditContext = React.createContext<RKTCreateEditStateContextType>(_INITIAL_STATE_);
