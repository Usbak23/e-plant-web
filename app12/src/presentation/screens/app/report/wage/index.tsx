import { ComponentProps } from '@app/model/ComponentProps'
import routes from '@presentation/Routes'
import React, { useEffect, useState } from 'react'
import { withRouter, NextRouter } from 'next/router'
import {
  Autocomplete,
  Box,
  Container,
  Grid,
  IconButton,
  InputAdornment,
  Paper,
  Tab,
  TableContainer,
  Tabs,
  TextField,
  Typography,
} from '@mui/material'
import SelectBox from '@app/presentation/components/select-box'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import { monthList, rupiah } from '@app/presentation/utils/data'
import Button from '@app/presentation/components/button'
import SearchIcon from '@mui/icons-material/Search'
import { LocalizationProvider, MobileDatePicker } from '@mui/lab'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import TodayIcon from '@mui/icons-material/Today'
import { useBlockOptions } from '@domain/redux/e-plantation/block/hook'
import EmptyStateModule from '@app/presentation/components/empty-state'
import { Theme } from '@mui/material/styles'
import makeStyles from '@mui/styles/makeStyles'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Table from '@mui/material/Table'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'

interface CostPanenType {
  employeeName: string
  plantingYear: number
  areaHa: number
  bunchKg: number
  costBaseOne: number
  costBaseTwo: number
  egg: number
  eat: number
  totalHarvestWage: number
  totalPieces: number
  totalWage: number
}

interface CostPanenBoronganType {
  employeeName: string
  plantingYear: number
  workingDay: number
  bunchKg: number
  boronganWage: number
  incentiveHk: number
  natureKg: number
  totalWage: number
}

const useStyles = makeStyles((theme: Theme) => ({
  td: {
    borderWidth: 0.5,
    borderColor: '#E5E5E5',
    borderStyle: 'solid',
    minWidth: 100,
    flexWrap: 'nowrap',
  },
  th: {
    borderWidth: 0.5,
    borderColor: 'white',
    borderStyle: 'solid',
    minWidth: 100,
    flexWrap: 'nowrap',
  },
  customDisable: {
    '& .MuiOutlinedInput-root': {
      color: '#515151',
      background: '#E5E5E5',
    },
    '& .MuiInputBase-input.Mui-disabled': {
      '-webkit-text-fill-color': 'rgba(0, 0, 0, 0.38)',
      color: '#515151',
      background: '#E5E5E5',
      borderRadius: 'inherit',
      variant: 'outlined',
    },
    '&  .MuiFormLabel-root.Mui-disabled': {
      color: '#24272B',
    },
    '& .MuiSvgIcon-root': {
      display: 'none !important',
    },
  },
  default_tabStyle: {},
  active_tabStyle: {
    borderBottom: '2px solid #000',
  },
}))

const WageScreen: React.FC<ComponentProps> = (props) => {
  const c = useStyles()
  const q = props?.router?.query as {
    organizationId: string
    divisionId: string
    date: string
    blockId: string
  }
  const statusNetwork = networkStatus()
  const [openErr, setErr] = useState(false)
  const [org, setOrg] = useState(q?.organizationId || '')
  const [search, setSearch] = useState('')
  const [divs, setDivs] = useState(q?.divisionId || '')
  const [blocks, setBlocks] = useState(q?.blockId || '')
  const [month, setMonth] = useState({
    id: '',
    value: '',
  })
  const [date, setDate] = useState({
    date: null,
    dateString: '',
  })
  const upahKaryawanResponse =
    props?.db?.ePlantation?.dashboard?.employeeWagesTable?.data
  async function getReportUpahKaryawan() {
    await props?.dispatch?.ePlantation?.dashboard
      ?.getDasboardEmployeeWagesTable({
        organizationId: org,
        divisionId: divs,
        blockId: blocks,
        year: date?.dateString,
        month: month?.id,
        search: search,
      })
      .unwrap()
  }
  const currentUser = props?.db?.user?.currentUser?.data
  const currentUserOrg = currentUser?.organization?.includes(',')
    ? currentUser?.organization?.split(',')
    : [currentUser?.organization]

  const organizationOptions = useOrganizationOptions({})
  const divisionOptions = useDivisionOptions({ organization: org })
  // const blockOptions = useBlockOptions({ division: divs })
  const orgOptions = currentUserOrg
    ?.filter(
      (r: any) => r === organizationOptions?.find((res) => res?.id === r)?.id
    )
    ?.map((r: any) => {
      const data = organizationOptions?.find((res) => res?.id === r)
      return data
    })
  const classes = useStyles()
  const [value, setValue] = React.useState('one')
  const handleChange = (event: React.SyntheticEvent, newValue: string) => {
    setValue(newValue)
  }

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (
        (org && divs && date?.dateString && search) ||
        (org && divs && date?.dateString)
      )
        getReportUpahKaryawan()
    }, 1000)
    return () => clearTimeout(delayDebounceFn)
  }, [org, divs, date?.dateString, search, month?.id])
  return (
    <Container maxWidth={false}>
      <Typography variant={'h1'}>Upah Karyawan</Typography>
      <Grid container spacing={1}>
        <Grid item xs={12} md={3}>
          <SelectBox
            id={'organizationId'}
            name={'organizationId'}
            // @ts-ignore
            placeholder={
              <span>
                Pilih Organisasi <span style={{ color: 'red' }}>*</span>
              </span>
            }
            onChange={(e) => {
              const val = e?.target?.value as string
              setOrg(val)
              setDivs('')
              setBlocks('')
            }}
            value={org}
            options={
              orgOptions[0] === undefined ? organizationOptions : orgOptions
            }
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <SelectBox
            id={'divisionId'}
            name={'divisi'}
            options={divisionOptions}
            // @ts-ignore
            placeholder={
              <span>
                Pilih Divisi <span style={{ color: 'red' }}>*</span>
              </span>
            }
            onChange={(e) => {
              const val = e?.target?.value as string
              setDivs(val)
              setBlocks('')
            }}
            value={divs}
            disabled={!org}
            className={!org ? c?.customDisable : ''}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <MobileDatePicker
              // label=""
              value={date?.date}
              views={['year']}
              onChange={(newValue) => {
                new Date().toJSON()
                if (newValue) {
                  // @ts-ignore
                  const dateString = newValue?.getFullYear()?.toString()
                  setDate({ ...date, date: newValue, dateString: dateString })
                } else {
                  // @ts-ignore
                  setDate({ date: null, dateString: '' })
                }
              }}
              clearable
              clearText="Reset"
              inputFormat="yyyy"
              renderInput={(params) => (
                <TextField
                  disabled
                  name="date"
                  {...params}
                  InputProps={{
                    ...params.InputProps,
                    style: {
                      paddingLeft: date?.dateString && 5,
                    },
                    startAdornment: (
                      <InputAdornment
                        position={'start'}
                        sx={{
                          width: '0px !important',
                          fontStyle: 'italic',
                          color: '#b3b3b3',
                        }}
                      >
                        {!date?.dateString && (
                          <span>
                            Pilih Tahun <span style={{ color: 'red' }}>*</span>
                          </span>
                        )}
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position={'end'}>
                        <TodayIcon />
                      </InputAdornment>
                    ),
                  }}
                />
              )}
            />
          </LocalizationProvider>
        </Grid>
        <Grid item xs={12} md={3}>
          <SelectBox
            id={'month'}
            name={'month'}
            onChange={(e) => {
              const val = e?.target?.value as string
              if (val) {
                const monthNumber = monthList?.find(
                  (x: any) => x?.displayValue === val
                )?.id
                setMonth({ ...month, id: monthNumber!, value: val })
              } else {
                setMonth({ ...month, id: '', value: '' })
              }
            }}
            value={month?.value}
            // label={''}
            options={monthList}
            // @ts-ignore
            // placeholder={'Pilih Bulan'}
            placeholder={<p>Pilih Bulan</p>}
          />
        </Grid>
      </Grid>
      <Grid item xs={12} md={12}>
        <TextField
          // label=""
          onChange={(e) => {
            setSearch(e?.target?.value)
          }}
          placeholder="Masukkan kata kunci"
          InputProps={{
            type: 'search',
            endAdornment: (
              <InputAdornment position="end">
                <IconButton>
                  <SearchIcon />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
      </Grid>
      {org && divs && date?.dateString ? (
        <div className="mt-3 flex flex-col">
          <Grid container spacing={3}>
            <Grid item xs={12} md={12}>
              <Tabs
                value={value}
                onChange={handleChange}
                TabIndicatorProps={{
                  style: {
                    display: 'none',
                  },
                }}
              >
                <Tab
                  className={
                    value === 'one'
                      ? classes.active_tabStyle
                      : classes.default_tabStyle
                  }
                  value="one"
                  label="Karyawan Harian"
                  sx={{
                    fontSize: 15,
                    padding: '0px 20px',
                    marginRight: 3,
                  }}
                />
                <Tab
                  value="two"
                  className={
                    value === 'two'
                      ? classes.active_tabStyle
                      : classes.default_tabStyle
                  }
                  label="Karyawan Borongan"
                  sx={{
                    fontSize: 15,
                    padding: '0px 20px',
                    marginRight: 3,
                  }}
                />
              </Tabs>

              <Grid
                container
                className="p-4"
                xs={12}
                md={12}
                justifyContent="flex-end"
              >
                <Button
                  onClick={async () => {
                    const r =
                      await props.dispatch.ePlantation.dashboard.exportEmployeeWages(
                        {
                          organizationId: org,
                          divisionId: divs,
                          blockId: blocks,
                          year: date?.dateString,
                          month: month?.id,
                          search: search,
                          type: value === 'two' ? 0 : 1, // 0 => Borongan, 1=> Harian
                        }
                      )
                    //@ts-ignore
                    if (r?.error) {
                      setErr(true)
                    }
                  }}
                >
                  <Typography color={'white'}>Ekspor</Typography>
                </Button>
              </Grid>

              {value === 'one' && (
                <>
                  <Box
                    style={{
                      border: '1px solid #D9D9D9',
                      borderRadius: 8,
                      backgroundColor: '#fff',
                      padding: 16,
                    }}
                  >
                    <Typography fontSize={18} fontWeight={'500'}>
                      Upah Panen
                    </Typography>
                    <TableContainer style={{ marginTop: 16 }} component={Paper}>
                      <Table
                        sx={{ minWidth: 650 }}
                        size="small"
                        aria-label="simple table"
                      >
                        <TableHead>
                          <TableRow sx={{ background: '#E5E5E5' }}>
                            <TableCell className={c.th} rowSpan={2}>
                              Nama Karyawan
                            </TableCell>
                            <TableCell className={c.th} rowSpan={2}>
                              Tahun Tanam
                            </TableCell>
                            <TableCell className={c.th} rowSpan={2}>
                              Luas (Ha)
                            </TableCell>
                            <TableCell className={c.th} rowSpan={2}>
                              JJG (Kg)
                            </TableCell>
                            <TableCell className={c.th} rowSpan={2}>
                              Biaya Basis 1 (Rp)
                            </TableCell>
                            <TableCell className={c.th} rowSpan={2}>
                              Biaya Basis 2 (Rp)
                            </TableCell>
                            <TableCell className={c.th} rowSpan={2}>
                              Telur
                            </TableCell>
                            <TableCell className={c.th} rowSpan={2}>
                              Makan
                            </TableCell>
                            <TableCell className={c.th} rowSpan={2}>
                              Total Upah Panen
                            </TableCell>
                            <TableCell className={c.th} rowSpan={2}>
                              Total Potongan
                            </TableCell>
                            <TableCell className={c.th} rowSpan={2}>
                              Total Upah
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {(upahKaryawanResponse?.daily?.costPanen || [])?.map(
                            (costPanen: CostPanenType, index: number) => {
                              return (
                                <TableRow
                                  // key={row?.user?.id! + `${i}`}
                                  sx={{
                                    borderWidth: 0.5,
                                    borderColor: '#E5E5E5',
                                  }}
                                >
                                  <TableCell
                                    className={c.td}
                                    component="th"
                                    scope="row"
                                  >
                                    {costPanen?.employeeName || '-'}
                                  </TableCell>
                                  <TableCell className={c.td}>
                                    {costPanen?.plantingYear || '-'}
                                  </TableCell>
                                  <TableCell className={c.td}>
                                    {costPanen?.areaHa || '-'}
                                  </TableCell>
                                  <TableCell className={c.td}>
                                    {costPanen?.bunchKg != undefined
                                      ? costPanen?.bunchKg || 0
                                      : '-'}
                                  </TableCell>
                                  <TableCell className={c.td}>
                                    {costPanen?.costBaseOne != undefined
                                      ? rupiah.format(
                                          costPanen?.costBaseOne || 0
                                        )
                                      : '-'}
                                  </TableCell>
                                  <TableCell className={c.td}>
                                    {costPanen?.costBaseTwo != undefined
                                      ? rupiah.format(
                                          costPanen?.costBaseTwo || 0
                                        )
                                      : '-'}
                                  </TableCell>
                                  <TableCell className={c.td}>
                                    {costPanen?.egg != undefined
                                      ? rupiah.format(costPanen?.egg || 0)
                                      : '-'}
                                  </TableCell>
                                  <TableCell className={c.td}>
                                    {costPanen?.eat != undefined
                                      ? rupiah.format(costPanen?.eat || 0)
                                      : '-'}
                                  </TableCell>
                                  <TableCell className={c.td}>
                                    {costPanen?.totalHarvestWage != undefined
                                      ? rupiah.format(
                                          costPanen?.totalHarvestWage || 0
                                        )
                                      : '-'}
                                  </TableCell>
                                  <TableCell className={c.td}>
                                    {costPanen?.totalPieces != undefined
                                      ? rupiah.format(
                                          costPanen?.totalPieces || 0
                                        )
                                      : '-'}
                                  </TableCell>
                                  <TableCell className={c.td}>
                                    {costPanen?.totalWage
                                      ? rupiah.format(costPanen?.totalWage || 0)
                                      : '-'}
                                  </TableCell>
                                </TableRow>
                              )
                            }
                          )}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Box>

                  <Box
                    style={{
                      border: '1px solid #D9D9D9',
                      borderRadius: 8,
                      backgroundColor: '#fff',
                      padding: 16,
                      marginTop: 32,
                    }}
                  >
                    <Typography fontSize={18} fontWeight={'500'}>
                      Upah Rawat
                    </Typography>
                    <TableContainer style={{ marginTop: 16 }} component={Paper}>
                      <Table
                        sx={{ minWidth: 650 }}
                        size="small"
                        aria-label="simple table"
                      >
                        <TableHead>
                          <TableRow sx={{ background: '#E5E5E5' }}>
                            <TableCell className={c.th} rowSpan={2}>
                              Nama Karyawan
                            </TableCell>
                            <TableCell className={c.th} rowSpan={2}>
                              Jumlah Hari Kerja
                            </TableCell>
                            <TableCell className={c.th} rowSpan={2}>
                              Total Upah Rawat
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {(upahKaryawanResponse?.daily?.costRawat || [])?.map(
                            (
                              costRawat: {
                                employeeName: string
                                numberWorkingDay: number
                                totalMaintenanceFee: number
                              },
                              index: number
                            ) => {
                              return (
                                <TableRow
                                  // key={row?.user?.id! + `${i}`}
                                  sx={{
                                    borderWidth: 0.5,
                                    borderColor: '#E5E5E5',
                                  }}
                                >
                                  <TableCell
                                    className={c.td}
                                    component="th"
                                    scope="row"
                                  >
                                    {costRawat?.employeeName || '-'}
                                  </TableCell>
                                  <TableCell className={c.td}>
                                    {costRawat?.numberWorkingDay || '-'}
                                  </TableCell>
                                  <TableCell className={c.td}>
                                    {costRawat?.totalMaintenanceFee != undefined
                                      ? rupiah.format(
                                          costRawat?.totalMaintenanceFee || 0
                                        )
                                      : '-'}
                                  </TableCell>
                                </TableRow>
                              )
                            }
                          )}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Box>

                  <Box
                    style={{
                      border: '1px solid #D9D9D9',
                      borderRadius: 8,
                      backgroundColor: '#fff',
                      padding: 16,
                      marginTop: 32,
                    }}
                  >
                    <Typography fontSize={18} fontWeight={'500'}>
                      Total Upah
                    </Typography>
                    <TableContainer style={{ marginTop: 16 }} component={Paper}>
                      <Table
                        sx={{ minWidth: 650 }}
                        size="small"
                        aria-label="simple table"
                      >
                        <TableHead>
                          <TableRow sx={{ background: '#E5E5E5' }}>
                            <TableCell className={c.th} rowSpan={2}>
                              Upah Panen
                            </TableCell>
                            <TableCell className={c.th} rowSpan={2}>
                              Upah Rawat
                            </TableCell>
                            <TableCell className={c.th} rowSpan={2}>
                              Total Upah
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          <TableRow
                            // key={row?.user?.id! + `${i}`}
                            sx={{ borderWidth: 0.5, borderColor: '#E5E5E5' }}
                          >
                            <TableCell
                              className={c.td}
                              component="th"
                              scope="row"
                            >
                              {upahKaryawanResponse?.daily?.totalCost
                                ?.costPanen != undefined
                                ? rupiah.format(
                                    upahKaryawanResponse?.daily?.totalCost
                                      ?.costPanen
                                  )
                                : '-'}
                            </TableCell>
                            <TableCell className={c.td}>
                              {upahKaryawanResponse?.daily?.totalCost
                                ?.costRawat != undefined
                                ? rupiah.format(
                                    upahKaryawanResponse?.daily?.totalCost
                                      ?.costRawat || 0
                                  )
                                : '-'}
                            </TableCell>
                            <TableCell className={c.td}>
                              {upahKaryawanResponse?.daily?.totalCost
                                ?.totalCost != undefined
                                ? rupiah.format(
                                    upahKaryawanResponse?.daily?.totalCost
                                      ?.totalCost || 0
                                  )
                                : '-'}
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Box>
                </>
              )}

              {value === 'two' && (
                <>
                  <Box
                    style={{
                      border: '1px solid #D9D9D9',
                      borderRadius: 8,
                      backgroundColor: '#fff',
                      padding: 16,
                    }}
                  >
                    <Typography fontSize={18} fontWeight={'500'}>
                      Upah Panen
                    </Typography>
                    <TableContainer style={{ marginTop: 16 }} component={Paper}>
                      <Table
                        sx={{ minWidth: 650 }}
                        size="small"
                        aria-label="simple table"
                      >
                        <TableHead>
                          <TableRow sx={{ background: '#E5E5E5' }}>
                            <TableCell className={c.th} rowSpan={2}>
                              Nama Karyawan
                            </TableCell>
                            <TableCell className={c.th} rowSpan={2}>
                              Tahun Tanam
                            </TableCell>
                            <TableCell className={c.th} rowSpan={2}>
                              Hari Kerja
                            </TableCell>
                            <TableCell className={c.th} rowSpan={2}>
                              JJG (Kg)
                            </TableCell>
                            <TableCell className={c.th} rowSpan={2}>
                              Upah Borongan (Rp)
                            </TableCell>
                            <TableCell className={c.th} rowSpan={2}>
                              Insentif HK (Rp)
                            </TableCell>
                            <TableCell className={c.th} rowSpan={2}>
                              Natura Beras (Kg)
                            </TableCell>
                            <TableCell className={c.th} rowSpan={2}>
                              Total Upah Panen
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {(
                            upahKaryawanResponse?.borongan?.costPanen || []
                          )?.map(
                            (
                              costPanen: CostPanenBoronganType,
                              index: number
                            ) => {
                              return (
                                <TableRow
                                  // key={row?.user?.id! + `${i}`}
                                  sx={{
                                    borderWidth: 0.5,
                                    borderColor: '#E5E5E5',
                                  }}
                                >
                                  <TableCell
                                    className={c.td}
                                    component="th"
                                    scope="row"
                                  >
                                    {costPanen?.employeeName || '-'}
                                  </TableCell>
                                  <TableCell className={c.td}>
                                    {costPanen?.plantingYear || '-'}
                                  </TableCell>
                                  <TableCell className={c.td}>
                                    {costPanen?.workingDay || '-'}
                                  </TableCell>
                                  <TableCell className={c.td}>
                                    {costPanen?.bunchKg || '-'}
                                  </TableCell>
                                  <TableCell className={c.td}>
                                    {costPanen?.boronganWage != undefined
                                      ? rupiah.format(
                                          costPanen?.boronganWage || 0
                                        )
                                      : '-'}
                                  </TableCell>
                                  <TableCell className={c.td}>
                                    {costPanen?.incentiveHk != undefined
                                      ? rupiah.format(
                                          costPanen?.incentiveHk || 0
                                        )
                                      : '-'}
                                  </TableCell>
                                  <TableCell className={c.td}>
                                    {costPanen?.natureKg != undefined
                                      ? rupiah.format(costPanen?.natureKg || 0)
                                      : '-'}
                                  </TableCell>
                                  <TableCell className={c.td}>
                                    {costPanen?.totalWage != undefined
                                      ? rupiah.format(costPanen?.totalWage || 0)
                                      : '-'}
                                  </TableCell>
                                </TableRow>
                              )
                            }
                          )}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Box>

                  <Box
                    style={{
                      border: '1px solid #D9D9D9',
                      borderRadius: 8,
                      backgroundColor: '#fff',
                      padding: 16,
                      marginTop: 32,
                    }}
                  >
                    <Typography fontSize={18} fontWeight={'500'}>
                      Upah Rawat
                    </Typography>
                    <TableContainer style={{ marginTop: 16 }} component={Paper}>
                      <Table
                        sx={{ minWidth: 650 }}
                        size="small"
                        aria-label="simple table"
                      >
                        <TableHead>
                          <TableRow sx={{ background: '#E5E5E5' }}>
                            <TableCell className={c.th} rowSpan={2}>
                              Nama Karyawan
                            </TableCell>
                            <TableCell className={c.th} rowSpan={2}>
                              Sub Aktivitas
                            </TableCell>
                            <TableCell className={c.th} rowSpan={2}>
                              Satuan
                            </TableCell>
                            <TableCell className={c.th} rowSpan={2}>
                              Hasil Kerja
                            </TableCell>
                            <TableCell className={c.th} rowSpan={2}>
                              Total Upah Rawat
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {(
                            upahKaryawanResponse?.borongan?.costRawat || []
                          )?.map(
                            (
                              costRawat: {
                                employeeName: string
                                subActivityName: string
                                unit: string
                                workResult: number
                                totalMaintenanceFee: number
                              },
                              index: number
                            ) => {
                              return (
                                <TableRow
                                  // key={row?.user?.id! + `${i}`}
                                  sx={{
                                    borderWidth: 0.5,
                                    borderColor: '#E5E5E5',
                                  }}
                                >
                                  <TableCell
                                    className={c.td}
                                    component="th"
                                    scope="row"
                                  >
                                    {costRawat?.employeeName || '-'}
                                  </TableCell>
                                  <TableCell className={c.td}>
                                    {costRawat?.subActivityName || '-'}
                                  </TableCell>
                                  <TableCell className={c.td}>
                                    {costRawat?.unit || '-'}
                                  </TableCell>
                                  <TableCell className={c.td}>
                                    {costRawat?.workResult || '-'}
                                  </TableCell>
                                  <TableCell className={c.td}>
                                    {costRawat?.totalMaintenanceFee != undefined
                                      ? rupiah.format(
                                          costRawat?.totalMaintenanceFee || 0
                                        )
                                      : '-'}
                                  </TableCell>
                                </TableRow>
                              )
                            }
                          )}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Box>

                  <Box
                    style={{
                      border: '1px solid #D9D9D9',
                      borderRadius: 8,
                      backgroundColor: '#fff',
                      padding: 16,
                      marginTop: 32,
                    }}
                  >
                    <Typography fontSize={18} fontWeight={'500'}>
                      Total Upah
                    </Typography>
                    <TableContainer style={{ marginTop: 16 }} component={Paper}>
                      <Table
                        sx={{ minWidth: 650 }}
                        size="small"
                        aria-label="simple table"
                      >
                        <TableHead>
                          <TableRow sx={{ background: '#E5E5E5' }}>
                            <TableCell className={c.th} rowSpan={2}>
                              Upah Panen
                            </TableCell>
                            <TableCell className={c.th} rowSpan={2}>
                              Upah Rawat
                            </TableCell>
                            <TableCell className={c.th} rowSpan={2}>
                              Total Upah
                            </TableCell>
                            <TableCell className={c.th} rowSpan={2}>
                              Natura (Kg)
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          <TableRow
                            // key={row?.user?.id! + `${i}`}
                            sx={{ borderWidth: 0.5, borderColor: '#E5E5E5' }}
                          >
                            <TableCell
                              className={c.td}
                              component="th"
                              scope="row"
                            >
                              {upahKaryawanResponse?.borongan?.totalCost
                                ?.costPanen != undefined
                                ? rupiah.format(
                                    upahKaryawanResponse?.borongan?.totalCost
                                      ?.costPanen || 0
                                  )
                                : '-'}
                            </TableCell>
                            <TableCell className={c.td}>
                              {upahKaryawanResponse?.borongan?.totalCost
                                ?.costRawat != undefined
                                ? rupiah.format(
                                    upahKaryawanResponse?.borongan?.totalCost
                                      ?.costRawat || 0
                                  )
                                : '-'}
                            </TableCell>
                            <TableCell className={c.td}>
                              {upahKaryawanResponse?.borongan?.totalCost
                                ?.totalCost != undefined
                                ? rupiah.format(
                                    upahKaryawanResponse?.borongan?.totalCost
                                      ?.totalCost || 0
                                  )
                                : '-'}
                            </TableCell>
                            <TableCell className={c.td}>
                              {upahKaryawanResponse?.borongan?.totalCost
                                ?.natura || '-'}
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Box>
                </>
              )}
            </Grid>
          </Grid>
        </div>
      ) : (
        <EmptyStateModule
          orgName="Upah Karyawan"
          moduleName="Upah Karyawan"
          {...props}
        />
      )}
      {statusNetwork === 'Offline' && (
        <ConfirmationDialog
          disableOuterClick
          variant={'error'}
          open={openErr}
          title={'Periksa internet atau server anda'}
          onClickOuterDialog={() => setErr(false)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              setErr(false)
            },
          }}
        />
      )}
    </Container>
  )
}

const WageScreenFinal: React.FC<ComponentProps> = (props) => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    report: {
      reportWageEmployee: useAccessValue(
        roleModules,
        Access.REPORT_WAGE_EMPLOYEE
      ),
    },
  }
  useEffect(() => {
    if (access?.report?.reportWageEmployee === false) {
      props?.router?.replace('/404')
    }
  }, [access?.report?.reportWageEmployee])
  return access?.report?.reportWageEmployee ? <WageScreen {...props} /> : <></>
}

export default withRouter(WageScreenFinal)
