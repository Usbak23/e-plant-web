import {OptionProps} from "@app/model/Base";
import {typeEmployee, workday} from "@app/model/Bkm";
import { useSelector } from 'react-redux';
import { RootState } from '@domain/redux/store';
import { roleName } from '@app/presentation/utils/data';

/**
 * @description get OptionProps[] of WorkDayOptions
 * @returns {WorkDayOptions[]}
 */

export const useWorkDayOptions = (): OptionProps<workday, workday, workday>[] => {
  return [
    {id: 'Hari Biasa', value: 'Hari Biasa', displayValue: 'Hari Biasa'},
    {id: 'Hari Minggu/Libur', value: 'Hari Minggu/Libur', displayValue: 'Hari Minggu/Libur'}
  ]
}


/**
 * @description get OptionProps[] of typeEmployeeOptions
 * @returns {typeEmployeeOptions[]}
 */

export const useTypeEmployeeOptions = (): OptionProps<typeEmployee, typeEmployee, typeEmployee>[] => {
  return [
    {id: 'Karyawan Borongan', value: 'Karyawan Borongan', displayValue: 'Karyawan Borongan'},
    {id: 'Karyawan Harian', value: 'Karyawan Harian', displayValue: 'Karyawan Harian'}
  ]
}

/**
 * @description get OptionProps[] of BKM options for Mandor Panen selection
 * @param params - division and date filters
 * @returns {OptionProps[]}
 */
export const useBkmOptions = (params: { division?: string; date?: string }): OptionProps[] => {
  const bkmList = useSelector((state: RootState) => state.ePlantation?.bkm?.bkmList?.data || []);
  
  return bkmList
    .filter((bkm: any) => {
      if (params.division && bkm.division?.id !== params.division) return false;
      if (params.date && bkm.date !== params.date) return false;
      return bkm.type === 'Panen' && bkm.foreman;
    })
    .map((bkm: any) => ({
      id: bkm.id,
      value: bkm.id,
      displayValue: roleName(bkm.foreman) || bkm.foreman?.name || 'Unknown'
    }));
}