import { RkhBlockList, RkhBlockListParams } from '@app/model/Rkh'
import React, { useState, useEffect } from 'react'
import events from '@domain/redux/events'
import { AxiosResponse } from 'axios'
import { HTTPErrorType, RESTAPIResponse } from '@app/model/ResponseType'
import { useSelector } from 'react-redux'
import { RootState } from '@domain/redux/store'
import { OptionsAutoCompleteProps } from '@app/model/Base'

/**
 * @description get RKH Realisasi Hari Ini
 * @param {BlockId, SubActivityId, rkhId}
 * @returns {RealizationToThisDay} return
 */


export const formatOption = (item: any): any => ({
  id: item.id,
  value: item.id,
})


export const useBlockListByOptions = (args: RkhBlockListParams): any => {
  const [loaded, setLoaded] = useState(false)
  const [data, setData] = useState<RkhBlockList[]>([])
  const [filteredData, setFilteredData] = useState<RkhBlockList[]>([])
  useEffect(() => {
    if (!loaded) {
      events.ePlantation.rkh?.getRkhBlockList(args).unwrap()
        .then((resp: AxiosResponse<RESTAPIResponse<RkhBlockList[], HTTPErrorType>>) => {
          setData(resp?.data?.response || [])
          setFilteredData(resp?.data?.response || [])
          setLoaded(true)
        })
        .catch((e) => {
          setLoaded(true)
        })
    }
  }, [])
  const newLocal = useSelector((state: RootState) => state.ePlantation.rkh?.rkhBlockList?.data || [])
  const blocks = newLocal
  if (blocks && args.blockId && args.subActivityId && args.rkhId) {
    for (let i = 0; i < blocks.length; i++) {
      if (blocks[i]?.id === args.blockId && blocks[i]?.subActivity?.id === args.subActivityId) {
        return blocks[i]?.realizationToThisDay
      }
    }
  }
  return 0
}