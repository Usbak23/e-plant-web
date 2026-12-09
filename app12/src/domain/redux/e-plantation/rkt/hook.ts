import { OptionProps } from "@app/model/Base";
import { typeSubActivity, typeSubActivityRKB } from "@app/model/Rkt";

export const useTypeSubActivity = (): OptionProps<typeSubActivity, typeSubActivity, typeSubActivity>[] => {
  return [
    { id: 'Panen', value: 'Panen', displayValue: 'Panen' },
    { id: 'Rawat', value: 'Rawat', displayValue: 'Rawat' },
    { id: 'Transportasi', value: 'Transportasi', displayValue: 'Transportasi' }
  ]
}

// type subactivity temporary for rkt due to not any module for tranportasi
export const useTypeSubActivityRKT = (): OptionProps<typeSubActivity, typeSubActivity, typeSubActivity>[] => {
  return [
    { id: 'Panen', value: 'Panen', displayValue: 'Panen' },
    { id: 'Rawat', value: 'Rawat', displayValue: 'Rawat' },
  ]
}

export const useTypeSubActivityRKBSummary = (): OptionProps<string, string, string>[] => {
  return [
    { id: 'Semua', value: 'Semua', displayValue: 'Semua' },
    { id: 'Panen', value: 'Panen', displayValue: 'Panen' },
    { id: 'Rawat', value: 'Rawat', displayValue: 'Rawat' },
  ]
}

export const useSubActivityByParam = (param: any, params: any): OptionProps<typeSubActivity, typeSubActivity, typeSubActivity>[] => {
  if (param && params) {
    return param.filter((r: any) => r.category === params)
  }
  return param
}

export const useMaterialByParam = (param: any): OptionProps<typeSubActivity, typeSubActivity, typeSubActivity>[] => {
  return param
}
