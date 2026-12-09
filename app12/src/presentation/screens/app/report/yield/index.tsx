import { ComponentProps } from '@app/model/ComponentProps'
import React, { useEffect, useState } from 'react'
import { Container, Grid, IconButton, InputAdornment, TextField, Typography } from '@mui/material'
import SelectBox from '@app/presentation/components/select-box'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import SearchIcon from '@mui/icons-material/Search';
import { LocalizationProvider, MobileDatePicker } from '@mui/lab'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import TodayIcon from '@mui/icons-material/Today'
import EmptyStateModule from '@app/presentation/components/empty-state'
import { Theme } from '@mui/material/styles'
import makeStyles from '@mui/styles/makeStyles'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import { monthList } from '@app/presentation/utils/data'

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
}))

const YieldScreen: React.FC<ComponentProps> = props => {
  const c = useStyles()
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

  const [dateYear, setDateYear] = useState({
    dateYear: null,
    dateYearString: '',
  })
  const yieldIframe = props?.db?.ePlantation?.dashboard?.yieldTable?.data?.iframe
  async function getYieldReport() {
    await props?.dispatch?.ePlantation?.dashboard?.getDasboardYieldTable({
      date: date?.dateString,
      month: month?.id,
      year: dateYear?.dateYearString?.split('-')[0],
      organizationId: org,
      divisionId: divs,
      search: search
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
      if ((org && divs && search && month?.id && dateYear?.dateYearString ) || (org && divs && month && dateYear?.dateYearString ) || (date?.dateString))
        getYieldReport()
    }, 1000);
    return () => clearTimeout(delayDebounceFn);
  }, [org, divs, date?.dateString, search, month?.id, dateYear?.dateYearString])

  return (
    <Container maxWidth={false}>
      <Typography variant={"h1"}>Yield</Typography>
      <Grid container spacing={1}>
        <Grid item xs={12} md={12}>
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
      </Grid>
      <Grid container spacing={1}>
        <Grid item xs={12} md={2.4}>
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
            placeholder={<span>Pilih Organisasi <span style={{ color: "red" }}>*</span></span>}
          />
        </Grid>
        <Grid item xs={12} md={2.4}>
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
            placeholder={<span>Pilih Divisi <span style={{ color: "red" }}>*</span></span>}
            disabled={!org}
            className={!org ? c?.customDisable : ""}
          />
        </Grid>
        <Grid item xs={12} md={2.4}>
          <SelectBox
            id={'month'}
            name={'month'}
            onChange={(e) => {
              const val = e?.target?.value as string
              if (val) {
                const monthNumber = monthList?.find((x: any) => x?.displayValue === val)?.id
                setMonth({ ...month, id: monthNumber!, value: val })
                setDate({ date: null, dateString: "" })
              } else {
                setMonth({ ...month, id: '', value: '' })
              }
            }}
            disabled={!divs && !org}
            className={(!divs && !org) ? c?.customDisable : ""}
            value={month?.value}
            options={monthList}
            // @ts-ignore
            placeholder={<p>Pilih Bulan<small style={{ color: "red", fontSize: 14 }}>*</small></p>}
          />
        </Grid>
        <Grid item xs={12} md={2.4}>
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <MobileDatePicker
              value={dateYear?.dateYear}
              views={['year']}
              onChange={(newValue) => {
                new Date().toJSON()
                if (newValue) {
                  // @ts-ignore
                  const dateString = newValue.toJSON().split("T")[0]
                  setDateYear({ ...dateYear, dateYear: newValue, dateYearString: dateString })
                  setDate({ date: null, dateString: "" })
                } else {
                  // @ts-ignore
                  setDateYear({ dateYear: null, dateYearString: "" })
                }
              }}
              clearable
              clearText="Reset"
              inputFormat="yyyy"
              renderInput={(params) => <TextField
                disabled={!divs && !org && !month?.id}
                className={(!divs && !org && !month?.id) ? c?.customDisable : ""}
                name="dateYear" {...params}
                InputProps={{
                  ...params.InputProps,
                  style: {
                    paddingLeft: dateYear?.dateYearString && 5
                  },
                  startAdornment: (
                    <InputAdornment position={'start'} sx={{ width: "0px !important", fontStyle: "italic", color: "#b3b3b3" }}>
                      {!dateYear?.dateYearString &&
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
        <Grid item xs={12} md={2.4}>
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
                  setDateYear({ dateYear: null, dateYearString: "" })
                  setMonth({ ...month, id: '', value: '' })
                } else {
                  // @ts-ignore
                  setDate({ date: null, dateString: "" })
                }
              }}
              clearable
              clearText="Reset"
              inputFormat="dd/MM/yyyy"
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
      <div className="mt-3">
        <Grid container spacing={3}>
          <Grid item xs={12} md={12}>
            {(org && divs && (date?.dateString || (dateYear?.dateYearString && month?.id))) ?
              <iframe style={{ boxShadow: "0px 3px 10px rgba(0, 0, 0, 0.15)", borderRadius: 8, height: "75vh" }} className="census-reporter-embed" src={yieldIframe?.includes('http://') ? yieldIframe?.replace("http", "https") : yieldIframe} width="100%" ></iframe>
              :
              <EmptyStateModule orgName='Yield' moduleName='Yield' {...props} />
            }
          </Grid>
        </Grid>
      </div>
    </Container>
  )
}

const YieldScreenFinal: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    report: {
      reportYield: useAccessValue(roleModules, Access.REPORT_YIELD),
    },
  }
  useEffect(() => {
    if (access?.report?.reportYield === false) {
      props?.router?.replace("/404")
    }
  }, [access?.report?.reportYield])
  return (
    access?.report?.reportYield ?
      <YieldScreen {...props} />
      :
      <></>
  )
}

export default YieldScreenFinal