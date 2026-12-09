/* eslint-disable new-cap */
import React, { useContext, useEffect, useState } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import Container from '@mui/material/Container'
import Summary from '@presentation/screens/app/schedule/rkb/_components/create-edit-page/_summary'
import {
  RKBCreateEditContext, RKBCreateEditStateContextType, RKBCreateEditStateType
} from '@presentation/screens/app/schedule/rkb/_components/create-edit-page/context'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import { useBlockList } from '@domain/redux/e-plantation/block/hook'
import SelectBox from '@components/select-box'
import { CreateFormType, OptionProps } from '@app/model/Base'
import Stack from '@mui/material/Stack'
import Chip from '@mui/material/Chip'
import Paper from '@mui/material/Paper'
import TableContainer from '@mui/material/TableContainer'
import Table from '@mui/material/Table'
import TableHead from '@mui/material/TableHead'
import TableCell from '@mui/material/TableCell'
import TableBody from '@mui/material/TableBody'
import TableRow from '@mui/material/TableRow'
import CustomInputForTable from '@presentation/screens/app/schedule/rkt/rkt/_components/CustomInputForTable'
import * as _ from 'lodash'
import { RktFormType } from '@app/model/Rkt'
import { roles } from 'aria-query'
import routes from '@presentation/Routes'
import MainDialog from '@components/main-dialog'
import { BlockType } from '@app/model/Block'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import { monthList, fixedIntoThreeNumbers } from '@app/presentation/utils/data'
import { makeStyles } from '@mui/styles'
import CircularProgress from '@mui/material/CircularProgress'


const useStyles = makeStyles(() => ({
  chip: {
    "& .MuiChip-deleteIcon": {
      color: "white"
    },
    "& .MuiChip-label": {
      background: "#24272",
      color: "white",

    },
    "&:hover": {
      "& .MuiChip-deleteIcon": {
        background: "#24272",
        color: "black"
      },
      "& .MuiChip-label": {
        color: "black"
      }
    }
  }
}));

const Navigation: React.FC<ComponentProps & { setLoading?: Boolean }> = props => {
  const { state, setState } = useContext<RKBCreateEditStateContextType>(RKBCreateEditContext)
  const q = props.router?.query as { divisionId: string, rkbId?: string, year?: string, month: string, subActivityId: string }
  const [openError, setOpenError] = useState(false)
  const [open, setOpenDialog] = useState(false)
  const [success, setSuccess] = useState(false)
  const yearDate = (q?.year && new Date(q?.year)) as Date | undefined
  const createError = props.db.ePlantation.rkt.createStatus?.error
  const editError = props.db.ePlantation.rkt.updateStatus?.error
  const error = createError || editError

  const setStep = (index: number) => {
    setState({
      ...state,
      stepIndex: index
    })
  }
  async function handleCreateEdit() {
    const monthDataIndex = monthList?.find((r => r.value === q?.month))?.id
    const materialListValue = state?.step2FormValues?.takeCaringData?.map((r: any, i: any) => {
      const cont: any = {}
      cont.blockId = r?.blockId;
      cont.materials = state.step3FormValues[i]?.rkbMaterials
      return cont
    })
    const finalValues = {
      year: _.parseInt(q?.year!),
      month: _.parseInt(monthDataIndex!),
      divisionId: q?.divisionId,
      subActivityId: q?.subActivityId,
      rkbBlock: state.step2FormValues.takeCaringData,
      rkbMaterial: state?.step3FormData?.length > 0 ? materialListValue : []
    }
    q?.rkbId ? await props.dispatch?.ePlantation?.rkb?.updateRKB({ id: q?.rkbId, ...finalValues }).unwrap()
      .then((res: any) => {
        setSuccess(true)
        setOpenDialog(false)
      })
      .catch((err: any) => {
        setSuccess(false)
        setOpenError(true)
      })
      : await props.dispatch.ePlantation.rkb.createRKB(finalValues).unwrap()
        .then((res: any) => {
          setSuccess(true)
          setOpenDialog(false)
        })
        .catch((err: any) => {
          setSuccess(false)
          setOpenError(true)
        })
  }
  return (
    <Box sx={{ paddingRight: 18, paddingLeft: 18, marginBottom: 10 }}>
      <Grid container spacing={3} sx={{ pt: 3 }}>
        <Grid item xs={12} md={6}>
          <Button
            variant="contained" color="secondary" type='submit' sx={{ width: '100%' }}
            onClick={() => {
              setStep(0)
            }}
          >Sebelumnya</Button>
        </Grid>
        <Grid item xs={12} md={6}>
          <Button
            variant="contained" color="primary" type='submit' sx={{ width: '100%' }}
            // disabled={state?.step3FormData?.length > 0 ? false : true}
            onClick={() => {
              setOpenDialog(true)
            }}
          >Simpan</Button>
        </Grid>
      </Grid>
      <ConfirmationDialog
        open={openError}
        title={error?.message || 'Error'}
        message={error?.message || ''}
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
      <ConfirmationDialog
        disableOuterClick
        open={success}
        variant={'success'}
        title={`${q?.rkbId ? "Ubah RKB berhasil!" : "Tambah RKB ubah RKB berhasil!"}`}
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
        title={`Anda yakin ${q?.rkbId ? "akan mengubah" : "menambah"} RKB?`}
        message={''}
        onClickOuterDialog={() => { setOpenDialog(!open) }}
        primaryButtonProps={{
          label: 'Ya',
          onClick: handleCreateEdit
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: () => setOpenDialog(!open)
        }}
      />
    </Box >

  )
}

const MaterialSelectInput: React.FC<ComponentProps> = props => {
  const { state, setState } = useContext<RKBCreateEditStateContextType>(RKBCreateEditContext)
  const [activeMaterial, setActiveMaterial] = useState('')

  const norm = props?.db?.ePlantation?.baseAndNorm?.listNormMaterial?.data
  const materialOptions: OptionProps[] = (norm?.material || []).map(m => ({
    id: m?.rawMaterial?.id || '',
    value: m?.rawMaterial?.id || '',
    displayValue: m?.rawMaterial?.name || '',
    unit: m?.rawMaterial?.uom?.name || ''
  }))
  return (
    <>
      <div className={'flex'} style={{ paddingLeft: '115px' }}>
        <SelectBox
          id={'material-select-input'}
          required
          label={'Material'}
          placeholder={'Pilih Material'}
          value={activeMaterial}
          onChange={(e) => {
            const materialId = e.target.value as string
            setActiveMaterial(materialId)
          }}
          options={materialOptions}
        />
        <div className={'flex flex-col justify-end py-1 ml-4'}>
          <Button
            disabled={!activeMaterial}
            className={'whitespace-nowrap'}
            onClick={() => {
              const optionProps = materialOptions.find(m => m.id === activeMaterial)
              const selectedMaterialIds = (state?.step3FormData || []).map(m => m?.rawMaterialId)
              if (!selectedMaterialIds.includes(activeMaterial) && optionProps) {
                // @ts-ignore
                setState((prevState: RKBCreateEditStateType): RKBCreateEditStateType => {
                  const prevMaterials = prevState?.step3FormData || []
                  return {
                    ...prevState,
                    step3FormData: [...prevMaterials, {
                      rawMaterialId: activeMaterial,
                      rawMaterialName: optionProps?.displayValue,
                    }],
                    step3FormValues: state?.step3FormValues?.map((row: any) => {
                      const cont: any = {}
                      cont.blockId = row?.blockId;
                      cont.code = row?.code;
                      cont.plantingYear = row?.plantingYear;
                      cont.blockArea = row?.blockArea;
                      cont.hkAmmount = row?.hkAmmount || 0;
                      cont.qty = row?.qty;
                      cont.ratio = row?.ratio;
                      cont.hkPerHa = row?.hkPerHa || 0;
                      cont.rkbMaterials = row?.rkbMaterials === undefined ?
                        [
                          {
                            rawMaterialId: activeMaterial,
                            // @ts-ignore
                            rawMaterialName: optionProps?.displayValue,
                            qty: 0
                          }
                        ]
                        : [...row?.rkbMaterials, {
                          rawMaterialId: activeMaterial,
                          // @ts-ignore
                          rawMaterialName: optionProps?.displayValue,
                          qty: 0
                        }]
                      return cont
                    })
                  }
                })
              }
            }}
          >Tambah Material</Button>
        </div>
      </div>
    </>
  )
}

const MaterialTable: React.FC<ComponentProps> = props => {
  const c = useStyles();
  const q = props.router?.query as { divisionId: string, rkbId?: string, year?: string, month: string, subActivityId: string }
  const { state, setState } = useContext<RKBCreateEditStateContextType>(RKBCreateEditContext)
  const [activeTab, setActiveTab] = useState(0)
  const [chipSelect, setChipSelect] = useState(0)
  const [loading, setLoading] = useState(true)
  const [openState, setOpenState] = useState(false)
  const blockList = useBlockList({ division: state.step1FormData?.divisionId })
  const [rowStates, setRowStates] = useState<RKBCreateEditStateType['step3FormValues']>(state?.step3FormValues || [])
  const listNormSubActivity = props.db.ePlantation.baseAndNorm?.listNormSubActivity?.data
  const activity = listNormSubActivity?.activity?.find(r => r?.subActivity?.id === q?.subActivityId)
  const listNormMaterial = props.db.ePlantation.baseAndNorm?.listNormMaterial?.data
  const rawMaterialsData = listNormMaterial?.material?.map(r => r?.rawMaterial) || []
  const rotation = activity?.rotation || 0
  const rawMaterialsState = state.step3FormData || []
  const step3FormValues = state.step3FormValues || []
  const step2formData = state.step2FormData || []
  const handleRowInputChange = (value: string, block: any, rawMaterialSelected: any, index: number, iMaterial: number) => {
    const numberValue = value <= "0" ? 0 : _.toNumber(value)
    setRowStates((prevRowStates) => {
      const blockIds = prevRowStates.map(r => r.blockId)
      // const rawMaterialState = state?.step3FormData
      //   const totalMaterialData = rawMaterialState?.map((raw, ind) => {
      //     // if (raw.rawMaterialId === rawMaterialSelected?.rawMaterialId) {
      //     const cont: any = {};
      //     cont.rawMaterialId = raw?.rawMaterialId;
      //     cont.rawMaterialName = raw?.name;
      //     cont.qty = raw?.rawMaterialId === rawMaterialSelected?.rawMaterialId ? numberValue?.toString() : state?.step3FormValues[index]?.rkbMaterials[ind]?.qty || 0
      //     return cont;
      //     // }
      //   })
      // Update current values
      if (blockIds.includes(block.blockId)) {
        return prevRowStates.map(rowState => {
          if (rowState?.blockId === block.blockId) {
            return {
              ...rowState,
              // rkbMaterials: totalMaterialData,
              // qty: numberValue.toString()
              rkbMaterials: rowState?.rkbMaterials?.map((raw: any, ind: any) => {
                // if (raw.rawMaterialId === rawMaterialSelected?.rawMaterialId) {
                const cont: any = {};
                cont.rawMaterialId = raw?.rawMaterialId;
                cont.rawMaterialName = raw?.rawMaterialName;
                cont.qty = raw?.rawMaterialId === rawMaterialSelected?.rawMaterialId ? numberValue?.toString() : state?.step3FormValues[index]?.rkbMaterials[ind]?.qty || 0
                return cont;
                // }
              })
            }
          }
          return rowState
        })
      }

      // Init current value
      return [...prevRowStates,
        //   {
        //   blockId: block.blockId,
        //   // rkbMaterials: totalMaterialData,
        //   qty: numberValue.toString()
        // }
      ]
    })
  }

  function TableHeadMaterial() {
    let response: any = [];
    state?.step3FormValues?.map((r: any, i: any) => {
      const res = r?.rkbMaterials?.length
      if (response?.length === 0) {
        response = state?.step3FormData
        return response
      } else {
        response = res > response?.length ? r?.rkbMaterials : response
        return response
      }
    })

    const mapping = response?.length > 0 && response?.map((r: any, i: any) => (
      <>
        <TableCell key={r.rawMaterialId + "headNameMaterial" + i + "title"} align={'center'} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }}>Material {i + 1}</TableCell>
        <TableCell key={r.rawMaterialId + "headNameMaterial" + i + "titlePlus"} align={'center'} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }}>Jumlah Material {i + 1}</TableCell>
      </>
    ))
    return mapping
  }

  const numberOfLengTable = state?.step3FormValues?.map((e) => e?.rkbMaterials?.length)
  const TableMaterialHeaders = (numLength: number[]) => {
    const temp = []
    let tempNumber = 0;
    for (let i = 0; i < numLength?.length; i++) {
      if (numLength[i] > tempNumber) {
        tempNumber = numLength[i];
      }
    }
    if (tempNumber > 0) {
      for (let i = 0; i < tempNumber; i++) {
        const tempObj = {
          material: `Material ${i + 1}`,
          totalMaterial: `Jumlah Material ${i + 1}`,
        }
        temp.push(tempObj)
      }
    }
    return temp
  }
  const headerName = TableMaterialHeaders(numberOfLengTable)

  const materialBodys = (numLength: number[], row: any) => {
    const temp = []
    let tempNum = 0;
    for (let i = 0; i < numLength?.length; i++) {
      if (numLength[i] > tempNum) {
        tempNum = numLength[i]
      }
    }

    if (tempNum > 0) {
      for (let i = 0; i < tempNum; i++) {
        const tempObj = (
          <React.Fragment key={i}>
            <TableCell align={'center'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }} className={'whitespace-nowrap'}>{row[i]?.rawMaterial?.name || '-'}</TableCell>
            <TableCell align={'center'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }} className={'whitespace-nowrap'}>{row[i]?.qty || '-'}</TableCell>
          </React.Fragment>
        )
        temp.push(tempObj)
      }
    }
    return temp
  }

  const TableHeader = (props: { unit: string }) => {
    return (
      <TableHead>
        <TableCell align={'center'} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Blok</TableCell>
        <TableCell align={'center'} rowSpan={2} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Tahun Tanam</TableCell>
        <TableCell align={'center'} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Luas Blok</TableCell>
        {headerName.map((e, index) => {
          <React.Fragment key={index}>
            <TableCell align={'center'} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>{e.material}</TableCell>
            <TableCell align={'center'} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>{e.totalMaterial}</TableCell>
          </React.Fragment>
        })}
      </TableHead>
    )
  }

  React.useEffect(() => {
    if (state.step3FormValues) {
      setRowStates(state.step3FormValues)
    }
  }, [state.step3FormValues])
  useEffect(() => {
    setTimeout(() => {
      if (state?.stepIndex === 1) {
        setLoading(false)
      }
    }, 1500)
  }, [state?.stepIndex])
  useEffect(() => {
    setState({ ...state, step3FormValues: rowStates })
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
      <Grid container spacing={1}>
        <Grid item xs={5}>
          <MaterialSelectInput {...props} />
        </Grid>
      </Grid>
      <Stack direction={'row'} spacing={1} className={'mt-2'} style={{ marginLeft: '115px' }}>
        {rawMaterialsState.map((material, index) => {
          const thisRawMaterialData = rawMaterialsData.find(m => m?.id === material?.rawMaterialId)
          const step1 = state?.step3FormValues?.filter((r: any) => r?.rkbMaterials)?.map((r: any) => {
            return r?.rkbMaterials?.map((res: any) => res)
          })
          const handleClickDelete = () => {
            const filteredMaterials = rawMaterialsState.filter((m, filterIndex) => chipSelect !== filterIndex)
            // @ts-ignore
            setState((state: RKBCreateEditStateType): RKBCreateEditStateType => {
              return {
                ...state,
                step3FormData: filteredMaterials,
                step3FormValues: state?.step3FormValues?.map((row: any) => {
                  const cont: any = {}
                  cont.blockId = row?.blockId;
                  cont.code = row?.code;
                  cont.plantingYear = row?.plantingYear;
                  cont.blockArea = row?.blockArea;
                  cont.hkAmmount = row?.hkAmmount || 0;
                  cont.qty = row?.qty;
                  cont.ratio = row?.ratio;
                  cont.hkPerHa = row?.hkPerHa || 0;
                  cont.rkbMaterials = row?.rkbMaterials?.filter((res: any, ind: any) => ind !== chipSelect)?.map((resp: any) => {
                    const container: any = {}
                    container.rawMaterialId = resp?.rawMaterialId;
                    container.rawMaterialName = resp?.rawMaterialName;
                    container.qty = resp?.qty
                    return container
                  })
                  return cont
                })
              }
            })
            setOpenState(false)
          }
          return (
            <>
              <Chip
                key={`${material?.rawMaterialId}-${index}`}
                className={c.chip}
                label={thisRawMaterialData && thisRawMaterialData?.name}
                variant="outlined"
                sx={{ background: "#24272B" }}
                onClick={(e) => {
                  setActiveTab(index)
                }}
                onDelete={(e) => {
                  setChipSelect(index)
                  setOpenState(true)
                }}
              />
              <ConfirmationDialog
                open={openState}
                title={'Anda yakin akan menghapus Material?'}
                message={'Material akan dihapus di semua blok'}
                onClickOuterDialog={() => setOpenState(true)}
                variant={'warning'}
                primaryButtonProps={{
                  label: 'Hapus',
                  onClick: () => handleClickDelete()
                }}
                secondaryButtonProps={{
                  label: 'Batal',
                  onClick: () => setOpenState(false)
                }}
              />
            </>

          )
        })}
      </Stack>
      <div style={{ overflow: 'auto', display: "grid", marginLeft: '130px', marginRight: '130px' }}>
        <TableContainer component={Paper} sx={{ marginTop: 2 }}>
          <Table aria-label="caption table" size={'small'}>
            <TableHead>
              <TableRow>
                <TableCell align={'center'} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Blok</TableCell>
                <TableCell align={'center'} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Tahun Tanam</TableCell>
                <TableCell align={'center'} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Luas Blok</TableCell>
                {
                  headerName?.map((e, index) => {
                    return (
                      <React.Fragment key={index}>
                        <TableCell align={'center'} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>{e?.material}</TableCell>
                        <TableCell align={'center'} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>{e?.totalMaterial}</TableCell>
                      </React.Fragment>
                    )
                  })
                }
              </TableRow>
            </TableHead>
            <TableBody>
              {
                step3FormValues?.length > 0 && step3FormValues?.map((block, blockIndex) => {
                  return (
                    <TableRow key={'block-' + block.id + `_${blockIndex}`}>
                      <TableCell align={'center'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }} className={'whitespace-nowrap'}>
                        {block?.code || '-'}
                      </TableCell>
                      <TableCell sx={{ whiteSpace: "pre-wrap", border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }}>{
                        block?.plantingYear?.join(', ')
                      }</TableCell>
                      <TableCell align={'center'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }} className={'whitespace-nowrap'}>
                        {(block?.blockArea === null || block?.blockArea === undefined) ? block?.blockArea : fixedIntoThreeNumbers(block?.blockArea)}
                      </TableCell>
                      {
                        block?.rkbMaterials?.map((e: any, index: any) => {
                          return (
                            <React.Fragment key={index}>
                              <TableCell align={'center'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }} className={'whitespace-nowrap'}>{e?.rawMaterialName}</TableCell>
                              <TableCell align={'center'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }} className={'whitespace-nowrap'}>
                                <CustomInputForTable
                                  onInputChange={(value) => handleRowInputChange(value, block, e, blockIndex, index)}
                                  value={e && e?.qty || '0'}
                                  placeholder={'eg. 0'}
                                  type={'number'}
                                />
                              </TableCell>
                            </React.Fragment>
                          )
                        })
                      }
                    </TableRow>
                  )
                })
              }
            </TableBody>
          </Table>
        </TableContainer>
      </div>
      <Navigation
        {...props}
        setLoading={true}
      />
    </>
  )
}

const Materials: React.FC<ComponentProps> = props => {
  return (
    <Container maxWidth={false} className={`mb8 ${props.className}`}>
      <Summary {...props} />
      <MaterialTable {...props} />
    </Container>
  )
}

export default Materials