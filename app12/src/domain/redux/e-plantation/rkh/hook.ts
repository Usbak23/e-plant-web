
import { useEffect, useState } from 'react'
import events from '@domain/redux/events'
import { AxiosResponse } from 'axios'
import { HTTPErrorType, RESTAPIResponse } from '@app/model/ResponseType'
import { RkhListNormSubActivity, RkhNormSubActivity } from '@app/model/Rkh'
import * as _ from 'lodash'

/**
 * @description get All RKH List Norm SubActivity[]
 * @returns {rkhListNormSubActivity[]}
 */

export const useSubActivityListNorm = (args: RkhNormSubActivity) => {
  const [loaded, setLoaded] = useState(false)
  const [subActivies, setSubActivities] = useState<RkhListNormSubActivity[]>([])
  const [filteredData, setFilteredData] = useState<RkhListNormSubActivity[]>([])
  const [prevArgs, setPrevArgs] = useState<RkhNormSubActivity | null>(null)
  useEffect(() => {
    if (!loaded) {
      events.ePlantation.rkh.getRkhListNormSubActivity(args).unwrap()
        .then((resp: AxiosResponse<RESTAPIResponse<RkhListNormSubActivity[], HTTPErrorType>>) => {
          setSubActivities(resp?.data?.response || [])
          setFilteredData(resp?.data?.response || [])
          setLoaded(true)
        })
        .catch((e) => {
          setLoaded(true)
        })
    }
  }, [])
  useEffect(() => {
    if (!_.isEqual(args, prevArgs)) {
      const newData = subActivies.filter((d) => {
        return d?.norm?.year === args.year || d.norm?.organization?.id === args.organizationId
      })
      setFilteredData(newData)
      setPrevArgs(args)
    }
  }, [args])
  return filteredData
}


export const useSubActivityByNormBaseSubActivityOptions = (args: RkhNormSubActivity) => {
  const subActivityList = useSubActivityListNorm(args) || []
  return subActivityList?.filter((e) => e.subActivity?.category === 'Rawat')?.map((e) => {
    return {
      id: e.subActivity?.id,
      value: e.subActivity?.id,
      displayValue: e.subActivity?.name,
      qty: e.qty,
      blockId: e.id,
      realizationToThisDay: e.realizationToThisDay
    }
  })
}