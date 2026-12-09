import { subCalculationReference } from '@app/model/Taxation'
import { OptionProps } from '@app/model/Base'

/**
 * @description get optionProps[] of subCalculationOptions
 * @return {SubCalculationOptions[]}
*/

export const useSubCalculationOptions = (): OptionProps<subCalculationReference, subCalculationReference, any>[] => {
  return [
    { id: 'Jumlah Karyawan', value: 'Jumlah Karyawan', displayValue: 'Jumlah HK' },
    { id: 'Kilogram/HK', value: 'Kilogram/HK', displayValue: 'Kilogram/HK' }
  ]
}