import { ComponentProps } from '@app/model/ComponentProps'
import React, { useContext, useState, useEffect } from 'react'
import {
  RKBCreateEditContext,
  RKBCreateEditStateContextType,
  RKBCreateEditStateType
} from '@presentation/screens/app/schedule/rkb/_components/create-edit-page/context'
import Paper from '@mui/material/Paper'
import {
  IconButton,
  TableHead
} from '@mui/material'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import * as _ from 'lodash'
import TableContainer from '@mui/material/TableContainer'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import LoadingButton from '@mui/lab/LoadingButton'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import { monthList, fixedIntoThreeNumbers, fixedTwoNum } from '@app/presentation/utils/data'
import routes from '@app/presentation/Routes'
import CircularProgress from '@mui/material/CircularProgress'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import InputUnstyled, { InputUnstyledProps } from '@mui/base/InputUnstyled';
import { styled } from '@mui/system';
import CustomInputForTable from '@app/presentation/screens/app/schedule/rkt/rkt/_components/CustomInputForTable'

const StyledInputElement = styled('input')`
  width: 100%;
  font-size: 0.9rem;
  //font-family: IBM Plex Sans, sans-serif;
  font-weight: 400;
  line-height: 1em;
  //background: rgb(243, 246, 249);
  //border: 1px solid #e5e8ec;
  //border-radius: 10px;
  //padding: 6px 10px;
  color: #20262d;
  //transition: width 300ms ease;

  &:hover {
    //background: #eaeef3;
    //border-color: #e5e8ec;
  }

  &:focus {
    outline: none;
    //width: 5px;
    //transition: width 200ms ease-out;
  }
  
  &::placeholder {
    font-style: italic;
  }
`;

const TableHeader = () => {
  return (
    <TableHead>
      <TableRow>
        <TableCell align={'center'} rowSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Blok</TableCell>
        <TableCell align={'center'} rowSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Tahun Tanam</TableCell>
        <TableCell align={'center'} rowSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Luas Blok</TableCell>
        <TableCell align={'center'} rowSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Volume Fisik</TableCell>
        <TableCell align={'center'} rowSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Janjang</TableCell>
        <TableCell align={'center'} rowSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>BJR</TableCell>
        <TableCell align={'center'} rowSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Yield</TableCell>
        <TableCell align={'center'} rowSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>HK/Ha</TableCell>
        <TableCell align={'center'} rowSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Jumlah HK</TableCell>
        <TableCell align={'center'} rowSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Aksi</TableCell>
      </TableRow>
    </TableHead>
  )
}


const Navigation: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const { state, setState } = useContext<RKBCreateEditStateContextType>(RKBCreateEditContext)
  const q = props.router?.query as { divisionId: string, rkbId?: string, year?: string, month: string, subActivityId: string }
  const [openError, setOpenError] = useState(false)
  const [open, setOpen] = useState(false)
  const [success, setSuccess] = useState(false)
  const yearDate = (q?.year && new Date(q?.year)) as Date | undefined
  const createError = props.db.ePlantation.rkb.createStatus?.error
  const editError = props.db.ePlantation.rkb.updateStatus?.error
  const error = createError || editError
  const [stateLoading, setStateLoading] = React.useState(false)

  const setStep = (index: number) => {
    setState({
      ...state,
      stepIndex: index
    })
  }

  const handleCreateRKBHarvest = async () => {
    try {
      setTimeout(() => {
        setStateLoading(true)
      }, 2000)
      const monthDataIndex = monthList?.find((r => r.value === q?.month))?.id
      const finalValues = {
        year: _.parseInt(q?.year!),
        month: _.parseInt(monthDataIndex!),
        divisionId: q?.divisionId,
        subActivityId: q?.subActivityId,
        rkbBlock: state.step2FormValues.harvestingData,
        rkbMaterial: []
      }
      await props.dispatch.ePlantation.rkb.createRKB(finalValues).unwrap()
      setOpen(false)
      setSuccess(true)
    } catch (e) {
      setOpen(true)
      setSuccess(false)
    }
  }

  const handeEditRKBHarvest = async () => {
    try {
      setTimeout(() => {
        setStateLoading(true)
      }, 2000)
      const monthDataIndex = monthList?.find((r => r.value === q?.month))?.id
      const finalValues = {
        year: _.parseInt(q?.year!),
        month: _.parseInt(monthDataIndex!),
        divisionId: q?.divisionId,
        subActivityId: q?.subActivityId,
        rkbBlock: state.step2FormValues.harvestingData,
        rkbMaterial: []
      }
      await props.dispatch?.ePlantation?.rkb?.updateRKB({ id: q?.rkbId!, ...finalValues }).unwrap()
      setOpen(false)
      setSuccess(true)
    } catch (e) {
      setOpen(true)
      setSuccess(false)
    }
  }

  const handleSubmit = q?.rkbId ? handeEditRKBHarvest : handleCreateRKBHarvest
  const title = q?.rkbId! ? 'Ubah RKB Panen' : 'Tambah RKB Panen'

  // async function handleCreateEdit() {
  //   const monthDataIndex = monthList?.find((r => r.value === q?.month))?.id
  //   const finalValues = {
  //     year: _.parseInt(q?.year!),
  //     month: _.parseInt(monthDataIndex!),
  //     divisionId: q?.divisionId,
  //     subActivityId: q?.subActivityId,
  //     rkbBlock: state.step2FormValues.harvestingData,
  //     rkbMaterial: []
  //   }
  //   q?.rkbId ? await props.dispatch?.ePlantation?.rkb?.updateRKB({ id: q?.rkbId, ...finalValues }).unwrap()
  //     .then((res: any) => {
  //       setOpen(false)
  //       setSuccess(true)
  //     })
  //     .catch((err: any) => {
  //       setSuccess(false)
  //       setOpenError(true)
  //     })
  //     : await props.dispatch.ePlantation.rkb.createRKB(finalValues).unwrap()
  //       .then((res: any) => {
  //         setOpen(false)
  //         setSuccess(true)
  //       })
  //       .catch((err: any) => {
  //         setSuccess(false)
  //         setOpenError(true)
  //       })
  // }

  return (
    <Box sx={{ paddingRight: 18, paddingLeft: 18, marginBottom: 10 }}>
      <Grid container spacing={3} sx={{ pt: 3 }}>
        <Grid item xs={12} md={4} />
        <Grid item xs={12} md={4}>
          <LoadingButton
            variant="contained"
            color="primary"
            type='submit'
            loading={stateLoading}
            fullWidth
            onClick={async () => {
              try {
                await setOpenError(false)
                await setOpen(true)
              } catch (e) {
                setOpenError(true)
                setOpen(false)
              }
            }}
          > Simpan</LoadingButton>
        </Grid>
        <Grid item xs={12} md={4} />
      </Grid>
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          open={openError}
          title={'Periksa internet atau server anda'}
          variant={'error'}
          onClickOuterDialog={() => {
            setOpenError(false)
            props.dispatch.ePlantation.rkt.clearStateCreateRkt()
            props.dispatch.ePlantation.rkt.clearStateUpdateRkt()
          }}
          primaryButtonProps={{
            label: 'Tutup',
            onClick(): void | Promise<void> {
              setOpenError(false)
              props.dispatch.ePlantation.rkt.clearStateCreateRkt()
              props.dispatch.ePlantation.rkt.clearStateUpdateRkt()
            }
          }}
        />
        :
        <ConfirmationDialog
          open={openError}
          title={error?.message || 'Error'}
          variant={'error'}
          onClickOuterDialog={() => {
            setOpenError(false)
            props.dispatch.ePlantation.rkt.clearStateCreateRkt()
            props.dispatch.ePlantation.rkt.clearStateUpdateRkt()
          }}
          primaryButtonProps={{
            label: 'Tutup',
            onClick(): void | Promise<void> {
              setOpenError(false)
              props.dispatch.ePlantation.rkt.clearStateCreateRkt()
              props.dispatch.ePlantation.rkt.clearStateUpdateRkt()
            }
          }}
        />
      }
      <ConfirmationDialog
        disableOuterClick
        open={success}
        variant={'success'}
        title={`${title} berhasil!`}
        onClickOuterDialog={() => setSuccess(true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick(): void | Promise<void> {
            setSuccess(false)
            props?.router?.push({
              pathname: `${routes.rkb}/${q?.divisionId}/`,
              query: {
                year: q?.year,
                month: q?.month,
              }
            })
          }
        }}
      />
      <ConfirmationDialog
        disableOuterClick
        variant={'warning'}
        open={open}
        title={`Anda yakin ingin ${q?.rkbId ? "mengedit" : "menambah"} RKB?`}
        message={''}
        onClickOuterDialog={() => { setOpen(!open) }}
        primaryButtonProps={{
          label: 'Ya',
          onClick: handleSubmit
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: () => setOpen(!open)
        }}
      />
    </Box >

  )
}

const CustomInputForTableRKBForward = React.forwardRef(function CustomInput(
  props: InputUnstyledProps,
  ref: React.ForwardedRef<HTMLDivElement>,
) {
  return (
    <InputUnstyled components={{ Input: StyledInputElement }} {...props} ref={ref} />
  );
});


const HarvestingTable: React.FC<ComponentProps> = props => {
  const q = props.router?.query as { divisionId: string, year: string, month: string, rkbId: string, subActivityId: string }
  const { state, setState } = useContext<RKBCreateEditStateContextType>(RKBCreateEditContext)
  const [loading, setLoading] = useState(true)
  const [rowStates, setRowStates] = useState<RKBCreateEditStateType['step2FormData']>(state?.step2FormValues?.harvestingData || [])
  const listNormSubActivity = props.db.ePlantation.baseAndNorm?.listNormSubActivity?.data
  const handleRowInputChange = (value: any, block: any, index: number, column: 'qty' | 'janjang') => {
    const numberValue = value <= "0" ? 0 : _.toNumber(value)
    setRowStates((prevRowStates: any) => {
      const blockIds = prevRowStates?.map((r: any) => r.blockId)
      if (blockIds?.includes(block?.blockId!)) {
        return prevRowStates.map((rowState: any) => {
          if (rowState?.blockId === block.blockId) {
            return column === 'qty' ? 
            {
              ...rowState,
              ratio: block?.ratio,
              hkPerHa: block?.hkPerHa,
              hkAmmount: block?.hkAmmount,
              qty: numberValue.toString(),
              janjang:  rowState?.janjang || 0,
              bjr: (rowState?.janjang === "0" || rowState?.janjang === 0) ? numberValue?.toString() : (!rowState?.janjang || rowState?.janjang === 0 ? 0 : fixedTwoNum(_.toNumber(numberValue?.toString()) / _.toNumber(rowState?.janjang))),
              yield: (numberValue?.toString() === '' || numberValue === 0) ? 0 : fixedTwoNum(_.toNumber(numberValue)/(block?.blockArea*1000)) 
            }
            :
            {
              ...rowState,
              ratio: block?.ratio,
              hkPerHa: block?.hkPerHa,
              hkAmmount: block?.hkAmmount,
              qty: rowState?.qty || 0,
              janjang: numberValue.toString(),
              yield: rowState?.yield || 0,
              bjr: (rowState?.qty === "0" || rowState?.qty === 0) ? fixedTwoNum(0/ _.toNumber(numberValue?.toString())) : (numberValue?.toString() === '' || numberValue?.toString() === '0' ? 0 : fixedTwoNum(_.toNumber(rowState?.qty) / _.toNumber(numberValue?.toString()))),
            }
          }
          return rowState
        })
      }

      return [...prevRowStates, {
        blockId: block.blockId,
        ratio: block?.ratio,
        hkPerHa: block?.hkPerHa,
        hkAmmount: block?.hkAmmount,
        qty: numberValue.toString(),
        janjang: numberValue.toString(),
        bjr: prevRowStates?.janjang === "0" ? _.toNumber(numberValue?.toString()) : _.toNumber(numberValue?.toString()) / _.toNumber(prevRowStates?.janjang?.toString())
      }]
    })
  }

  const handleRowInputForJJChange = (value: string, block: any, index: number) => {
    const numberValue = value <= "0" ? 0 : _.toNumber(value)

    setRowStates((prevRowStates: any) => {
      const blockIds = prevRowStates?.map((r: any) => r.blockId)
      if (blockIds?.includes(block?.blockId!)) {
        return prevRowStates.map((rowState: any) => {
          if (rowState?.blockId === block.blockId) {
            return {
              ...rowState,
              ratio: block?.ratio,
              hkPerHa: block?.hkPerHa,
              hkAmmount: block?.hkAmmount,
              // qty: rowState?.qty,
              janjang: numberValue?.toString(),
              bjr: rowState?.qty === "0" ? _.toNumber(numberValue?.toString()) : _.toNumber(rowState?.qty) / _.toNumber(numberValue?.toString())
            }
          }
          return rowState
        })
      }

      return [...prevRowStates, {
        blockId: block.blockId,
        ratio: block?.ratio,
        hkPerHa: block?.hkPerHa,
        hkAmmount: block?.hkAmmount,
        // qty: prevRowStates?.qty,
        janjang: numberValue?.toString(),
        bjr: prevRowStates?.qty === "0" ? _.toNumber(numberValue?.toString()) : _.toNumber(prevRowStates?.qty) / _.toNumber(numberValue?.toString())
      }]
    })
  }



  const handleDelete = (block: any, index: number) => {
    setRowStates((prevRowStates: any) => {
      const blockIds = prevRowStates.map((r: any) => r.blockId)
      const totalHk = 0

      if (blockIds.includes(block.blockId)) {
        return prevRowStates.map((rowState: any) => {
          if (rowState?.blockId === block.blockId) {
            return {
              ...rowState,
              qty: '0',
              janjang: '0',
              bjr: '0',
              yield: '0'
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
  React.useEffect(() => {
    if (state.step2FormData) {
      setRowStates(state.step2FormData)
    }
  }, [state.step2FormData])
  useEffect(() => {
    setState({ ...state, step2FormValues: { ...state.step2FormValues, harvestingData: rowStates } })
  }, [rowStates])
  useEffect(() => {
    setState({ ...state, refreshKey: state?.refreshKey + 1 })
  }, [state.step2FormValues.harvestingData])
  useEffect(() => {
    if (state.step2FormValues.harvestingData)
      setRowStates(state.step2FormValues.harvestingData)
  }, [state.refreshKey + 1])
  React.useEffect(() => {
    setRowStates(state?.step2FormValues?.harvestingData!)
  }, [state?.step2FormValues?.harvestingData])

  return (
    <>
      <div style={{ overflow: 'auto', display: 'grid', marginLeft: 130, marginRight: 130, }}>
        {
          !loading ?
            state.step2FormValues?.harvestingData!?.length > 0 ?
              <TableContainer component={Paper}>
                <Table aria-label="caption table" size={'small'}>
                  <TableHeader />
                  <TableBody>
                    {state?.step2FormValues?.harvestingData?.map((block: any, index: any) => {
                      return (
                        <TableRow key={'block-' + block?.id + `_${index}`}>
                          <TableCell align={'center'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }} className={'whitespace-nowrap'}>
                            {block?.code || '-'}
                          </TableCell>
                          <TableCell sx={{ whiteSpace: "pre-wrap", border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }}>{
                            block?.plantingYear?.join(', ')
                          }</TableCell>
                          <TableCell align={'center'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }}>
                            {fixedIntoThreeNumbers(block?.blockArea)}
                          </TableCell>
                          <TableCell align={'center'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6', minWidth: 100, width: 150 }}>
                            {/* <CustomInputForTableRKBForward
                              aria-label='table input'
                              placeholder='...'
                              value={rowStates && rowStates[index]?.qty?.toString()}
                              onChange={(e) => {
                                const v = e.target.value as string
                                const val = v === "0" ? 0 : _.toNumber(v)
                                setRowStates((prevRowStates: any) => {
                                  const blockIds = prevRowStates?.map((r: any) => r?.blockId)
                                  if (blockIds?.includes(block?.blockId!)) {
                                    return prevRowStates.map((rowState: any) => {
                                      if (rowState?.blockId === block.blockId) {
                                        return {
                                          ...rowState,
                                          ratio: block?.ratio,
                                          hkPerHa: block?.hkPerHa,
                                          hkAmmount: block?.hkAmmount,
                                          qty: val.toString(),
                                          // @ts-ignore
                                          janjang: state?.step2FormValues?.harvestingData[index]?.janjang || "0",
                                          // @ts-ignore
                                          // bjr: _.isNaN(state?.step2FormValues?.harvestingData[index]?.bjr) ? state?.step2FormValues?.harvestingData[index]?.qty : (state?.step2FormValues?.harvestingData[index]?.janjang == '0' ? block?.qty : _.toString(fixedIntoThreeNumbers(_.toNumber(block?.qty) / _.toNumber(state?.step2FormValues?.harvestingData[index]?.janjang)))),
                                          bjr: (state?.step2FormValues?.harvestingData[index]?.janjang == '0' ? block?.qty : _.toString((_.toNumber("10")))),
                                          // @ts-ignore
                                          yield: (_.toString((_.toNumber(state?.step2FormValues?.harvestingData[index]?.qty)) * 1000 / block?.hkPerHa))
                                          // yield: '10',
                                        }
                                      }
                                      return rowState
                                    })
                                  }
                                  return [...prevRowStates, {
                                    blockId: block?.blockId,
                                    ratio: block?.ratio,
                                    hkPerHa: block?.hkPerHa,
                                    hkAmmount: block?.hkAmmount,
                                    // @ts-ignore
                                    janjang: state?.step2FormValues?.harvestingData[index]?.janjang || "0",
                                    qty: val.toString(),
                                    // @ts-ignore
                                    bjr: _.isNaN(state?.step2FormValues?.harvestingData[index]?.bjr) ? state?.step2FormValues?.harvestingData[index]?.qty : (state?.step2FormValues?.harvestingData[index]?.janjang == '0' ? block?.qty : _.toString(fixedIntoThreeNumbers(_.toNumber(block?.qty) / _.toNumber(state?.step2FormValues?.harvestingData[index]?.janjang)))),
                                    //  @ts-ignore
                                    yield: (block?.hkPerHa === 0 ? '0' : _.toString((_.toNumber(state?.step2FormValues?.harvestingData[index]?.qty)) * 1000 / block?.hkPerHa))
                                  }]
                                })
                              }}
                              onBlur={(e: React.FocusEvent<HTMLInputElement>) => {
                                const v = e.target.value as string
                                const val = v === "0" ? 0 : _.toNumber(v)
                                setRowStates((prevRowStates: any) => {
                                  const blockIds = prevRowStates?.map((r: any) => r?.blockId)
                                  if (blockIds?.includes(block?.blockId!)) {
                                    return prevRowStates.map((rowState: any) => {
                                      if (rowState?.blockId === block.blockId) {
                                        return {
                                          ...rowState,
                                          ratio: block?.ratio,
                                          hkPerHa: block?.hkPerHa,
                                          hkAmmount: block?.hkAmmount,
                                          // @ts-ignore
                                          janjang: state?.step2FormValues?.harvestingData[index]?.janjang || "0",
                                          qty: val.toString() || "0",
                                          // @ts-ignore
                                          bjr: _.isNaN(state?.step2FormValues?.harvestingData[index]?.bjr) ? state?.step2FormValues?.harvestingData[index]?.qty : (state?.step2FormValues?.harvestingData[index]?.janjang === '0' ? block?.qty : _.toString(fixedIntoThreeNumbers(_.toNumber(block?.qty) / _.toNumber(state?.step2FormValues?.harvestingData[index]?.janjang)))),
                                          //  @ts-ignore
                                          yield: (block?.hkPerHa === 0 ? '0' : _.toString((_.toNumber(state?.step2FormValues?.harvestingData[index]?.qty)) * 1000 / block?.hkPerHa))
                                        }
                                      }
                                      return rowState
                                    })
                                  }
                                  return [...prevRowStates, {
                                    blockId: block?.blockId,
                                    ratio: block?.ratio,
                                    hkPerHa: block?.hkPerHa,
                                    hkAmmount: block?.hkAmmount,
                                    // @ts-ignore
                                    janjang: state?.step2FormValues?.harvestingData[index]?.janjang || "0",
                                    qty: val.toString() || "0",
                                    // @ts-ignore
                                    bjr: _.isNaN(state?.step2FormValues?.harvestingData[index]?.bjr) ? state?.step2FormValues?.harvestingData[index]?.qty : (state?.step2FormValues?.harvestingData[index]?.janjang === '0' ? block?.qty : _.toString(fixedIntoThreeNumbers(_.toNumber(block?.qty) / _.toNumber(state?.step2FormValues?.harvestingData[index]?.janjang)))),
                                    //  @ts-ignore
                                    yield: (block?.hkPerHa === 0 ? '0' : _.toString((_.toNumber(state?.step2FormValues?.harvestingData[index]?.qty)) * 1000 / block?.hkPerHa))
                                  }]
                                })
                              }}
                              // @ts-ignore
                              onWheel={event => event.target.blur()}
                            /> */}
                            <CustomInputForTable 
                              onInputChange={(value) => handleRowInputChange(value, block, index, 'qty')}
                              value={rowStates && rowStates[index]?.qty?.toString()}
                              placeholder={'eg. 0'}
                              type={'number'}
                            />
                          </TableCell>
                          <TableCell align={'center'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6', minWidth: 100, width: 150 }}>
                            {/* <CustomInputForTableRKB
                              onInputChange={({ janjang }) => handleRowInputChange(janjang, block, index)}
                              placeholder={'eg.0'}
                              type={'number'}
                              name="janjang"
                              value={rowStates && rowStates[index]?.janjang?.toString()}
                            /> */}
                            {/* <CustomInputForTableRKBForward
                              aria-label='table input'
                              placeholder='...'
                              value={rowStates && rowStates[index]?.janjang?.toString()}
                              onChange={(e) => {
                                const v = e.target.value as string
                                const val = v === "0" ? 0 : _.toNumber(v)
                                setRowStates((prevRowStates: any) => {
                                  const blockIds = prevRowStates?.map((r: any) => r?.blockId)
                                  if (blockIds?.includes(block?.blockId!)) {
                                    return prevRowStates.map((rowState: any) => {
                                      if (rowState?.blockId === block.blockId) {
                                        return {
                                          ...rowState,
                                          ratio: block?.ratio,
                                          hkPerHa: block?.hkPerHa,
                                          hkAmmount: block?.hkAmmount,
                                          // @ts-ignore
                                          qty: state?.step2FormValues?.harvestingData[index]?.qty || "0",
                                          janjang: val.toString(),
                                          // @ts-ignore
                                          bjr: _.isNaN(state?.step2FormValues?.harvestingData[index]?.bjr) ? block?.qty : (block?.janjang === '0' ? block?.qty : _.toString(fixedIntoThreeNumbers(_.toNumber(block?.qty) / _.toNumber(block?.janjang))))
                                        }
                                      }
                                      return rowState
                                    })
                                  }
                                  return [...prevRowStates, {
                                    blockId: block?.blockId,
                                    ratio: block?.ratio,
                                    hkPerHa: block?.hkPerHa,
                                    hkAmmount: block?.hkAmmount,
                                    // @ts-ignore
                                    qty: state?.step2FormValues?.harvestingData[index]?.qty || "0",
                                    janjang: val.toString(),
                                    // @ts-ignore
                                    bjr: _.isNaN(state?.step2FormValues?.harvestingData[index]?.bjr) ? block?.qty : (block?.janjang === '0' ? block?.qty : _.toString(fixedIntoThreeNumbers(_.toNumber(block?.qty) / _.toNumber(block?.janjang))))
                                  }]
                                })
                              }}
                              onBlur={(e: React.FocusEvent<HTMLInputElement>) => {
                                const v = e.target.value as string
                                const val = v === "0" ? 0 : _.toNumber(v)
                                setRowStates((prevRowStates: any) => {
                                  const blockIds = prevRowStates?.map((r: any) => r?.blockId)
                                  if (blockIds?.includes(block?.blockId!)) {
                                    return prevRowStates.map((rowState: any) => {
                                      if (rowState?.blockId === block.blockId) {
                                        return {
                                          ...rowState,
                                          ratio: block?.ratio,
                                          hkPerHa: block?.hkPerHa,
                                          hkAmmount: block?.hkAmmount,
                                          // @ts-ignore
                                          qty: state?.step2FormValues?.harvestingData[index]?.qty || "0",
                                          janjang: val.toString(),
                                          // @ts-ignore
                                          bjr: _.isNaN(state?.step2FormValues?.harvestingData[index]?.bjr) ? block?.qty : (block?.janjang === '0' ? block?.qty : _.toString(fixedIntoThreeNumbers(_.toNumber(block?.qty) / _.toNumber(block?.janjang)))),
                                        }
                                      }
                                      return rowState
                                    })
                                  }
                                  return [...prevRowStates, {
                                    blockId: block?.blockId,
                                    ratio: block?.ratio,
                                    hkPerHa: block?.hkPerHa,
                                    hkAmmount: block?.hkAmmount,
                                    // @ts-ignore
                                    qty: state?.step2FormValues?.harvestingData[index]?.qty || "0",
                                    janjang: val.toString(),
                                    // @ts-ignore
                                    bjr: _.isNaN(state?.step2FormValues?.harvestingData[index]?.bjr) ? block?.qty : (block?.janjang === '0' ? block?.qty : _.toString(fixedIntoThreeNumbers(_.toNumber(block?.qty) / _.toNumber(block?.janjang)))),
                                  }]
                                })
                              }}
                              // @ts-ignore
                              onWheel={event => event.target.blur()}
                            /> */}
                             <CustomInputForTable 
                              onInputChange={(value) => handleRowInputChange(value, block, index, 'janjang')}
                              value={rowStates && rowStates[index]?.janjang?.toString()}
                              placeholder={'eg. 0'}
                              type={'number'}
                            />
                          </TableCell>
                          <TableCell align={'center'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }}>
                            {block?.bjr}
                          </TableCell>
                          <TableCell align={'center'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }}>
                            {block?.yield}
                          </TableCell>
                          <TableCell align={'center'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }}>
                            {fixedIntoThreeNumbers(block?.hkPerHa)}
                          </TableCell>
                          <TableCell align={'center'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }}>
                            {fixedIntoThreeNumbers(block?.hkAmmount)}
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
              <div>
                <div style={{
                  textAlign: "center",
                  fontSize: 20,
                  fontWeight: 'bold',
                  margin: '20px 0'
                }}
                >Divisi tidak memiliki daftar blok</div>
              </div>
            :
            <div style={{ textAlign: "center", minHeight: 100 }}>
              <CircularProgress />
              <div>
                Loading...
              </div>
            </div>
        }
      </div>
      <Navigation {...props} />
    </>
  )
}

export default HarvestingTable