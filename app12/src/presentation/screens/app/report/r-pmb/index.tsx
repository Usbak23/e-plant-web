import { ComponentProps } from '@app/model/ComponentProps'
import React, { useEffect, useState } from 'react'
import { withRouter } from 'next/router'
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
import { useEmployeeOptionsAutoboxReused } from '@domain/redux/e-plantation/employee/hook'
import AutocompleteSingleBoxed from '@app/presentation/components/autocomplete-single-boxed'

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

const RPMBReportScreen: React.FC<ComponentProps> = props => {
  const c = useStyles()
  const q = props?.router?.query as {
    organizationId: string,
    divisionId: string,
    year: string | null,
    yearString: string,
    monthId: string | number,
    monthValue: string
  }
  const [org, setOrg] = useState('')
  const [search, setSearch] = useState('')
  const [divs, setDivs] = useState('')
  const [month, setMonth] = useState({
    id: "",
    value: "",
  })
  const [dateYear, setDateYear] = useState({
    dateYear: null,
    dateYearString: '',
  })
  const [userId, setUserId] = useState('')

  const RPMBReport = props?.db?.ePlantation?.dashboard?.bpbksTable?.data?.iframe
  async function getRPMBReport() {
    await props?.dispatch?.ePlantation?.dashboard?.getDasboardBPBKSTable({
      organizationId: org,
      divisionId: divs,
      year: dateYear?.dateYearString?.split('-')[0],
      month: month?.id,
      userid: userId,
      search: search
    }).unwrap()
  }

  const currentUser = props?.db?.user?.currentUser?.data
  const currentUserOrg = currentUser?.organization?.includes(",") ? currentUser?.organization?.split(",") : [currentUser?.organization]
  const organizationOptions = useOrganizationOptions({})
  const divisionOptions = useDivisionOptions({ organization: org })
  const mandorOptions = useEmployeeOptionsAutoboxReused({ division: divs })

  const orgOptions = currentUserOrg?.filter((r: any) => r === organizationOptions?.find(res => res?.id === r)?.id)?.map((r: any) => {
    const data = organizationOptions?.find(res => res?.id === r)
    return data
  })

  useEffect(() => {
    setOrg(q?.organizationId)
    setDivs(q?.divisionId)
    setMonth((prev: any) => {
      return {
        ...prev,
        id: q?.monthId,
        value: q?.monthValue
      }
    })
    if (q?.year && q?.yearString) {
      setDateYear((prev: any) => {
        return {
          ...prev,
          //@ts-ignore
          dateYear: new Date(q.year),
          dateYearString: q?.yearString
        }
      })
    }


  }, [q?.organizationId, q?.divisionId, q?.year, q?.monthId, q?.monthValue, q?.year, q?.yearString])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if ((org && divs && search && userId) || (org && divs && userId))
        getRPMBReport()
    }, 1000);
    return () => clearTimeout(delayDebounceFn);
  }, [org, divs, search, userId, month?.id, dateYear?.dateYearString])

  return (
    <Container maxWidth={false}>
      <Typography variant={"h1"}>Rekapitulasi Pemeriksaan Mutu Buah (R-PMB)</Typography>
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
          <AutocompleteSingleBoxed
            id={'userId'}
            name={'userId'}
            placeholder={'Pilih Mandor'}
            options={mandorOptions}
            fullWidth
            label={''}
            disabled={(!org && !divs)}
            className={(!org && !divs) ? c?.customDisable : ""}
            isOptionEqualToValue={(option, value) => option.value === value.value}
            getOptionLabel={(option) => option.value}
            onChange={(event, value) => {
              const v = value?.value as string
              setUserId(v)
            }}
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
              } else {
                setMonth({ ...month, id: '', value: '' })
              }
            }}
            value={month?.value}
            label={''}
            options={monthList}
            disabled={!divs && !org}
            className={(!divs && !org) ? c?.customDisable : ""}
            // @ts-ignore
            placeholder={<p>Pilih Bulan<small style={{ color: "red", fontSize: 14 }}>*</small></p>}

          />
        </Grid>
        <Grid item xs={12} md={2.4}>
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <MobileDatePicker
              // label=""
              value={dateYear?.dateYear}
              views={['year']}
              onChange={(newValue) => {
                new Date().toJSON()
                if (newValue) {
                  // @ts-ignore
                  const dateString = newValue.toJSON().split("T")[0]
                  setDateYear({ ...dateYear, dateYear: newValue, dateYearString: dateString })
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

      </Grid>
      <div className="mt-3">
        <Grid container spacing={3}>
          <Grid item xs={12} md={12}>
            {(org && divs && userId && ((dateYear?.dateYearString && month?.id))) ?
              <iframe style={{ boxShadow: "0px 3px 10px rgba(0, 0, 0, 0.15)", borderRadius: 8, height: "75vh" }} className="census-reporter-embed" src={RPMBReport?.includes('http://') ? RPMBReport?.replace("http", "https") : RPMBReport} width="100%" ></iframe>
              :
              <EmptyStateModule orgName='R-PMB' moduleName='R-PMB' {...props} />
            }
          </Grid>
        </Grid>
      </div>
    </Container>
  )
}


const RPMBReportScreenFinal: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    report: {
      reportRPMB: useAccessValue(roleModules, Access.REPORT_R_PMB),
    },
  }
  useEffect(() => {
    if (access?.report?.reportRPMB === false) {
      props?.router?.replace("/404")
    }
  }, [access?.report?.reportRPMB])
  return (
    access?.report?.reportRPMB ?
      <RPMBReportScreen {...props} />
      :
      <></>
  )
}

export default withRouter(RPMBReportScreenFinal);