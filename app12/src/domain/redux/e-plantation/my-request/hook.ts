import { useEffect, useState } from "react"
import events from "@domain/redux/events"
import { AxiosResponse } from 'axios'
import { HTTPErrorType, RESTAPIResponse } from '@app/model/ResponseType'
import { MyRequestListParams, MyRequestType, RequestType, RequestTypeParams, StatusType } from "@app/model/MyRequest"
import { OptionProps } from "@app/model/Base";
import * as _ from 'lodash'


/**
 * @description get MyRequest list
 * @param {MyRequestListParams} args
 * @return {MyRequestType} return its MyRequestType instance
 */

export const useTypeRequest = (): OptionProps<RequestType, RequestType, RequestType>[] => {
  return [
    { id: 'Alat', value: 'Alat', displayValue: 'Alat' },
    { id: 'Material', value: 'Material', displayValue: 'Material' },
    { id: 'Transportasi', value: 'Transportasi', displayValue: 'Transportasi' },
    // { id: 'Uang Tunai', value: 'Uang Tunai', displayValue: 'Uang Tunai' },
  ]
}

export const useTypeRequestStatus = (): OptionProps<StatusType, StatusType, StatusType>[] => {
  return [
    { id: 'Menunggu Persetujuan', value: 'Menunggu Persetujuan', displayValue: 'Menunggu Persetujuan' },
    { id: 'Disetujui', value: 'Disetujui', displayValue: 'Disetujui' },
    { id: 'Ditolak', value: 'Ditolak', displayValue: 'Ditolak' }
  ]
}

export const MyRequestsListToOptionsProps = (MyRequestList: MyRequestType[]): OptionProps<string, string, any>[] => {
  return MyRequestList.map((e) => ({
    id: e.id,
    value: e.id,
    displayValue: e.name
  }))
}

export const useMyRequestList = (args: MyRequestListParams): MyRequestType[] => {
  const [loaded, setLoaded] = useState(false)
  const [data, setData] = useState<MyRequestType[]>([])
  const [filteredData, setFilteredData] = useState<MyRequestType[]>([])
  const [prevArgs, setPrevArgs] = useState<MyRequestListParams | null>(null)

  useEffect(() => {
    if (!loaded) {
      events.ePlantation.myRequest.getMyRequestList(args).unwrap()
        .then((resp: AxiosResponse<RESTAPIResponse<MyRequestType[], HTTPErrorType>>) => {
          setData(resp.data?.response || [])
          setFilteredData(resp.data?.response || [])
          setLoaded(true)
        })
        .catch((e) => {
          setLoaded(true)
        })
    }
  }, [])

  return data
}

export const useMyRequestOptions = (args: MyRequestListParams): OptionProps[] => {
  const data = useMyRequestList(args)
  // eslint-disable-next-line new-cap
  return MyRequestsListToOptionsProps(data)
}