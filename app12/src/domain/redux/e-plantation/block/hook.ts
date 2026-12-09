import { useEffect, useState } from 'react'
import { BlockListParams, BlockType } from '@app/model/Block'
import events from '@domain/redux/events'
import { AxiosResponse } from 'axios'
import { HTTPErrorType, RESTAPIResponse } from '@app/model/ResponseType'
import { OptionProps } from '@app/model/Base'
import * as _ from 'lodash'
import { User } from '@app/model/User'

export const useBlockList = (args: BlockListParams): BlockType[] => {
  const [data, setData] = useState<BlockType[]>([])

  useEffect(() => {
    events.ePlantation.block.getBlockList(args).unwrap()
      .then((resp: AxiosResponse<RESTAPIResponse<BlockType[], HTTPErrorType>>) => {
        setData(resp.data?.response || [])
      })
      .catch((e) => { })
  }, [args?.division, args?.organization, args?.code])
  return data || []
}

export const useBlockListForeman = (args: BlockListParams): User[] => {
  const [data, setData] = useState<User[]>([])

  useEffect(() => {
    events.ePlantation.block.getBlockListForeman(args).unwrap()
      .then((resp: AxiosResponse<RESTAPIResponse<User[], HTTPErrorType>>) => {
        setData(resp.data?.response || [])
      })
      .catch(() => { })
  }, [args?.division])
  return data || []

}

export const useBlockOptions = (args: BlockListParams): OptionProps[] => {
  const data = useBlockList(args)
  return data.map((block) => ({
    id: block.id,
    value: block.id,
    displayValue: block?.code || '-',
    code: block?.code || '-',
    plantingYear: block?.plantingYear || []
  }))
}

export const usePlantingYearToOptionProps = (blockList: BlockType[]): OptionProps<string, string, any>[] => {
  return blockList?.flatMap((e) => e?.plantingYear)?.map((e) => ({
    id: e,
    value: e,
    displayValue: e
  }))
}


export const useBlockListToOptionProps = (args: BlockListParams): OptionProps<any | any | any>[] => {
  const data = useBlockList(args)
  return data.map((block) => ({
    id: block.id,
    value: block.id,
    displayValue: block?.code || '-',
  }))
}

export const useBlockListRequestToOptionProps = (blockList: BlockType[]): OptionProps<string, string, any>[] => {
  return blockList.map((block) => ({
    id: block.id,
    value: block.id,
    displayValue: block?.code,
  }))
}

export const useGardenTonnageBlockOptions = (args: BlockListParams): OptionProps[] => {
  const data = useBlockList(args)
  return data.map((block) => ({
    id: block.id,
    value: block.id,
    displayValue: `${block?.code} - ${block.division?.name}` || '-',
  }))
}

export const useBlockForemanOptions = (args: BlockListParams): OptionProps[] => {
  const data = useBlockListForeman(args)
  return data.map((foreman) => ({
    id: foreman.id,
    value: foreman.id,
    displayValue: foreman?.name || '-',
  }))
}


export const useHarvestChapelOptions = () => {
  const data = [
    {
      id: "A",
      value: "A",
      displayValue: "Senin (A)"
    },
    {
      id: "B",
      value: "B",
      displayValue: "Selasa (B)"
    },
    {
      id: "C",
      value: "C",
      displayValue: "Rabu (C)"
    },
    {
      id: "D",
      value: "D",
      displayValue: "Kamis (D)"
    },
    {
      id: "E",
      value: "E",
      displayValue: "Jumat (E)"
    },
    {
      id: "F",
      value: "F",
      displayValue: "Sabtu (F)"
    },
  ]
  return data
}

export const useHarvestChapel = (args: BlockListParams): any[] => {
  const data = useBlockList(args)
  return data.map((harvest) => ({
    value: harvest.harvestChapel,
    displayValue: harvest.harvestChapel,
  }))
}

export const blockListToOptionProps = (blockList: BlockType[]): OptionProps<string, string, any>[] => {
  return blockList.map((org) => ({
    id: org.id,
    value: org.id,
    displayValue: org.code,
  }))
}


export const useBlockOptionsAutobox = (args: BlockListParams) => {
  const blocks = useBlockList(args) || []
  return blocks.map((e) => {
    return {
      id: e.id,
      value: e.id,
      label: e?.code,
    }
  })
}