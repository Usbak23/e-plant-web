import React, { useState } from 'react'
import { SubActivityCategory, SubActivityType } from '@app/model/SubActivity'
import { OptionProps } from '@app/model/Base'
import { OrganizationType } from '@app/model/Organization'
import { DivisionType } from '@app/model/Division'
import { BlockType } from '@app/model/Block'
import { RawMaterialType } from '@app/model/RawMaterial'

export type RowStateForHarvestingTableType = Record<number, Record<number, { blockId:string, qty: number, janjang: number, bjr: number, yield: number , ratio: number, hkPerHa: number, hkAmmount: number }>>
export type RowStateForTakeCaringTableType = Record<number, Record<number, { blockId:string, qty: number, ratio: number, hkPerHa: number, hkAmmount: number }>>
export type MaterialContextType = OptionProps & {
  table?: Record<number, {
    rowIndex?: number,
    nMaterialNumbers?: Record<number, number>,
    nMaterials?: Record<number, number>
  }>
}

export type WorkerForceData = {
  janjang?: number | string
  bjr?: string | number
  yield?: number | string
  blockId?: BlockType['id']
  ratio?: number
  hkPerHa?: number
  hkAmmount?: number
  qty?: number | string
}

export interface RKBCreateEditStateType {
  refreshKey: number
  stepIndex: number
  rkbData: any[]
  typeSubActivitySelected: string
  finalRKBData: any[]
  step1FormData: {
    year?: string,
    month?: string,
    organizationId?: OrganizationType['id']
    divisionId?: DivisionType['id']
    subActivityId?: SubActivityType['id']
    subActivityType?: string
  },
  step2FormData: WorkerForceData[]
  step1FormValues: {
    year: string,
    month: string,
    divisionId: string
    organizationId: string
    subActivityId: string
    typeSubActivity: SubActivityCategory | ''
  },
  step2FormValues: {
    takeCaringData?: RowStateForTakeCaringTableType[],
    harvestingData?: RowStateForHarvestingTableType[],
  },
  blockList: BlockType[],
  step3FormData: any[]
  step3FormValues: any[]
}

export type RKBCreateEditStateContextType = {
  state: RKBCreateEditStateType,
  setState: (state: RKBCreateEditStateType) => void
}

export const __INITIAL_STATE__: RKBCreateEditStateContextType = {
  state: {
    refreshKey:0,
    stepIndex: 0,
    rkbData: [],
    typeSubActivitySelected: '',
    finalRKBData: [],
    step1FormData: {},
    step2FormData: [],
    step1FormValues: {
      year: '',
      month: '',
      divisionId: '',
      organizationId: '',
      subActivityId: '',
      typeSubActivity: ''
    },
    step2FormValues: {
      takeCaringData: [],
      harvestingData: [],
    },
    blockList: [],
    step3FormData: [],
    step3FormValues: []
  },
  setState: (state: any) => {

  }
}

export const RKBCreateEditContext = React.createContext<RKBCreateEditStateContextType>(__INITIAL_STATE__)