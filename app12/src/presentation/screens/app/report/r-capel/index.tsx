import { ComponentProps } from '@app/model/ComponentProps'
import routes from '@presentation/Routes'
import React, { useEffect, useState } from 'react'
import { withRouter, NextRouter } from 'next/router'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import Container from '@mui/material/Container'
import SelectBox from '@app/presentation/components/select-box'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import { IconButton } from '@mui/material'
import { Theme } from '@mui/material/styles'
import makeStyles from '@mui/styles/makeStyles'
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import MobileDatePicker from '@mui/lab/MobileDatePicker'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import TodayIcon from '@mui/icons-material/Today'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import EmptyStateModule from '@app/presentation/components/empty-state'
import Paper from '@mui/material/Paper'
import TableContainer from '@mui/material/TableContainer'
import Table from '@mui/material/Table'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import TableBody from '@mui/material/TableBody'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import Box from '@mui/material/Box'
import { fixedTwoNum } from '@app/presentation/utils/data'
import * as _ from 'lodash'
import Button from '@app/presentation/components/button'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'

const useStyles = makeStyles((theme: Theme) => ({
  customDisable: {
    "& .MuiOutlinedInput-root": {
      color: '#515151',
      background: "#E5E5E5",
    },
    "& .MuiInputBase-input.Mui-disabled": {
      "-webkit-text-fill-color": "rgba(0, 0, 0, 0.38)",
      color: '#515151',
      background: "#E5E5E5",
      borderRadius: 'inherit',
      variant: 'outlined'
    },
    "&  .MuiFormLabel-root.Mui-disabled": {
      color: "#24272B"
    },
    "& .MuiSvgIcon-root": {
      display: "none !important"
    }
  },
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

const ChapelScreen: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()
  const [openErr, setErr] = useState(false)
  const classes = useStyles()
  const q = props?.router?.query as { organizationId: string, divisionId: string, date: string, blockId: string }
  const [org, setOrg] = useState('')
  const [search, setSearch] = useState('')
  const [subActivity, setSubActivity] = useState('')
  const [divs, setDivs] = useState('')
  const [material, setMaterial] = useState('')
  const [date, setDate] = useState({
    date: null,
    dateString: '',
  })
  const chapelTable = props?.db?.ePlantation?.dashboard?.chapelTable?.data
  async function getCapelReport() {
    if (org !== '' || divs !== '' || date.dateString !== '') {
      await props.dispatch?.ePlantation?.dashboard?.getTableChapel({
        divisionId: divs,
        date: date.dateString
      }).unwrap()
    }
  }

  const currentUser = props?.db?.user?.currentUser?.data
  const currentUserOrg = currentUser?.organization?.includes(",") ? currentUser?.organization?.split(",") : [currentUser?.organization]

  const organizationOptions = useOrganizationOptions({})
  const divisionOptions = useDivisionOptions({ organization: org })

  const orgOptions = currentUserOrg?.filter((r: any) => r === organizationOptions?.find(res => res?.id === r)?.id)?.map((r: any) => {
    const data = organizationOptions?.find(res => res?.id === r)
    return data
  })

  function TotalChapel() {
    let total = {
      totalAHa: _.sumBy(chapelTable, 'a.ha') || 0,
      totalAPercent: _.sumBy(chapelTable, 'a.percent') || 0,
      totalBHa: _.sumBy(chapelTable, 'b.ha') || 0,
      totalBPercent: _.sumBy(chapelTable, 'b.percent') || 0,
      totalCHa: _.sumBy(chapelTable, 'c.ha') || 0,
      totalCPercent: _.sumBy(chapelTable, 'c.percent') || 0,
      totalDHa: _.sumBy(chapelTable, 'd.ha') || 0,
      totalDPercent: _.sumBy(chapelTable, 'd.percent') || 0,
      totalEHa: _.sumBy(chapelTable, 'e.ha') || 0,
      totalEPercent: _.sumBy(chapelTable, 'e.percent') || 0,
      totalFHa: _.sumBy(chapelTable, 'f.ha') || 0,
      totalFPercent: _.sumBy(chapelTable, 'f.percent') || 0
    };
    return (
      <TableRow
        sx={{ borderWidth: 0.5, borderColor: "#E5E5E5" }}
      >
        <TableCell className={classes.td} >Total</TableCell>
        <TableCell className={classes.td} >{fixedTwoNum(total.totalAHa) || 0}</TableCell>
        <TableCell className={classes.td} >{fixedTwoNum(total.totalAPercent) || 0}</TableCell>
        <TableCell className={classes.td} >{fixedTwoNum(total.totalBHa) || 0}</TableCell>
        <TableCell className={classes.td} >{fixedTwoNum(total.totalBPercent) || 0}</TableCell>
        <TableCell className={classes.td} >{fixedTwoNum(total.totalCHa) || 0}</TableCell>
        <TableCell className={classes.td} >{fixedTwoNum(total.totalCPercent) || 0}</TableCell>
        <TableCell className={classes.td} >{fixedTwoNum(total.totalDHa) || 0}</TableCell>
        <TableCell className={classes.td} >{fixedTwoNum(total.totalDPercent) || 0}</TableCell>
        <TableCell className={classes.td} >{fixedTwoNum(total.totalEHa) || 0}</TableCell>
        <TableCell className={classes.td} >{fixedTwoNum(total.totalEPercent) || 0}</TableCell>
        <TableCell className={classes.td} >{fixedTwoNum(total.totalFHa) || 0}</TableCell>
        <TableCell className={classes.td} >{fixedTwoNum(total.totalFPercent) || 0}</TableCell>
      </TableRow>
    )
  }

  useEffect(() => {
    setOrg(q?.organizationId)
    setDivs(q?.divisionId)
  }, [q?.organizationId, q?.divisionId])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (org && divs && date?.dateString) {
        getCapelReport()
      }
    }, 1000)
    return () => clearTimeout(delayDebounceFn);
  }, [org, divs, date?.dateString])

  return (
    <Container maxWidth={false}>
      <Typography variant="h1">Laporan Kapel dan Pusingan</Typography>
      <Grid container spacing={1}>
        <Grid item xs={12} md={4}>
          <SelectBox
            id={'organizationId'}
            name={'organizationId'}
            // @ts-ignore
            placeholder={<span>Pilih Organisasi <span style={{ color: "red" }}>*</span></span>}
            onChange={(e) => {
              const val = e?.target?.value as string
              setOrg(val)
              setDivs('')
            }}
            value={org}
            options={orgOptions[0] === undefined ? organizationOptions : orgOptions}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <SelectBox
            id={'divisionId'}
            name={'divisi'}
            options={divisionOptions}
            // @ts-ignore
            placeholder={<span>Pilih Divisi <span style={{ color: "red" }}>*</span></span>}
            onChange={(e) => {
              const val = e?.target?.value as string
              setDivs(val)
              setSubActivity('')
            }}
            value={divs}
            disabled={!org}
            className={!org ? classes?.customDisable : ""}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <MobileDatePicker
              // label=""
              value={date?.date}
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
              inputFormat="dd/MM/yyyy"
              disabled={!org && !divs}
              className={!org && !divs ? classes?.customDisable : ""}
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
                        <span>Pilih Tanggal <span style={{ color: "red" }}>*</span></span>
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
      </Grid>
      <div className='mt-3'>

        <Grid container spacing={3}>
          <Grid item xs={12} md={12}>
            {
              (org && divs && date?.dateString) ?
                <Box>
                  <div style={{ display: 'flex', justifyContent: 'end' }}>
                    <Button onClick={async () => {
                      const r = await props.dispatch.ePlantation.dashboard.exportChapel({ divisionId: divs, date: date.dateString })
                      //@ts-ignore
                      if (r?.error) {
                        setErr(true)
                      }
                    }}>Export</Button>
                  </div>
                  <div style={{ display: 'grid' }}>
                    <TableContainer component={Paper} className="my-5">
                      <Table sx={{ minWidth: 650 }} size="small" aria-label="simple table" style={{ position: "relative" }}>
                        <TableHead >
                          <TableRow sx={{ background: "#E5E5E5", }}>
                            <TableCell className={classes.th} rowSpan={2}>Rotasi (Hari)</TableCell>
                            <TableCell className={classes.th} rowSpan={2}>Kapel A [Senin] (Ha)</TableCell>
                            <TableCell className={classes.th} rowSpan={2}>Kapel A [Senin] (%)</TableCell>
                            <TableCell className={classes.th} rowSpan={2}>Kapel B [Selasa] (Ha)</TableCell>
                            <TableCell className={classes.th} rowSpan={2}>Kapel B [Selasa] (%)</TableCell>
                            <TableCell className={classes.th} rowSpan={2}>Kapel C [Rabu] (Ha)</TableCell>
                            <TableCell className={classes.th} rowSpan={2}>Kapel C [Rabu] (%)</TableCell>
                            <TableCell className={classes.th} rowSpan={2}>Kapel D [Kamis] (Ha)</TableCell>
                            <TableCell className={classes.th} rowSpan={2}>Kapel D [Kamis] (%)</TableCell>
                            <TableCell className={classes.th} rowSpan={2}>Kapel E [Jumat] (Ha)</TableCell>
                            <TableCell className={classes.th} rowSpan={2}>Kapel E [Jumat] (%)</TableCell>
                            <TableCell className={classes.th} rowSpan={2}>Kapel F [Sabtu] (Ha)</TableCell>
                            <TableCell className={classes.th} rowSpan={2}>Kapel F [Sabtu] (%)</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody >
                          {
                            chapelTable?.map((row: any, i: any) => (
                              <TableRow
                                key={row?.poNumber! + `${i}`}
                                sx={{ borderWidth: 0.5, borderColor: "#E5E5E5" }}
                              >
                                <TableCell className={classes.td} style={{ whiteSpace: 'pre' }}>Pusingan {row?.rotation || '-'}</TableCell>
                                <TableCell className={classes.td} >{fixedTwoNum(row?.a?.ha) || 0}</TableCell>
                                <TableCell className={classes.td} >{fixedTwoNum(row?.a?.percent) || 0}</TableCell>
                                <TableCell className={classes.td} >{fixedTwoNum(row?.b?.ha) || 0}</TableCell>
                                <TableCell className={classes.td} >{fixedTwoNum(row?.b?.percent) || 0}</TableCell>
                                <TableCell className={classes.td} >{fixedTwoNum(row?.c?.ha) || 0}</TableCell>
                                <TableCell className={classes.td} >{fixedTwoNum(row?.c?.percent) || 0}</TableCell>
                                <TableCell className={classes.td} >{fixedTwoNum(row?.d?.ha) || 0}</TableCell>
                                <TableCell className={classes.td} >{fixedTwoNum(row?.d?.percent) || 0}</TableCell>
                                <TableCell className={classes.td} >{fixedTwoNum(row?.e?.ha) || 0}</TableCell>
                                <TableCell className={classes.td} >{fixedTwoNum(row?.e?.percent) || 0}</TableCell>
                                <TableCell className={classes.td} >{fixedTwoNum(row?.f?.ha) || 0}</TableCell>
                                <TableCell className={classes.td} >{fixedTwoNum(row?.f?.percent) || 0}</TableCell>
                              </TableRow>
                            ))
                          }
                          {TotalChapel()}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </div>
                </Box>
                :
                <EmptyStateModule orgName='Kapel' moduleName='Kapel' {...props} />
            }
          </Grid>
        </Grid>
      </div>
      {statusNetwork === 'Offline' &&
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
            }
          }}
        />
      }
    </Container>
  )

}


const ChapelScreenFinal: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    report: {
      reportChapel: useAccessValue(roleModules, Access.REPORT_CHAPEL),
    },
  }
  useEffect(() => {
    if (access?.report?.reportChapel === false) {
      props?.router?.replace("/404")
    }
  }, [access?.report?.reportChapel])
  return (
    access?.report?.reportChapel ?
      <ChapelScreen {...props} />
      :
      <></>
  )
}

export default withRouter(ChapelScreenFinal);