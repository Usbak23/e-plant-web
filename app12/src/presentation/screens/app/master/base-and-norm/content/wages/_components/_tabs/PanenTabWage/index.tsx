import React, { useState, Fragment, useContext, useEffect } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import Grid from '@mui/material/Grid'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import Table from '@mui/material/Table'
import { Theme } from '@mui/material/styles'
import makeStyles from '@mui/styles/makeStyles'
import {
  Button,
  TableContainer,
  TableHead,
  TableCell,
  TableRow,
  TableBody,
  IconButton,
  TextField,
  InputAdornment,
} from '@mui/material'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import CreateOrEditBasisPerTahunPanen from '../../create-edit-component/create-edit-basis-harian-per-tahun'
import CreateOrEditBasisPerBulanPanen from '../../create-edit-component/create-edit-basis-harian-per-bulan'
import CreateOrEditBasisBoronganPanen from '../../create-edit-component/create-edit-basis-borongan'
import WagesTableContextThirdVersion, {
  WagesTableContextThirdVersionType,
} from '../../../contextV3'
import {
  countBoronganList,
  countMonthList,
  monthList,
  rupiah,
} from '@app/presentation/utils/data'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import {
  BaseEmployeeWagesFormCreateThirdVersionType,
  BoronganBasePanenDetailType,
  DailyBaseMonthPanenDetailType,
  DailyBaseYearPanen,
  DailyBaseYearPanenDetailType,
} from '@app/model/BaseAndNorm'
import SelectBox from '@app/presentation/components/select-box'
import { LocalizationProvider, MobileDatePicker } from '@mui/lab'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import TodayIcon from '@mui/icons-material/Today'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import { useBJRStaticType } from '@domain/redux/e-plantation/base-and-norm/hook'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const useStyles = makeStyles((theme: Theme) => ({
  Header: {
    padding: theme.spacing(3),
    display: 'flex',
    flexDirection: 'column',
  },
  itemCenters: {
    display: 'flex',
    'align-items': 'center',
    justifyContent: 'space-between',
  },
  flexRow: {
    display: 'flex',
    'align-items': 'center',
    'flex-direction': 'row',
  },
  createComp: {
    width: '300px',
    height: '36px',
    borderRadius: '6px',
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: 0,
  },
  tableRow: {
    borderWidth: 0.5,
    borderColor: '#E5E5E5',
    borderLeft: 0,
    borderRight: 0,
  },
  td: {
    borderWidth: 0.5,
    borderColor: '#E5E5E5',
    borderStyle: 'solid',
    minWidth: 100,
    flexWrap: 'nowrap',
    textAlign: 'center',
  },
  th: {
    borderWidth: 0.5,
    borderColor: 'white',
    borderStyle: 'solid',
    minWidth: 100,
    flexWrap: 'nowrap',
    textAlign: 'center',
  },
}))

const CreatePanenButton: React.FC<
  ComponentProps & {
    title: string
    value: number
    listOfUpahBasisTahunan: DailyBaseYearPanenDetailType[]
    setListOfUpahBasisTahunan: (params: DailyBaseMonthPanenDetailType[]) => void
  }
> = (props) => {
  const openCloseState = useState(false)
  const [open, setOpenDialog] = openCloseState

  return (
    <>
      <Button
        onClick={() => setOpenDialog(true)}
        className={'whitespace-nowrap px-14'}
      >
        {`${props.title}`}
      </Button>
      <CreateOrEditBasisPerTahunPanen
        {...props}
        listOfUpahBasisTahunan={props.listOfUpahBasisTahunan || []}
        setListOfUpahBasisTahunan={props.setListOfUpahBasisTahunan}
        openCloseState={openCloseState}
        callback={() => {}}
      />
    </>
  )
}

const CreatePanenperBulanButton: React.FC<
  ComponentProps & {
    title: string
    value: number
    listOfUpahBasisBulanan: DailyBaseMonthPanenDetailType[]
    setListOfUpahBasisBulanan: (params: DailyBaseMonthPanenDetailType[]) => void
  }
> = (props) => {
  const openCloseState = useState(false)
  const [open, setOpenDialog] = openCloseState

  return (
    <>
      <Button
        onClick={() => setOpenDialog(true)}
        className={'whitespace-nowrap px-14'}
      >
        {`${props.title}`}
      </Button>
      <CreateOrEditBasisPerBulanPanen
        {...props}
        setListOfUpahBasisBulanan={props.setListOfUpahBasisBulanan}
        listOfUpahBasisBulanan={props.listOfUpahBasisBulanan || []}
        openCloseState={openCloseState}
        callback={() => {}}
      />
    </>
  )
}

// CreateOrEditBasisBoronganPanen
const CreatePanenBoronganButton: React.FC<
  ComponentProps & {
    title: string
    value: number
    listOfUpahBasisPanenBorongan: BoronganBasePanenDetailType[]
    setListOfUpahBasisPanenBorongan: (
      params: BoronganBasePanenDetailType[]
    ) => void
  }
> = (props) => {
  const openCloseState = useState(false)
  const [open, setOpenDialog] = openCloseState

  return (
    <>
      <Button
        onClick={() => setOpenDialog(true)}
        className={'whitespace-nowrap px-14'}
      >
        {`${props.title}`}
      </Button>
      <CreateOrEditBasisBoronganPanen
        {...props}
        listOfUpahBasisPanenBorongan={props.listOfUpahBasisPanenBorongan || []}
        setListOfUpahBasisPanenBorongan={props.setListOfUpahBasisPanenBorongan}
        openCloseState={openCloseState}
        callback={() => {}}
      />
    </>
  )
}

const PanenTabWage: React.FC<ComponentProps> = (props) => {
  const [error, setError] = React.useState(false)
  const [success, setSuccess] = React.useState(false)
  const [open, setOpen] = useState(false)
  const createError =
    props.db.ePlantation.baseAndNorm.createBaseEmployeeWages.error

  const brjTypeOptions = useBJRStaticType()
  const q = props?.router?.query as { organizationId: string; year: string }
  const c = useStyles()
  const context3v = useContext<WagesTableContextThirdVersionType>(
    WagesTableContextThirdVersion
  )
  const dataArr = context3v.state.params?.panen?.dailyBaseYearPanen
  const dataArrMonth = context3v?.state?.params?.panen?.dailyBaseMonthPanen
  const dataArrBorongan = context3v?.state?.params?.panen?.boronganBasePanen
  const [openEditBasisYear, setOpenEditBasisYear] = useState(false)
  const [openEditBasisMonth, setOpenEditBasisMonth] = useState(false)
  const [openEditBasisBorongan, setOpenEditBasisBorongan] = useState(false)

  const [selectedEditBasisYearRow, setSelectedEditBasisYearRow] =
    useState<any>()
  const [selectedEditBasisMonthRow, setSelectedEditBasisMonthRow] =
    useState<any>()
  const [selectedEditBasisBoroganRow, setSelectedEditBasisBoroganRow] =
    useState<any>()

  const divisionOptions = useDivisionOptions({
    organization: q?.organizationId,
  })
  const [filterYear, setFilterYear] = useState('')
  const [filterDivsion, setFilterDivision] = useState('')
  const [filterMonth, setFilterMonth] = useState('')
  const [filterCount1, setFilterCount1] = useState('')
  const [filterCount2, setFilterCount2] = useState('')
  const normDetail = props?.db?.ePlantation?.baseAndNorm?.detailNorm
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      baseAndNormManage: useAccessValue(
        roleModules,
        Access.BASE_AND_NORM_MANAGE
      ),
    },
  }

  const handleCloseDialogSubmit = () => {
    props?.dispatch.ePlantation.baseAndNorm.clearStateCreateBaseEmployeeWages()
    setOpen(false)
  }

  const constructPayload = () => {
    //will only generate for panen
    const prePayload = context3v?.state?.params?.panen
    let tahunan = prePayload?.dailyBaseYearPanen || []
    tahunan = tahunan.map((tahunan) => {
      return {
        ...tahunan,
        id: tahunan?.idLocal == tahunan?.id ? '' : tahunan?.id,
        divisionId: tahunan.division?.id,
      }
    })

    let bulanan = prePayload?.dailyBaseMonthPanen || []
    bulanan = bulanan.map((bulanan) => {
      return {
        ...bulanan,
        id: bulanan?.idLocal == bulanan?.id ? '' : bulanan?.id,
        divisionId: bulanan?.division?.id,
      }
    })

    let borongan = prePayload?.boronganBasePanen || []
    borongan = borongan.map((borongan) => {
      return {
        ...borongan,
        id: borongan?.id == borongan?.idLocal ? '' : borongan?.id,
      }
    })
    const form: BaseEmployeeWagesFormCreateThirdVersionType = {
      organizationId: q?.organizationId,
      year: q.year,
      isPanen: true,
      dailyBaseYearPanen: tahunan || [],
      //@ts-ignore
      dailyBaseMonthPanen: bulanan || [],
      boronganBasePanen: borongan || [],
    }
    return form
  }

  async function getDetailWages() {
    await props?.dispatch?.ePlantation?.baseAndNorm?.getBaseEmployeeWagesDetail(
      {
        organizationId: q?.organizationId,
        year: parseInt(q?.year),
      }
    )
  }
  async function getDetailWagesFilter(
    monthlyWageType: string,
    boronganWageType: string
  ) {
    await props?.dispatch?.ePlantation?.baseAndNorm
      ?.createNorm({
        organizationId:
          q?.organizationId ?? normDetail?.data?.organization?.id ?? '',
        year: parseInt(q?.year) ?? normDetail?.data?.year ?? 0,
        assumtionPrice: normDetail?.data?.assumtionPrice ?? 0,
        hkPerHaHarvest: normDetail?.data?.hkPerHaHarvest ?? 0,
        harvestCost: normDetail?.data?.harvestCost ?? 0,
        monthlyWageType: monthlyWageType ?? '',
        boronganWageType: boronganWageType ?? '',
      })
      .unwrap()
      .then((r) => {
        getDetailWages()
      })
  }

  const reAssignFromResponse = () => {
    context3v?.updateContext({
      ...context3v.state,
      params: {
        ...context3v.state?.params,
        // @ts-ignore
        panen: {
          ...context3v?.state.params?.panen,
          dailyBaseYearPanen:
            props.db?.ePlantation?.baseAndNorm?.detailBaseEmployeeWages?.data
              ?.panen?.dailyBaseYearPanen || [],
          dailyBaseMonthPanen:
            props.db?.ePlantation?.baseAndNorm?.detailBaseEmployeeWages?.data
              ?.panen?.dailyBaseMonthPanen || [],
          boronganBasePanen:
            props.db?.ePlantation?.baseAndNorm?.detailBaseEmployeeWages?.data
              ?.panen?.boronganBasePanen || [],
        },
      },
    })
  }

  const submitBasisUpahKaryawanPanen = () => {
    const finalPayload = constructPayload()
    // console.log('final payload', JSON.stringify(finalPayload))
    try {
      props?.dispatch?.ePlantation?.baseAndNorm
        ?.createBaseEmployeeWages(finalPayload)
        .unwrap()
        .then((r) => {
          setSuccess(true)
          getDetailWages().then((res) => {
            reAssignFromResponse()
          })
        })
        .catch((e) => {
          setError(true)
        })
    } catch (e) {
      console.log('Error:', e)
      setError(true)
    }
  }

  const isYearInBetweenOfTwoYear = (a: number, between: number, c: number) => {
    if (between >= a && between <= c) {
      return true
    }
    return false
  }

  const updateStateBasisUpahPanenTahunan = (
    params: DailyBaseMonthPanenDetailType[]
  ) => {
    context3v.updateContext({
      ...context3v.state,
      params: {
        ...context3v.state.params,
        //  @ts-ignore
        panen: {
          ...context3v.state.params?.panen,
          // @ts-ignore
          dailyBaseYearPanen: params,
        },
      },
    })
  }

  const updateStateBasisUpahPanenBulanan = (
    params: DailyBaseMonthPanenDetailType[]
  ) => {
    context3v?.updateContext({
      ...context3v.state,
      params: {
        ...context3v.state.params,
        //  @ts-ignore
        panen: {
          ...context3v.state.params?.panen,
          dailyBaseMonthPanen: params,
        },
      },
    })
  }

  const updateStateBasisUpahPanenBorongan = (
    params: DailyBaseMonthPanenDetailType[]
  ) => {
    context3v?.updateContext({
      ...context3v.state,
      params: {
        ...context3v.state?.params,
        // @ts-ignore
        panen: {
          ...context3v?.state.params?.panen,
          boronganBasePanen: params,
        },
      },
    })
  }
  async function getDetailNorma() {
    try {
      props?.dispatch?.ePlantation?.baseAndNorm
        ?.getNormDetail({
          organizationId: q?.organizationId,
          year: parseInt(q?.year),
        })
        .unwrap()
        .then((r) => {
          setFilterCount1(r?.data?.response?.monthlyWageType)
          setFilterCount2(r?.data?.response?.boronganWageType)
        })
    } catch (e) {}
  }

  useEffect(() => {
    if (q?.year && q?.organizationId) {
      getDetailNorma()
    }
  }, [q?.organizationId, q?.year])

  return (
    <Fragment>
      <div style={{ padding: '0 6px 6px 6px' }}>
        <Typography fontSize={18} fontWeight={'700'} className="mt-8 mb-2">
          Filter
        </Typography>
        <div className="flex flex-row flex-grow justify-center gap-4 mb-8">
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <MobileDatePicker
              label="Filter Tahun Tanam"
              clearable
              inputFormat="yyyy"
              views={['year']}
              value={filterYear}
              onChange={(newValue) => {
                if (newValue) {
                  const d = new Date(newValue).getFullYear()
                  setFilterYear(d.toString())
                } else {
                  setFilterYear('')
                }
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  error={false}
                  required={false}
                  placeholder={'Filter Tahun Tanam'}
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <InputAdornment position={'end'}>
                        <TodayIcon />
                      </InputAdornment>
                    ),
                  }}
                  InputLabelProps={{ shrink: true }}
                />
              )}
            />
          </LocalizationProvider>
          <SelectBox
            id={'fdivisionId'}
            name={'fdivisionId'}
            label={'Filter Divisi'}
            options={divisionOptions}
            placeholder="Filter Divisi"
            value={filterDivsion}
            onSelect={(v) => {}}
            onChange={(event) => {
              const value = event?.target?.value as string
              setFilterDivision(value)
            }}
          />
        </div>

        <Grid container spacing={2} className={'my-3 border-black-primary'}>
          <Grid
            item
            xs={12}
            lg={12}
            style={{ border: '1px solid #D9D9D9', borderRadius: 8 }}
          >
            <div className={c.Header}>
              <div className={c.itemCenters}>
                <div className={c.flexRow}>
                  <Typography fontStyle={'normal'} fontWeight={'700px'}>
                    {'Basis Harian Per Tahun'}
                  </Typography>
                </div>
                {Boolean(access?.master?.baseAndNormManage) && (
                  <CreatePanenButton
                    {...props}
                    title="Tambah Basis"
                    value={0}
                    listOfUpahBasisTahunan={dataArr || []}
                    setListOfUpahBasisTahunan={updateStateBasisUpahPanenTahunan}
                  />
                )}
              </div>
            </div>
            <div
              style={{ display: 'grid', overflow: 'auto', marginRight: '14px' }}
            >
              <TableContainer
                component={(props: any) => (
                  <Paper
                    elevation={0}
                    sx={{
                      width: 100,
                      display: 'block',
                      marginBottom: 4,
                      marginTop: 4,
                      paddingRight: '12px',
                    }}
                  >
                    {props.children}
                  </Paper>
                )}
              >
                <Table size="small" aria-label="simple table">
                  <TableHead>
                    <TableRow sx={{ background: '#E5E5E5' }}>
                      <TableCell className={c.th} rowSpan={2}>
                        Divisi
                      </TableCell>
                      <TableCell className={c.th} rowSpan={2}>
                        Tahun Tanam
                      </TableCell>
                      <TableCell className={c.th} rowSpan={2}>
                        Luas (Ha)
                      </TableCell>
                      <TableCell className={c.th} rowSpan={2}>
                        BJR
                      </TableCell>
                      {['Basis1'].map((e) => (
                        <TableCell
                          className={c.th}
                          align="center"
                          colSpan={3}
                          key={e}
                        >
                          {e}
                        </TableCell>
                      ))}
                      {['Basis2'].map((e) => (
                        <TableCell
                          className={c.th}
                          align="center"
                          colSpan={4}
                          key={e}
                        >
                          {e}
                        </TableCell>
                      ))}
                      <TableCell className={c.th} colSpan={2}>
                        Hari Minggu/Libur
                      </TableCell>
                      <TableCell align="center" className={c.th} rowSpan={2}>
                        Aksi
                      </TableCell>
                    </TableRow>
                    <TableRow sx={{ background: '#E5E5E5' }}>
                      <TableCell className={c.th} rowSpan={2}>
                        {'Tandan Basis 1'}
                      </TableCell>
                      <TableCell className={c.th} rowSpan={2}>
                        {'Rp/Kg'}
                      </TableCell>
                      <TableCell className={c.th} rowSpan={2}>
                        {'Rp/Tandan'}
                      </TableCell>
                      <TableCell className={c.th} rowSpan={2}>
                        {'Tandan Basis 2'}
                      </TableCell>
                      <TableCell className={c.th} rowSpan={2}>
                        {'Rp/Kg'}
                      </TableCell>
                      <TableCell className={c.th} rowSpan={2}>
                        {'Rp/Tandan'}
                      </TableCell>
                      <TableCell className={c.th} rowSpan={2}>
                        {'Telur (Rp)'}
                      </TableCell>
                      <TableCell className={c.th} rowSpan={2}>
                        {'Upah (Rp)'}
                      </TableCell>
                      <TableCell className={c.th} rowSpan={2}>
                        {'Insentif (Rp)'}
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {dataArr &&
                      dataArr
                        ?.filter((v) => {
                          if (filterYear && filterDivsion) {
                            return (
                              v.division?.id == filterDivsion &&
                              v.plantingYear == filterYear &&
                              !Boolean(v.deletedAt)
                            )
                          } else if (filterYear && !filterDivsion) {
                            return (
                              v.plantingYear == filterYear &&
                              !Boolean(v.deletedAt)
                            )
                          } else if (!filterYear && filterDivsion) {
                            return (
                              v.division?.id == filterDivsion &&
                              !Boolean(v.deletedAt)
                            )
                          } else {
                            return Boolean(v.deletedAt) != true
                          }
                        })
                        ?.map((row: DailyBaseYearPanen, index) => {
                          return (
                            <TableRow
                              key={row?.id + `${index}`}
                              sx={{ borderWidth: 0.5, borderColor: '#E5E5E5' }}
                            >
                              <TableCell
                                className={c.td}
                                component="th"
                                scope="row"
                              >
                                {row.division?.name || '-'}
                              </TableCell>
                              <TableCell className={c.td}>
                                {row?.plantingYear || '-'}
                              </TableCell>
                              <TableCell className={c.td}>
                                {row?.areaHa || '-'}
                              </TableCell>
                              <TableCell className={c.td}>
                                {row?.bjr != undefined ? row?.bjr : '-'}
                              </TableCell>
                              {['Basis1'].map((_, i) => {
                                return (
                                  <Fragment key={_}>
                                    <TableCell className={c.td}>
                                      {row?.bunchBasisOne || 0}
                                    </TableCell>
                                    <TableCell className={c.td}>
                                      {rupiah.format(row?.kgBasisOne || 0)}
                                    </TableCell>
                                    <TableCell className={c.td}>
                                      {rupiah.format(row?.bjrkgBasisOne || 0)}
                                    </TableCell>
                                  </Fragment>
                                )
                              })}

                              {['Basis2'].map((_, i) => {
                                return (
                                  <Fragment key={_}>
                                    <TableCell className={c.td}>
                                      {row?.bunchBasisTwo || 0}
                                    </TableCell>
                                    <TableCell className={c.td}>
                                      {rupiah.format(row?.kgBasisTwo || 0)}
                                    </TableCell>
                                    <TableCell className={c.td}>
                                      {rupiah.format(row?.bjrkgBasisTwo || 0)}
                                    </TableCell>
                                    <TableCell className={c.td}>
                                      {rupiah.format(
                                        (row?.numberEggBasisTwo || 0) *
                                          (row?.perEggRpBasisTwo || 0)
                                      )}
                                    </TableCell>
                                  </Fragment>
                                )
                              })}
                              <TableCell className={c.td}>
                                {rupiah.format(row?.wages || 0)}
                              </TableCell>
                              <TableCell className={c.td}>
                                {rupiah.format(row?.incentive || 0)}
                              </TableCell>
                              <TableCell className={c.td}>
                                <div className="flex">
                                  <div style={{ flex: 1 }}>
                                    <IconButton
                                      disabled={
                                        !Boolean(
                                          access?.master?.baseAndNormManage
                                        )
                                      }
                                      onClick={async () => {
                                        setOpenEditBasisYear(true)
                                        setSelectedEditBasisYearRow(row)
                                      }}
                                    >
                                      <CreateOutlinedIcon />
                                    </IconButton>
                                  </div>
                                  <div style={{ flex: 1 }}>
                                    <IconButton
                                      disabled={
                                        !Boolean(
                                          access?.master?.baseAndNormManage
                                        )
                                      }
                                      onClick={() => {
                                        const indexToDelete =
                                          dataArr?.findIndex(
                                            (e) => e?.id == row?.id
                                          )
                                        if (
                                          indexToDelete != -1 &&
                                          indexToDelete != undefined
                                        ) {
                                          if (
                                            dataArr &&
                                            dataArr[indexToDelete].idLocal
                                          ) {
                                            const filterData = dataArr?.filter(
                                              (e) => e?.id !== row?.id
                                            )
                                            updateStateBasisUpahPanenTahunan(
                                              filterData
                                            )
                                          } else {
                                            const duplicates = [
                                              ...(dataArr?.map((vx) => ({
                                                ...vx,
                                              })) || []),
                                            ]
                                            duplicates[indexToDelete][
                                              'deletedAt'
                                            ] = true
                                            updateStateBasisUpahPanenTahunan(
                                              duplicates
                                            )
                                          }
                                        }
                                      }}
                                    >
                                      <DeleteOutlineOutlinedIcon />
                                    </IconButton>
                                  </div>
                                </div>
                              </TableCell>
                            </TableRow>
                          )
                        })}
                  </TableBody>
                </Table>
              </TableContainer>
            </div>
          </Grid>
        </Grid>

        <Grid container spacing={2} className={'my-3 border-black-primary'}>
          <Grid
            item
            xs={12}
            lg={12}
            style={{ border: '1px solid #D9D9D9', borderRadius: 8 }}
          >
            <div className={c.Header}>
              <div className={c.itemCenters}>
                <div className={c.flexRow}>
                  <Typography fontStyle={'normal'} fontWeight={'700px'}>
                    {'Basis Harian Per Bulan'}
                  </Typography>
                </div>
                <div className={'flex flex-row w-1/2 items-end gap-4'}>
                  <SelectBox
                    id={'fmonth'}
                    name={'fmonth'}
                    onChange={(e) => {
                      const val = e?.target?.value as string
                      if (val) {
                        const monthNumber =
                          monthList?.find((x: any) => x?.displayValue === val)
                            ?.id || ''
                        setFilterMonth(monthNumber)
                      } else {
                        setFilterMonth('')
                      }
                    }}
                    value={
                      monthList?.find((x) => x.id == filterMonth)?.value || ''
                    }
                    label={''}
                    options={monthList}
                    placeholder={'Pilih Bulan'}
                    required
                  />

                  {Boolean(access.master.baseAndNormManage) && (
                    <div className="pb-1">
                      <CreatePanenperBulanButton
                        {...props}
                        title="Tambah Basis"
                        value={0}
                        listOfUpahBasisBulanan={dataArrMonth || []}
                        setListOfUpahBasisBulanan={
                          updateStateBasisUpahPanenBulanan
                        }
                      />
                    </div>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2">
                <div>
                  <SelectBox
                    id={'fcount1'}
                    name={'fcount1'}
                    onChange={(e) => {
                      const val = e?.target?.value as string
                      if (val) {
                        const countSelect =
                          countMonthList?.find(
                            (x: any) => x?.displayValue === val
                          )?.id || ''
                        getDetailWagesFilter(countSelect, filterCount2)
                        setFilterCount1(countSelect)
                      } else {
                        setFilterCount1('')
                      }
                    }}
                    value={filterCount1}
                    label={''}
                    options={countMonthList}
                    placeholder={'Pilih Perhitungan'}
                    required
                  />
                </div>
              </div>
            </div>
            <div
              style={{ display: 'grid', overflow: 'auto', marginRight: '14px' }}
            >
              <TableContainer
                component={(props: any) => (
                  <Paper
                    elevation={0}
                    sx={{
                      width: 100,
                      display: 'block',
                      marginBottom: 4,
                      marginTop: 4,
                      paddingRight: '12px',
                    }}
                  >
                    {props.children}
                  </Paper>
                )}
              >
                <Table size="small" aria-label="simple table">
                  <TableHead>
                    <TableRow sx={{ background: '#E5E5E5' }}>
                      <TableCell className={c.th} rowSpan={2}>
                        Divisi
                      </TableCell>
                      <TableCell className={c.th} rowSpan={2}>
                        Bulan
                      </TableCell>
                      <TableCell className={c.th} rowSpan={2}>
                        Tahun Tanam
                      </TableCell>
                      <TableCell className={c.th} rowSpan={2}>
                        Luas (Ha)
                      </TableCell>

                      <TableCell className={c.th} rowSpan={2}>
                        BJR
                      </TableCell>
                      {['Basis1'].map((e) => (
                        <TableCell
                          className={c.th}
                          align="center"
                          colSpan={3}
                          key={e}
                        >
                          {e}
                        </TableCell>
                      ))}
                      {['Basis2'].map((e) => (
                        <TableCell
                          className={c.th}
                          align="center"
                          colSpan={4}
                          key={e}
                        >
                          {e}
                        </TableCell>
                      ))}
                      <TableCell className={c.th} colSpan={2}>
                        Hari Minggu/Libur
                      </TableCell>
                      <TableCell align="center" className={c.th} rowSpan={2}>
                        Aksi
                      </TableCell>
                    </TableRow>
                    <TableRow sx={{ background: '#E5E5E5' }}>
                      {['Basis1'].map((i) => (
                        <Fragment key={i}>
                          <TableCell className={c.th} rowSpan={2}>
                            {'Tandan Basis 1'}
                          </TableCell>
                          <TableCell className={c.th} rowSpan={2}>
                            {'Rp/Kg'}
                          </TableCell>
                          <TableCell className={c.th} rowSpan={2}>
                            {'Rp/Tandan'}
                          </TableCell>
                        </Fragment>
                      ))}
                      <TableCell className={c.th} rowSpan={2}>
                        {'Tandan Basis 2'}
                      </TableCell>
                      <TableCell className={c.th} rowSpan={2}>
                        {'Rp/Kg'}
                      </TableCell>
                      <TableCell className={c.th} rowSpan={2}>
                        {'Rp/Tandan'}
                      </TableCell>
                      <TableCell className={c.th} rowSpan={2}>
                        {'Telur (Rp)'}
                      </TableCell>
                      <TableCell className={c.th} rowSpan={2}>
                        {'Upah (Rp)'}
                      </TableCell>
                      <TableCell className={c.th} rowSpan={2}>
                        {'Insentif (Rp)'}
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {dataArrMonth &&
                      dataArrMonth
                        ?.filter((v) => {
                          if (filterYear && filterDivsion) {
                            return (
                              v.division?.id == filterDivsion &&
                              v.plantingYear == filterYear &&
                              !v.deletedAt
                            )
                          } else if (filterYear && !filterDivsion) {
                            return v.plantingYear == filterYear && !v.deletedAt
                          } else if (!filterYear && filterDivsion) {
                            return (
                              v.division?.id == filterDivsion && !v.deletedAt
                            )
                          }
                          return !v.deletedAt
                        })
                        ?.filter((v) => {
                          if (filterMonth) {
                            return v.month == filterMonth
                          }
                          return true
                        })
                        .map((row, index) => {
                          return (
                            <TableRow
                              key={row?.id + `${index}`}
                              sx={{ borderWidth: 0.5, borderColor: '#E5E5E5' }}
                            >
                              <TableCell
                                className={c.td}
                                component="th"
                                scope="row"
                              >
                                {row.division?.name || '-'}
                              </TableCell>
                              <TableCell className={c.td}>
                                {monthList.find((e) => +e?.id === row?.month)
                                  ?.displayValue || '-'}
                              </TableCell>
                              <TableCell className={c.td}>
                                {row?.plantingYear || '-'}
                              </TableCell>
                              <TableCell className={c.td}>
                                {row?.areaHa || '-'}
                              </TableCell>
                              <TableCell className={c.td}>
                                {row?.bjr != undefined ? row.bjr : '-'}
                              </TableCell>

                              {['Basis1'].map((_, i) => {
                                return (
                                  <Fragment key={_}>
                                    <TableCell className={c.td}>
                                      {row?.bunchBasisOne || 0}
                                    </TableCell>
                                    <TableCell className={c.td}>
                                      {rupiah.format(row?.kgBasisOne || 0)}
                                    </TableCell>
                                    <TableCell className={c.td}>
                                      {rupiah.format(row?.bjrkgBasisOne || 0)}
                                    </TableCell>
                                  </Fragment>
                                )
                              })}
                              {['Basis2'].map((_, i) => {
                                return (
                                  <Fragment key={_}>
                                    <TableCell className={c.td}>
                                      {row?.bunchBasisTwo || 0}
                                    </TableCell>
                                    <TableCell className={c.td}>
                                      {rupiah.format(row?.kgBasisTwo || 0)}
                                    </TableCell>
                                    <TableCell className={c.td}>
                                      {rupiah.format(row?.bjrkgBasisTwo || 0)}
                                    </TableCell>
                                    <TableCell className={c.td}>
                                      {rupiah.format(row?.eggBasisTwo || 0)}
                                    </TableCell>
                                  </Fragment>
                                )
                              })}
                              <TableCell className={c.td}>
                                {rupiah.format(row?.wages || 0)}
                              </TableCell>
                              <TableCell className={c.td}>
                                {rupiah.format(row?.incentive || 0)}
                              </TableCell>
                              <TableCell className={c.td}>
                                <div className="flex">
                                  <div style={{ flex: 1 }}>
                                    <IconButton
                                      disabled={
                                        !Boolean(
                                          access.master.baseAndNormManage
                                        )
                                      }
                                      onClick={async () => {
                                        setOpenEditBasisMonth(true)
                                        setSelectedEditBasisMonthRow(row)
                                      }}
                                    >
                                      <CreateOutlinedIcon />
                                    </IconButton>
                                  </div>
                                  <div style={{ flex: 1 }}>
                                    <IconButton
                                      disabled={
                                        !Boolean(
                                          access.master.baseAndNormManage
                                        )
                                      }
                                      onClick={() => {
                                        const indexToDelete =
                                          dataArrMonth?.findIndex(
                                            (e) => e?.id == row?.id
                                          )
                                        if (
                                          indexToDelete != -1 &&
                                          indexToDelete != undefined
                                        ) {
                                          if (
                                            dataArrMonth &&
                                            dataArrMonth[indexToDelete].idLocal
                                          ) {
                                            const filterData =
                                              dataArrMonth?.filter(
                                                (e) => e?.id !== row?.id
                                              )
                                            updateStateBasisUpahPanenBulanan(
                                              filterData
                                            )
                                          } else {
                                            const duplicates = [
                                              ...(dataArrMonth?.map((vx) => ({
                                                ...vx,
                                              })) || []),
                                            ]
                                            duplicates[indexToDelete][
                                              'deletedAt'
                                            ] = true
                                            updateStateBasisUpahPanenBulanan(
                                              duplicates
                                            )
                                          }
                                        }
                                      }}
                                    >
                                      <DeleteOutlineOutlinedIcon />
                                    </IconButton>
                                  </div>
                                </div>
                              </TableCell>
                            </TableRow>
                          )
                        })}
                  </TableBody>
                </Table>
              </TableContainer>
            </div>
          </Grid>
        </Grid>
        <Grid container spacing={2} className={'my-3 border-black-primary'}>
          <Grid
            item
            xs={12}
            lg={12}
            style={{ border: '1px solid #D9D9D9', borderRadius: 8 }}
          >
            <div className={c.Header}>
              <div className={c.itemCenters}>
                <div className={c.flexRow}>
                  <Typography fontStyle={'normal'} fontWeight={'700px'}>
                    {'Basis Borongan'}
                  </Typography>
                </div>
                {Boolean(access?.master?.baseAndNormManage) && (
                  <CreatePanenBoronganButton
                    listOfUpahBasisPanenBorongan={dataArrBorongan || []}
                    setListOfUpahBasisPanenBorongan={
                      updateStateBasisUpahPanenBorongan
                    }
                    title="Tambah Basis"
                    value={0}
                    {...props}
                  />
                )}
              </div>
              {normDetail?.data?.boronganWageType && countBoronganList && (
                <div className="grid grid-cols-2">
                  <div>
                    <SelectBox
                      id={'fcount2'}
                      name={'fcount2'}
                      onChange={(e) => {
                        const val = e?.target?.value as string
                        if (val) {
                          const countSelect =
                            countBoronganList?.find(
                              (x: any) => x?.displayValue === val
                            )?.id || ''
                          getDetailWagesFilter(filterCount1, countSelect)
                          setFilterCount2(countSelect)
                        } else {
                          setFilterCount2('')
                        }
                      }}
                      value={filterCount2}
                      label={''}
                      options={countBoronganList}
                      placeholder={'Pilih Perhitungan'}
                      required
                    />
                  </div>
                </div>
              )}
            </div>
            <div
              style={{ display: 'grid', overflow: 'auto', marginRight: '14px' }}
            >
              {/* @ts-ignore */}
              <TableContainer
                style={{
                  marginBottom: 20,
                  marginTop: 20,
                  paddingRight: '12px',
                }}
                components={{
                  Container: (props: any) => <Paper {...props} elevation={0} />,
                }}
              >
                <Table size="small" aria-label="simple table">
                  <TableHead>
                    <TableRow sx={{ background: '#E5E5E5', marginTop: 20 }}>
                      <TableCell
                        align="center"
                        className={c.th + `whitespace-nowrap`}
                        rowSpan={2}
                      >
                        Tahun Tanam
                      </TableCell>
                      <TableCell align="center" className={c.th} rowSpan={2}>
                        Rp/Kg
                      </TableCell>
                      <TableCell align="center" className={c.th} rowSpan={2}>
                        Type BJR
                      </TableCell>
                      <TableCell align="center" className={c.th} rowSpan={2}>
                        BJR (Kg)
                      </TableCell>
                      <TableCell align="center" className={c.th} rowSpan={2}>
                        Min HK
                      </TableCell>
                      <TableCell align="center" className={c.th} rowSpan={2}>
                        Insentif HK
                      </TableCell>
                      <TableCell align="center" className={c.th} rowSpan={2}>
                        Nautra (Beras)
                      </TableCell>
                      <TableCell align="center" className={c.th} rowSpan={2}>
                        Aksi
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {context3v?.state?.params?.panen?.boronganBasePanen
                      ?.filter((v) => {
                        if (filterYear) {
                          const a = parseInt(v.plantingYear)
                          const c = parseInt(v.plantingYearEnd)
                          const between = parseInt(filterYear)
                          return (
                            isYearInBetweenOfTwoYear(a, between, c) &&
                            !v.deletedAt
                          )
                        }
                        return !v.deletedAt
                      })
                      ?.map((row, index) => {
                        return (
                          <TableRow
                            key={row?.id + `${index}`}
                            sx={{ borderWidth: 0.5, borderColor: '#E5E5E5' }}
                          >
                            <TableCell
                              className={c.td}
                              component="th"
                              scope="row"
                            >
                              {row?.plantingYear +
                                ' s.d ' +
                                row?.plantingYearEnd}
                            </TableCell>
                            <TableCell className={c.td}>
                              {rupiah.format(row?.rpKg || 0)}
                            </TableCell>
                            <TableCell className={c.td}>
                              {brjTypeOptions.find((b) => b.id == row?.typeBjr)
                                ?.displayValue || '-'}
                            </TableCell>
                            <TableCell className={c.td}>
                              {row?.typeBjr != 3 ? row?.bjr : '-'}
                            </TableCell>
                            <TableCell className={c.td}>
                              {row?.minHk || 0}
                            </TableCell>
                            <TableCell className={c.td}>
                              {row?.incentiveHk || 0}
                            </TableCell>
                            <TableCell className={c.td}>
                              {row?.naturaKg || 0}
                            </TableCell>
                            <TableCell className={c.td}>
                              <div className="flex">
                                <div style={{ flex: 1 }}>
                                  <IconButton
                                    disabled={
                                      !Boolean(
                                        access?.master?.baseAndNormManage
                                      )
                                    }
                                    onClick={async () => {
                                      setOpenEditBasisBorongan(true)
                                      setSelectedEditBasisBoroganRow(row)
                                    }}
                                  >
                                    <CreateOutlinedIcon />
                                  </IconButton>
                                </div>
                                <div style={{ flex: 1 }}>
                                  <IconButton
                                    disabled={
                                      !Boolean(
                                        access?.master?.baseAndNormManage
                                      )
                                    }
                                    onClick={() => {
                                      const indexToDelete =
                                        dataArrBorongan?.findIndex(
                                          (e) => e?.id == row?.id
                                        )
                                      if (
                                        indexToDelete != -1 &&
                                        indexToDelete != undefined
                                      ) {
                                        if (
                                          dataArrBorongan &&
                                          dataArrBorongan[indexToDelete].idLocal
                                        ) {
                                          const filterData =
                                            dataArrBorongan?.filter(
                                              (e) => e?.id !== row?.id
                                            )
                                          updateStateBasisUpahPanenBorongan(
                                            filterData
                                          )
                                        } else {
                                          const duplicates = [
                                            ...(dataArrBorongan?.map((vx) => ({
                                              ...vx,
                                            })) || []),
                                          ]
                                          duplicates[indexToDelete][
                                            'deletedAt'
                                          ] = true
                                          updateStateBasisUpahPanenBorongan(
                                            duplicates
                                          )
                                        }
                                      }
                                    }}
                                  >
                                    <DeleteOutlineOutlinedIcon />
                                  </IconButton>
                                </div>
                              </div>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                  </TableBody>
                </Table>
              </TableContainer>
            </div>
          </Grid>
        </Grid>
        {access?.master?.baseAndNormManage && (
          <div className={'flex-col md:flex-row flex'}>
            <div className={'flex-grow'} />
            <Button
              sx={{
                background: '#24272B',
                '&:hover': {
                  background: '#24272B',
                },
              }}
              onClick={() => {
                setOpen(true)
              }}
            >
              {'Simpan Basis Upah Karyawan (Panen)'}
            </Button>
          </div>
        )}
      </div>
      <CreateOrEditBasisPerTahunPanen
        {...props}
        listOfUpahBasisTahunan={dataArr || []}
        setListOfUpahBasisTahunan={updateStateBasisUpahPanenTahunan}
        openCloseState={[openEditBasisYear, setOpenEditBasisYear]}
        isEdit={true}
        initEditValue={selectedEditBasisYearRow!}
        callback={() => {
          setSelectedEditBasisYearRow(null)
        }}
      />
      <CreateOrEditBasisPerBulanPanen
        {...props}
        listOfUpahBasisBulanan={dataArrMonth || []}
        setListOfUpahBasisBulanan={updateStateBasisUpahPanenBulanan}
        openCloseState={[openEditBasisMonth, setOpenEditBasisMonth]}
        isEdit={true}
        initEditValue={selectedEditBasisMonthRow!}
        callback={() => {
          setSelectedEditBasisMonthRow(null)
        }}
      />
      <CreateOrEditBasisBoronganPanen
        {...props}
        listOfUpahBasisPanenBorongan={dataArrBorongan || []}
        setListOfUpahBasisPanenBorongan={updateStateBasisUpahPanenBorongan}
        openCloseState={[openEditBasisBorongan, setOpenEditBasisBorongan]}
        isEdit={true}
        initEditValue={selectedEditBasisBoroganRow!}
        callback={() => {
          setSelectedEditBasisBoroganRow(null)
        }}
      />
      <ConfirmationDialog
        disableOuterClick
        variant={'warning'}
        open={open}
        title={`Anda yakin ingin simpan perubahan upah karyawan?`}
        onClickOuterDialog={() => {}}
        primaryButtonProps={{
          label: 'Yakin',
          onClick: () => {
            submitBasisUpahKaryawanPanen()
            setOpen(false)
          },
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: handleCloseDialogSubmit,
        }}
      />
      <ConfirmationDialog
        open={Boolean(error)}
        title={createError?.message || 'Error'}
        variant={createError?.severity || 'error'}
        onClickOuterDialog={() => {
          setError(false)
          handleCloseDialogSubmit()
        }}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => {
            setError(false)
            handleCloseDialogSubmit()
            if (
              createError?.code === 403 ||
              createError?.message === "you're not allowed to access"
            ) {
              props?.router?.replace('/404')
            }
          },
        }}
      />
      <ConfirmationDialog
        open={success}
        title={'Basis Upah Karyawan berhasil disimpan!'}
        variant={'success'}
        onClickOuterDialog={() => {
          setSuccess(false)
          handleCloseDialogSubmit()
        }}
        primaryButtonProps={{
          label: 'Ok',
          onClick(): void | Promise<void> {
            setSuccess(false)
            handleCloseDialogSubmit()
          },
        }}
      />
    </Fragment>
  )
}

export default PanenTabWage
