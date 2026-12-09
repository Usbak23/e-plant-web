import { OptionProps } from '@app/model/Base'

export const useRotationOptions = (type: string): OptionProps<any, any, any>[] => {
  const rotation = type === "Panen" ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : [1, 2, 3, 4, 6, 12]
  return rotation.map((e) => ({
    id: e,
    value: e,
    displayValue: e
  }))
}

export const useTransportationType = () => {
  const transportations = [1, 2]
  return transportations?.map((e) => ({
    id: e,
    value: e,
    displayValue: e === 1 ? "Angkutan Dalam" : "Borongan"
  }))
}

export const useTransportationStaticType = () => {
  const transportation = ["Angkutan Dalam", "Borongan"]
  return transportation?.map((e) => ({
    id: e,
    value: e,
    displayValue: e,
  }))
}

// Jenis BJR:
// 1=> Bjr real per blok 
// 2=> Bjr real per divisi
// 3=> Tonase per rit

export const useBJRStaticType = () => {
  const bjrTypes = [{ id: 1, value: 1, displayValue: 'BJR Per Tahun Tanam' }, { id: 2, value: 2, displayValue: 'BJR Per Divisi Bulan' }, { id: 3, value: 3, displayValue: 'Tonase Per Rit' }]
  return bjrTypes?.map((e) => ({
    id: e?.id,
    value: e?.value,
    displayValue: e?.displayValue
  }))
}
