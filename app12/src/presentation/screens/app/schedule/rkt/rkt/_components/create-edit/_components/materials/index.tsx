import React, { useContext, useState } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import Container from '@mui/material/Container'
import Summary from '@presentation/screens/app/schedule/rkt/rkt/_components/create-edit/_components/_Summary'
import {
  RKTCreateEditContext, RKTCreateEditStateContextType, RKTCreateEditStateType
} from '@presentation/screens/app/schedule/rkt/rkt/_components/create-edit/context'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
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
import parseInt from 'lodash/parseInt'
import { RktFormType } from '@app/model/Rkt'
import routes from '@presentation/Routes'
import ConfirmationDialog from '@components/confirmation-dialog'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const Navigation: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const { state, setState } = useContext<RKTCreateEditStateContextType>(RKTCreateEditContext)
  const q = props.router?.query as { organizationId: string, rktId?: string, year?: string }
  const [openError, setOpenError] = useState(false)
  const yearDate = (q?.year && new Date(q?.year)) as Date | undefined
  const createError = props.db.ePlantation.rkt.createStatus?.error
  const [open, setOpenDialog] = useState(false)
  const [success, setSuccess] = useState(false)
  const editError = props.db.ePlantation.rkt.updateStatus?.error
  const error = createError || editError

  const setStep = (index: number) => {
    setState({
      ...state,
      stepIndex: index
    })
  }
  async function handleCreateEdit() {
    const formData = {
      year: state?.step1FormData?.year,
      organizationId: state?.step1FormData?.organizationId,
      divisionId: state?.step1FormData?.divisionId,
      subActivityId: state?.step1FormData?.subActivityId,
      physicalVolume: state?.step2FormData,
      worker: state?.step3FormData,
      material: state?.step4FormData,
    } as CreateFormType<RktFormType>

    q?.rktId ?
      await props.dispatch.ePlantation.rkt.updateRkt({ id: q?.rktId!, ...formData }).unwrap()?.then((res) => {
        // Clear localStorage after successful update
        const storageKey = `rkt_step2_${state.step1FormData?.divisionId}_${state.step1FormData?.subActivityId}`
        localStorage.removeItem(storageKey)
        
        setSuccess(true)
        setOpenDialog(false)
      }).catch((err) => {
        setSuccess(false)
        setOpenError(true)
      })
      :
      await props.dispatch.ePlantation.rkt.createRkt(formData).unwrap()?.then((res) => {
        // Clear localStorage after successful create
        const storageKey = `rkt_step2_${state.step1FormData?.divisionId}_${state.step1FormData?.subActivityId}`
        localStorage.removeItem(storageKey)
        
        setSuccess(true)
        setOpenDialog(false)
      }).catch((err) => {
        setSuccess(false)
        setOpenError(true)
      })

  }
  return (
    <Box sx={{ paddingRight: 18, paddingLeft: 18 }}>
      <Grid container spacing={3} sx={{ pt: 3 }}>
        <Grid item xs={12} md={6}>
          <Button
            variant="contained" color="secondary" type='submit' sx={{ width: '100%' }}
            onClick={() => setStep(2)}
          >Sebelumnya</Button>
        </Grid>
        <Grid item xs={12} md={6}>
          <Button
            variant="contained" color="primary" type='submit' sx={{ width: '100%' }}
            onClick={() => setOpenDialog(true)}
          >Simpan</Button>
        </Grid>
      </Grid>
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          open={openError}
          title={'Periksa internet atau server anda'}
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
        :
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
      }
      <ConfirmationDialog
        disableOuterClick
        open={success}
        variant={'success'}
        title={`${q?.rktId ? "Ubah RKT berhasil!" : "Tambah RKT berhasil!"}`}
        onClickOuterDialog={() => setSuccess(true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick(): void | Promise<void> {
            setSuccess(false)
            props?.router?.push({
              pathname: `${routes.rkt}/${q?.organizationId}/`,
              query: {
                year: q?.year,
                status: "draft"
              }
            })
          }
        }}
      />
      <ConfirmationDialog
        disableOuterClick
        variant={'warning'}
        open={open}
        title={`Anda yakin akan ${q?.rktId ? "merubah" : "menambah"} RKT?`}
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
    </Box>

  )
}

const MaterialSelectInput: React.FC<ComponentProps> = props => {
  const { state, setState } = useContext<RKTCreateEditStateContextType>(RKTCreateEditContext)
  const [activeMaterial, setActiveMaterial] = useState('')
  const blockList = props?.db?.ePlantation?.block?.blocksList?.data

  const norm = props.db.ePlantation.baseAndNorm.listNormMaterial?.data
  const materialOptions: OptionProps[] = (norm?.material || []).map(m => ({
    id: m?.rawMaterial?.id || '',
    value: m?.rawMaterial?.id || '',
    displayValue: m?.rawMaterial?.name || '',
    unit: m?.rawMaterial?.uom?.name || ''
  }))

  return (
    <>
      <div className={'flex'}>
        <SelectBox
          id={'material-select-input'}
          // required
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
              const selectedMaterialIds = (state?.step4FormData || []).map(m => m?.rawMaterialId)
              if (!selectedMaterialIds.includes(activeMaterial) && optionProps) {
                // @ts-ignore
                setState((prevState: RKTCreateEditStateType): RKTCreateEditStateType => {
                  const prevMaterials = prevState?.step4FormData || []
                  return {
                    ...prevState,
                    step4FormData: [...prevMaterials, {
                      rawMaterialId: activeMaterial,
                      dataMaterial: state.step2FormData.map(blockRow => {
                        const dataEveryMonth = (blockRow?.dataEveryMonth || [])
                        const thisBlock = blockList?.find(b => b?.id === blockRow?.blockId)
                        return {
                          blockId: blockRow.blockId,
                          rotation: blockRow.rotation,
                          qty: dataEveryMonth
                            .filter(b => b?.qty)
                            .length,
                          dataEveryMonth: dataEveryMonth.map((m, i) => {
                            return {
                              month: m?.month,
                              qty: 0,
                            }
                          })
                        }
                      })
                    }],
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

const __MONTHS__ = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const TableHeader = (props: { unit: string }) => {
  return (
    <TableHead sx={{ whiteSpace: 'nowrap' }}>
      <TableCell align={'left'} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Blok</TableCell>
      <TableCell align={'left'} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Luas Blok (Ha)</TableCell>
      <TableCell align={'center'} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Unit / Ha</TableCell>
      <TableCell align={'center'} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Rotasi</TableCell>
      <TableCell align={'center'} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Total Material</TableCell>
      {__MONTHS__.map(m => (
        <TableCell key={m} align={'center'} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }}>{m} ({props?.unit || ''})</TableCell>
      ))}
    </TableHead>
  )
}

const MaterialTable: React.FC<ComponentProps> = props => {
  const { state, setState } = useContext<RKTCreateEditStateContextType>(RKTCreateEditContext)
  const [activeTab, setActiveTab] = useState(0)
  // const blockList = useBlockList({ division: state.step1FormData?.divisionId })
  const blockList = props?.db?.ePlantation?.block?.blocksList?.data
  const norm = props.db.ePlantation.rkt.detailNormaStatus?.data
  const rawMaterialsData = (norm?.activity?.material || []).map(r => r?.rawMaterial) || []
  const activity = (norm?.activity?.activity || []).find(a => a?.subActivity?.id === state.step1FormData?.subActivityId)
  const rotation = activity?.rotation || 0
  const rawMaterialsState = state.step4FormData || []
  const step2formData = state.step2FormData || []

  return (
    <>
      <Grid container spacing={1}>
        <Grid item xs={5}>
          <MaterialSelectInput {...props} />
        </Grid>
      </Grid>
      <Stack direction={'row'} spacing={1} className={'my-5'}>
        {rawMaterialsState.map((material, index) => {
          const thisRawMaterialData = rawMaterialsData.find(m => m?.id === material?.rawMaterialId)
          return (
            <Chip
              key={`${material?.rawMaterialId}-${index}`}
              label={thisRawMaterialData && thisRawMaterialData?.name}
              variant={activeTab === index ? 'filled' : 'outlined'}
              onClick={(e) => {
                setActiveTab(index)
              }}
              onDelete={(e) => {
                const filteredMaterials = rawMaterialsState.filter((_, filterIndex) => index !== filterIndex)
                // @ts-ignore
                setState((state: RKTCreateEditStateType): RKTCreateEditStateType => {
                  return {
                    ...state,
                    step4FormData: filteredMaterials
                  }
                })
              }}
            />
          )
        })}
      </Stack>

      {rawMaterialsState.map((material, index) => {
        const thisRawMaterialData = rawMaterialsData.find(m => m?.id === material?.rawMaterialId)
        const blocksRows = material?.dataMaterial || []
        const normMaterial = norm?.activity?.material || []
        const materialFromNorm = normMaterial.find(f => f?.rawMaterial?.id === material?.rawMaterialId)

        return (
          // eslint-disable-next-line react/jsx-key
          <div className='grid'>
            <div style={{ overflow: 'auto' }} className={activeTab === index ? 'block' : 'hidden'} key={`${material.rawMaterialId}-${index}`}>
              <TableContainer component={Paper}>
                <Table aria-label="caption table" size={'small'}>
                  <TableHeader unit={thisRawMaterialData?.uom?.name || ''} />
                  <TableBody>
                    {blockList?.map((block, blockIndex) => {
                      const step2BlockData = step2formData.find(b => b?.blockId === block.id)
                      const step2DataEveryMonth = step2BlockData?.dataEveryMonth || []
                      const step2DataMonthIds = step2DataEveryMonth?.filter(m => m?.qty !== 0).map(m => m?.month)
                      const thisBlockRow = blocksRows.find(b => b?.blockId === block.id)
                      const monthsData = (thisBlockRow && thisBlockRow.dataEveryMonth) || []
                      const blockArea = block?.blockArea || 0
                      const unitPerHa = materialFromNorm?.qty || 0 // parseFloat(((blockArea && (totalMaterial / blockArea)) || 0).toPrecision(4))
                      const totalMaterial = unitPerHa * blockArea
                      // const monthsArr = Object.values(months)
                      // const totalMaterial = monthsArr.reduce((prev, current) => prev + current || 0, 0)
                      // const unitPerHa = parseFloat((totalMaterial / blockArea).toPrecision(4))

                      return (
                        <TableRow key={'block-' + block.id + `_${index}`}>
                          <TableCell align={'left'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }} className={'whitespace-nowrap'}>
                            {block?.code || '-'}
                          </TableCell>
                          <TableCell align={'left'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }} className={'whitespace-nowrap'}>
                            {blockArea}
                          </TableCell>
                          <TableCell align={'center'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }}>
                            {unitPerHa}
                          </TableCell>
                          <TableCell align={'center'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }}>
                            {rotation}
                          </TableCell>
                          <TableCell align={'center'} sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }}>
                            {totalMaterial}
                          </TableCell>
                          {__MONTHS__.map((month, monthIndex) => {
                            const monthIndexPlusOne = monthIndex + 1
                            const thisMonthData = monthsData.find(m => m?.month === monthIndexPlusOne)
                            const disabled = !step2DataMonthIds.includes(monthIndexPlusOne)
                            return (
                              <TableCell sx={{ border: `0.5px solid #E5E5E5` }} className={'whitespace-nowrap'} key={month + index}>
                                <CustomInputForTable
                                  disabled={!step2DataMonthIds.includes(monthIndexPlusOne)}
                                  onInputChange={(value) => {
                                    let numberValue = value === "" ? 0 : parseInt(value)
                                    if (numberValue <= 0) {
                                      numberValue = 0
                                    }
                                    // @ts-ignore
                                    setState((state: RKTCreateEditStateType): RKTCreateEditStateType => {
                                      const prevMaterials = state.step4FormData || []
                                      return {
                                        ...state,
                                        step4FormData: prevMaterials.map(mat => {
                                          const prevDataMaterial = mat?.dataMaterial || []
                                          const blockIds = prevDataMaterial?.map(p => p.blockId)
                                          if (mat.rawMaterialId !== thisRawMaterialData?.id) {
                                            return mat
                                          }
                                          return {
                                            ...mat,
                                            dataMaterial: !blockIds?.includes(block?.id) ? [...prevDataMaterial, {
                                              blockId: block?.id,
                                              qty: numberValue ? 1 : 0,
                                              rotation: rotation,
                                              // totalMaterial: numberValue,
                                              totalMaterial: totalMaterial,
                                              dataEveryMonth: [{ month: monthIndexPlusOne, qty: numberValue <= totalMaterial ? numberValue : 0 }]
                                            }]
                                              :
                                              prevDataMaterial.map(dm => {
                                                if (dm?.blockId === block?.id) {
                                                  const dmDataEveryMonths = (dm?.dataEveryMonth || [])
                                                  const dmDataEveryMonthsIndex = dmDataEveryMonths.map(d => d.month)
                                                  const prevMonths = dmDataEveryMonths.filter(m => m.month !== monthIndexPlusOne)
                                                  const qty = prevMonths.filter(m => m?.qty).length + (numberValue ? 1 : 0)
                                                  const isBelowRotation = rotation >= qty
                                                  const currentTotalMaterial = numberValue + prevMonths.reduce((prev, current) => prev + (current?.qty || 0), 0)
                                                  return {
                                                    ...dm,
                                                    // totalMaterial: numberValue + prevMonths.reduce((prev, current) => prev + (current?.qty || 0), 0),
                                                    totalMaterial: totalMaterial,
                                                    qty: qty,
                                                    dataEveryMonth: !dmDataEveryMonthsIndex.includes(monthIndexPlusOne) && isBelowRotation ?
                                                      [...dmDataEveryMonths, { month: monthIndexPlusOne, qty: currentTotalMaterial <= totalMaterial ? numberValue : 0, }]
                                                      :
                                                      dmDataEveryMonths.map(m => {
                                                        if (m.month === monthIndexPlusOne) {
                                                          return {
                                                            ...m,
                                                            qty: currentTotalMaterial <= totalMaterial ? numberValue : 0,
                                                          }
                                                        }
                                                        return m
                                                      })
                                                  }
                                                }
                                                return dm
                                              })
                                          }
                                        })
                                      }
                                    })
                                  }}
                                  value={thisMonthData?.qty || disabled ? thisMonthData?.qty : '0'}
                                  placeholder={disabled ? '-' : 'eg. 0'}
                                  type={'number'}
                                />
                              </TableCell>
                            )
                          })}
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </div>
          </div>
        )
      })}
      <div className='my-5'>
        <Navigation
          {...props}
        />
      </div>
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