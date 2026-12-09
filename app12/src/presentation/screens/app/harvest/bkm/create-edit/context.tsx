import React, { useState } from 'react'

export interface BKMCreateEditStateType {
  stepIndex: number
  rktData: any[]
  finalRktData: any[]
  step1FormValues: any,
  step2FormValues: any,
  step3FormValues: any,
  step4FormValues: any,
}

export type BKMCreateEditStateContextType = {
  state: BKMCreateEditStateType,
  setState: (state: BKMCreateEditStateType) => void,
}

export const _INITIAL_STATE_: BKMCreateEditStateContextType = {
  state: {
    stepIndex: 0,
    rktData: [],
    finalRktData: [],
    step1FormValues: {},
    step2FormValues: [],
    step3FormValues: [],
    step4FormValues: [],
  },
  setState: (state: any) => {

  }
}

export const BKMCreateEditContext = React.createContext<BKMCreateEditStateContextType>(_INITIAL_STATE_);
