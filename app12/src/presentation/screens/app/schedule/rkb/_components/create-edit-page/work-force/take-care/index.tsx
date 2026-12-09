import { ComponentProps } from '@app/model/ComponentProps'
import React, { useContext, useEffect, useState } from 'react'

import {
  RKBCreateEditContext, RKBCreateEditStateContextType, RKBCreateEditStateType
} from '@presentation/screens/app/schedule/rkb/_components/create-edit-page/context'

import Paper from '@mui/material/Paper'
import { Button, IconButton, TableHead } from '@mui/material'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import { useBlockList } from '@domain/redux/e-plantation/block/hook'
import { BlockType } from '@app/model/Block'
import * as _ from 'lodash'
import TableContainer from '@mui/material/TableContainer'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import CustomInputForTable from '@presentation/screens/app/schedule/rkt/rkt/_components/CustomInputForTable'
import Navigation
  from '@presentation/screens/app/schedule/rkb/_components/create-edit-page/work-force/_components/Navigation'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import formatRupiah from '@app/presentation/screens/app/master/costs/_components/_ToRupiahHelper'
import CircularProgress from '@mui/material/CircularProgress'

const TableHeader = () => {
  return (
    <TableHead>
      <TableRow>
        <TableCell align={'center'} rowSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Blok</TableCell>
        <TableCell align={'center'} rowSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Tahun Tanam</TableCell>
        <TableCell align={'center'} rowSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Luas Blok</TableCell>
        <TableCell align={'center'} rowSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Rasio</TableCell>
        <TableCell align={'center'} rowSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Jumlah Ha</TableCell>
        <TableCell align={'center'} rowSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>HK/Ha</TableCell>
        <TableCell align={'center'} rowSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Jumlah HK</TableCell>
        <TableCell align={'center'} rowSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Aksi</TableCell>
      </TableRow>
    </TableHead>
  )
}

const TakeCaringTable: React.FC<ComponentProps> = props => {
  const { state, setState } = useContext<RKBCreateEditStateContextType>(RKBCreateEditContext)
  const q = props.router?.query as { divisionId: string, year?: string, month: string, subActivityId: string }
  const [loading, setLoading] = useState(true)
  const [rowStates, setRowStates] = useState<RKBCreateEditStateType['step2FormData']>(state?.step2FormValues?.takeCaringData || [])
  const listNormSubActivity = props.db.ePlantation.baseAndNorm?.listNormSubActivity?.data
  const activity = listNormSubActivity?.activity?.find(r => r?.subActivity?.id === q?.subActivityId)
  const HKperHa = activity?.qty || 0
  const handleRowInputChange = (value: string, block: any, index: number) => {
    const numberValue = value <= "0" ? 0 : Math.round(_.toNumber(value) * 1000) / 1000
    setRowStates((prevRowStates: any) => {
      const blockIds = prevRowStates.map((r: any) => r.blockId)
      const ratio = Math.round((numberValue / (block?.blockArea || 0) * 1000)) / 1000
      const totalHk = numberValue * HKperHa

      if (blockIds.includes(block.blockId)) {
        return prevRowStates.map((rowState: any) => {
          if (rowState?.blockId === block.blockId) {
            return {
              ...rowState,
              ratio: ratio,
              hkPerHa: HKperHa,
              hkAmmount: totalHk,
              qty: numberValue.toString()
            }
          }
          return rowState
        })
      }

      return [...prevRowStates, {
        blockId: block.blockId,
        hkPerHa: HKperHa,
        ratio: ratio,
        hkAmmount: totalHk,
        qty: numberValue.toString()
      }]
    })
  }

  const handleDelete = (block: any, index: number) => {
    setRowStates((prevRowStates: any) => {
      const blockIds = prevRowStates.map((r: any) => r.blockId)
      const ratio = 0
      const totalHk = 0

      if (blockIds.includes(block.blockId)) {
        return prevRowStates.map((rowState: any) => {
          if (rowState?.blockId === block.blockId) {
            return {
              ...rowState,
              ratio: ratio,
              hkAmmount: totalHk,
              qty: 0
            }
          }
          return rowState
        })
      }
    })
  }

  useEffect(() => {
    setTimeout(() => {
      if (state?.stepIndex === 0) {
        setLoading(false)
      }
    }, 1500)
  }, [state?.stepIndex])
  useEffect(() => {
    setState({ ...state, step2FormValues: { ...state.step2FormValues, takeCaringData: rowStates } })
  }, [rowStates])
  useEffect(() => {
    setState({ ...state, refreshKey: state?.refreshKey + 1 })
  }, [state.step2FormValues.takeCaringData])
  useEffect(() => {
    if (state.step2FormValues.takeCaringData)
      setRowStates(state.step2FormValues.takeCaringData)
  }, [state.refreshKey + 1])
  return (
    <>
      <div style={{ overflow: 'auto', display: 'grid', marginLeft: 130, marginRight: 130 }}>
        {!loading ?
          state.step2FormValues.takeCaringData!?.length > 0 &&
          <TableContainer component={Paper}>
            <Table aria-label="caption table" size={'small'}>
              <TableHeader />
              <TableBody>
                {state?.step2FormValues?.takeCaringData?.map((block: any, index: any) => {
                  return (
                    <TableRow key={'block-' + block.blockId + `_${index}`}>
                      <TableCell align={'center'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }} className={'whitespace-nowrap'}>
                        {block?.code || '-'}
                      </TableCell>
                      <TableCell sx={{ whiteSpace: "pre-wrap", border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }}>{block?.plantingYear?.join(', ')
                      }</TableCell>
                      <TableCell align={'center'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }}>
                        {block?.blockArea || 0}
                      </TableCell>
                      <TableCell align={'center'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }}>
                        {/* @ts-ignore */}
                        {rowStates && Math.round(rowStates[index]?.ratio * 1000) / 1000 || 0}
                      </TableCell>
                      <TableCell align={'center'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6', minWidth: 100, width: 150 }}>
                        <CustomInputForTable
                          onInputChange={(value) => handleRowInputChange(value, block, index)}
                          placeholder={'eg.0'}
                          type={'number'}
                          value={rowStates && rowStates[index]?.qty?.toString()}
                        />
                      </TableCell>
                      <TableCell align={'center'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }}>
                        {HKperHa || 0}
                      </TableCell>
                      <TableCell align={'center'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }}>
                        {(rowStates && rowStates[index]?.hkAmmount || 0)}
                      </TableCell>
                      <TableCell align={'center'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }}>
                        <IconButton onClick={() => {
                          handleDelete(block, index)
                        }}>
                          <DeleteOutlineOutlinedIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
            <div style={{ width: 100 }} />
          </TableContainer>
          :
          <div style={{ textAlign: "center", minHeight: 100 }}>
            <CircularProgress />
            <div>
              Loading...
            </div>
          </div>
        }
      </div>
      <Navigation
        {...props}
        onClickNext={() => {
          // @ts-ignore
          setState((prevState: RKBCreateEditStateType): RKBCreateEditStateType => {
            return {
              ...prevState,
              step2FormData: rowStates,
            }
          })
        }}
      />
    </>
  )
}

export default TakeCaringTable