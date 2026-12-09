import { ComponentProps } from '@app/model/ComponentProps'
import routes from '@presentation/Routes'
import React, { useEffect, useState } from 'react'
import { withRouter, NextRouter } from 'next/router'
import { Autocomplete, Box, CircularProgress, Container, Grid, IconButton, InputAdornment, TextField, Typography } from '@mui/material'
import SelectBox from '@app/presentation/components/select-box'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import { monthList } from '@app/presentation/utils/data'
import Button from '@app/presentation/components/button'
import SearchIcon from '@mui/icons-material/Search';
import { LocalizationProvider, MobileDatePicker } from '@mui/lab'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import TodayIcon from '@mui/icons-material/Today'
import EmptyStateModule from '@app/presentation/components/empty-state'
import Paper from '@mui/material/Paper'
import TableContainer from '@mui/material/TableContainer'
import Table from '@mui/material/Table'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import TableBody from '@mui/material/TableBody'
import { Theme } from "@mui/material/styles";
import makeStyles from "@mui/styles/makeStyles";
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'

const useStyles = makeStyles((theme: Theme) => ({
  td: { borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },
  th: { borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },

  emptyWrapper: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    flexFlow: "column",
    height: "70vh",
  },
  subContent: {
    color: '#F0B10D',
    fontSize: 14,
    fontWeight: 600,
    textDecoration: 'none'
  },
}))

const RKBTakecareMaterialScreen: React.FC<ComponentProps> = props => {
  const s = useStyles()
  const q = props?.router?.query as { year: string, month: string, blockId: string, subActivityId: string }
  const [org, setOrg] = useState('')
  const [search, setSearch] = useState('')
  const [divs, setDivs] = useState('')
  const [month, setMonth] = useState({
    id: "",
    value: "",
  })
  const [date, setDate] = useState({
    date: null,
    dateString: '',
  })
  const rkbTakecareMaterialReport = props?.db?.ePlantation?.dashboard?.rkbTableMaterial?.data
  async function getRKBTakecare() {
    await props?.dispatch?.ePlantation?.dashboard?.getDasboardRKBMaterial({
      year: q?.year,
      month: q?.month,
      blockId: q?.blockId,
      subActivityId: q?.subActivityId
    }).unwrap()
  }

  const currentUser = props?.db?.user?.currentUser?.data
  const currentUserOrg = currentUser?.organization?.includes(",") ? currentUser?.organization?.split(",") : [currentUser?.organization]

  const organizationOptions = useOrganizationOptions({})
  const divisionOptions = useDivisionOptions({ organization: org })

  const orgOptions = currentUserOrg?.filter((r: any) => r === organizationOptions?.find(res => res?.id === r)?.id)?.map((r: any) => {
    const data = organizationOptions?.find(res => res?.id === r)
    return data
  })

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (q?.year && q?.month && q?.blockId && q?.subActivityId)
        getRKBTakecare()
    }, 1000);
    return () => clearTimeout(delayDebounceFn);
  }, [q?.year, q?.month, q?.blockId, q?.subActivityId])

  return (
    <Container maxWidth={false}>
      <Typography variant={"h1"}>{rkbTakecareMaterialReport ? `${rkbTakecareMaterialReport?.subActivity?.name || "-"} - ${rkbTakecareMaterialReport?.block?.code || '-'}` : ""}</Typography>
      {/* <Grid container spacing={1}> */}
      {/* <Grid item xs={12} md={4}>
          <TextField
            // label=""
            onChange={(e) => { setSearch(e?.target?.value) }}
            placeholder="Masukkan kata kunci"
            InputProps={{
              type: 'search',
              endAdornment: <InputAdornment position="end">
                <IconButton>
                  <SearchIcon />
                </IconButton>
              </InputAdornment>
            }}
          />
        </Grid>
        <Grid item xs={12} md={2}>
          <SelectBox
            id={'organizationId'}
            name={'organizationId'}
            onChange={(e) => {
              const val = e?.target?.value as string
              setOrg(val)
              setDivs('')
            }}
            value={org}
            // label={''}
            options={orgOptions[0] === undefined ? organizationOptions : orgOptions}
            // @ts-ignore
            // placeholder={'Pilih Organisasi'}
            placeholder={<p>Pilih Organisasi<small style={{ color: "red", fontSize: 14 }}>*</small></p>}
          />
        </Grid>
        <Grid item xs={12} md={2}>
          <SelectBox
            id={'divisi'}
            name={'divisi'}
            onChange={(e) => {
              const val = e?.target?.value as string
              setDivs(val)
            }}
            value={divs}
            // label={''}
            options={divisionOptions}
            // @ts-ignore
            placeholder={<p>Pilih Divisi<small style={{ color: "red", fontSize: 14 }}>*</small></p>}
            // placeholder={'Pilih Divisi'}
            disabled={org === ''}
          />
        </Grid>
        <Grid item xs={12} md={2}>
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <MobileDatePicker
              // label=""
              value={date?.date}
              views={['year']}
              onChange={(newValue) => {
                new Date().toJSON()
                if (newValue) {
                  // @ts-ignore
                  const dateString = newValue.toJSON().split("T")[0]
                  setDate({ ...date, date: newValue, dateString: dateString })
                } else {
                  // @ts-ignore
                  setDate({ date: null, dateString: "" })
                }
              }}
              clearable
              clearText="Reset"
              inputFormat="yyyy"
              renderInput={(params) => <TextField
                disabled
                name="date" {...params}
                InputProps={{
                  ...params.InputProps,
                  style: {
                    paddingLeft: date?.dateString && 5
                  },
                  startAdornment: (
                    <InputAdornment position={'start'} sx={{ width: "0px !important", fontStyle: "italic", color: "#b3b3b3" }}>
                      {!date?.dateString &&
                        <span>Pilih Tahun <span style={{ color: "red" }}>*</span></span>
                      }
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position={'end'}>
                      <TodayIcon />
                    </InputAdornment>
                  )
                }} />}
            />
          </LocalizationProvider>
        </Grid>
        <Grid item xs={12} md={2}>
          <SelectBox
            id={'month'}
            name={'month'}
            onChange={(e) => {
              const val = e?.target?.value as string
              if (val) {
                const monthNumber = monthList?.find((x: any) => x?.displayValue === val)?.id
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
            placeholder={<p>Pilih Bulan<small style={{ color: "red", fontSize: 14 }}>*</small></p>}
          />
        </Grid> */}
      {/* <Grid item xs={12} md={1.2}>
            <div style={{ height: "100%", display: "flex", alignItems: "center", marginBottom: 42 }}>
              <Button style={{ height: "fit-content" }}>Export .xls</Button>
            </div>
          </Grid> */}
      {/* </Grid> */}
      <div className="mt-3">
        <Grid container spacing={3}>
          <Grid item xs={12} md={12}>
            {(q?.year && q?.month && q?.blockId && q?.subActivityId && (rkbTakecareMaterialReport && rkbTakecareMaterialReport?.material?.length > 0)) ?
              <Box>
                <>
                  <TableContainer component={Paper} className="my-5">
                    <Table sx={{ minWidth: 650 }} size="small" aria-label="simple table" style={{ position: "relative" }}>
                      <TableHead >
                        <TableRow sx={{ background: "#E5E5E5", }}>
                          <TableCell className={s.th} rowSpan={2}>Nama Material</TableCell>
                          <TableCell className={s.th} rowSpan={2}>Jumlah Material Rencana</TableCell>
                          <TableCell className={s.th} rowSpan={2}>Jumlah Material Realisasi</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody >
                        {
                          rkbTakecareMaterialReport?.material?.map((row: any, i: any) => (
                            <TableRow
                              key={row?.poNumber! + `${i}`}
                              sx={{ borderWidth: 0.5, borderColor: "#E5E5E5" }}
                            >
                              <TableCell className={s.td} >{row?.materialName || '-'}</TableCell>
                              <TableCell className={s.td} >{row?.qtyPlanning || '0'}</TableCell>
                              <TableCell className={s.td} >{row?.qtyRealization || '0'}</TableCell>
                            </TableRow>
                          ))
                        }
                        {/* {
                          loading === true && (
                            <TableRow style={{ position: "absolute", top: "50%", left: "50%" }}>
                              <TableCell className={'text-center'} colSpan={12} >
                                <CircularProgress sx={{
                                  position: 'absolute',
                                }}
                                />
                              </TableCell>
                            </TableRow>
                          )
                        } */}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </>
              </Box>
              :
              <EmptyStateModule orgName='Rencana Kerja Bulanan (RKB) Rawat Material' moduleName='Rencana Kerja Bulanan (RKB) Rawat Material' {...props} />
            }
          </Grid>
        </Grid>
      </div>
    </Container>
    // <div id={'dashboard'} data-cy={'dashboard-0408280921'}>
    //   <div className='px-4 mx-4'>

    //   </div>
    // </div >
  )
}

const RKBTakecareMaterialScreenFinal: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    report: {
      reportRKBTakeCare: useAccessValue(roleModules, Access.REPORT_RKB_TAKECARE),
    },
  }
  useEffect(() => {
    if (access?.report?.reportRKBTakeCare === false) {
      props?.router?.replace("/404")
    }
  }, [access?.report?.reportRKBTakeCare])
  return (
    access?.report?.reportRKBTakeCare ?
      <RKBTakecareMaterialScreen {...props} />
      :
      <></>
  )
}

export default withRouter(RKBTakecareMaterialScreenFinal);