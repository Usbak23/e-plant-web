import { DivisionListParams, DivisionType } from '@app/model/Division'
import { OptionProps } from '@app/model/Base'
import { useEffect, useState } from 'react'
import events from '@domain/redux/events'
import { AxiosResponse } from 'axios'
import { HTTPErrorType, RESTAPIResponse } from '@app/model/ResponseType'
import * as _ from 'lodash'

export const divisionListToOptionProps = (divisionList: DivisionType[]): OptionProps<any, any, any>[] => {
  return divisionList.map((div) => ({
    id: div.id,
    value: div.id,
    displayValue: `${div?.organization?.name} - ${div.name}`,
  }))
}

export const useDivisionList = (args: DivisionListParams): DivisionType[] => {
  const [loaded, setLoaded] = useState(false)
  const [data, setData] = useState<DivisionType[]>([])
  const [filteredData, setFilteredData] = useState<DivisionType[]>([])
  const [prevArgs, setPrevArgs] = useState<DivisionListParams | null>(null)

  useEffect(() => {
    // if (!loaded) {
    events.ePlantation.division.getDivisionList(args).unwrap()
      .then((resp: AxiosResponse<RESTAPIResponse<DivisionType[], HTTPErrorType>>) => {
        setData(resp.data?.response || [])
        setFilteredData(resp.data?.response || [])
        setLoaded(true)
      })
      .catch((e) => {
        setLoaded(true)
      })
    // }
  }, [args.organization])

  useEffect(() => {
    if (!_.isEqual(args, prevArgs)) {
      const newData = data.filter((d) => {
        return (d?.organization?.id === args?.organization)
      })
      setFilteredData(newData)
      setPrevArgs(args)
    }
  }, [args])

  return filteredData
}

export const useDivisionOptions = (args: DivisionListParams): any[] => {
  const data = useDivisionList(args)
  return divisionListToOptionProps(data)
}