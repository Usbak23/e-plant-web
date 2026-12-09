import { OptionProps } from "@app/model/Base";
import { TypeStatusRequest } from "@app/model/WarehouseManagement";


export const useTypeRequestOptions = (): OptionProps<TypeStatusRequest, TypeStatusRequest, TypeStatusRequest>[] => {
  return [
    {
      id: 'Menunggu Persetujuan', value: 'Menunggu Persetujuan', displayValue: 'Menunggu Persetujuan'
    },
    {
      id: 'Dikeluarkan', value: 'Dikeluarkan', displayValue: 'Dikeluarkan'
    }
  ]
}
export const useTypeRequestWarehouseOptions = (): OptionProps<any, any, any>[] => {
  return [
    {
      id: 'Menunggu Dikeluarkan', value: 'Menunggu Persetujuan', displayValue: 'Menunggu Dikeluarkan'
    },
    {
      id: 'Telah Dikeluarkan', value: 'Dikeluarkan', displayValue: 'Telah Dikeluarkan'
    }
  ]
}