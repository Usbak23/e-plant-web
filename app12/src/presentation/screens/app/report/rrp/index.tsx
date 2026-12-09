import { ComponentProps } from '@app/model/ComponentProps'
import routes from '@presentation/Routes'
import React, { useEffect, useState } from 'react'
import { withRouter, NextRouter } from 'next/router'
import { Autocomplete, Container, Grid, IconButton, InputAdornment, TextField, Typography } from '@mui/material'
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
import { Theme } from '@mui/material/styles'
import makeStyles from '@mui/styles/makeStyles'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'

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

const RRPScreen: React.FC<ComponentProps> = props => {
  const q = props?.router?.query as { organizationId: string, divisionId: string, date: string, dateString: string }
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
  const RRPIframe = props?.db?.ePlantation?.dashboard?.rrpTable?.data?.iframe
  async function getRRPReport() {
    await props?.dispatch?.ePlantation?.dashboard?.getDasboardRrp({
      date: date?.dateString,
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
    setOrg(q?.organizationId)
    setDivs(q?.divisionId)
    if (q?.date) {

      setDate((prev: any) => {
        return {
          ...prev,
          date: new Date(q.date),
          dateString: q.date
        }
      })
    }

  }, [q?.organizationId, q?.divisionId, q?.date])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if ((org && divs && date?.dateString && search) || (org && divs && date?.dateString))
        getRRPReport()
    }, 1000);
    return () => clearTimeout(delayDebounceFn);
  }, [org, divs, date?.dateString, search])
  // useEffect(() => {
  //   if (orgOptions?.length > 0)
  //     setOrg(orgOptions[0]?.value)
  // }, [orgOptions[0] !== undefined])
  // useEffect(() => {
  //   if (divisionOptions?.length > 0)
  //     // @ts-ignore
  //     setDivs(divisionOptions[0]?.value)
  // }, [divisionOptions])

  return (
    <Container maxWidth={false}>
      <Typography variant={"h1"}>RRP (Rencana dan Realisasi Produk Harian)</Typography>
      <Grid container spacing={1}>
        <Grid item xs={12} md={6}>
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
            placeholder={<span>Pilih Organisasi <span style={{ color: "red" }}>*</span></span>}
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
            placeholder={<span>Pilih Divisi <span style={{ color: "red" }}>*</span></span>}
            disabled={!org}
            className={!org ? c?.customDisable : ""}
          />
        </Grid>
        <Grid item xs={12} md={2}>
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
          {/* <SelectBox
              id={'month'}
              name={'month'}
              onChange={(e) => {
                const val = e?.target?.value as string
                if (val) {
                  const monthNumber = monthList?.find((x: any) => x?.displayValue === val)?.id
                  setMonth({ ...month, id: monthNumber!, value: val })
                }
              }}
              value={month?.value}
              label={'Bulan'}
              options={monthList}
              placeholder={'Pilih Bulan'}
            /> */}
        </Grid>
        {/* <Grid item xs={12} md={1.2}>
            <div style={{ height: "100%", display: "flex", alignItems: "center", marginBottom: 42 }}>
              <Button style={{ height: "fit-content" }}>Export .xls</Button>
            </div>
          </Grid> */}
      </Grid>
      <div className="mt-3">
        <Grid container spacing={3}>
          <Grid item xs={12} md={12}>
            {(org && divs && date?.dateString) ?
              <iframe style={{ boxShadow: "0px 3px 10px rgba(0, 0, 0, 0.15)", borderRadius: 8, height: "75vh" }} className="census-reporter-embed" src={RRPIframe?.includes('http://') ? RRPIframe?.replace("http", "https") : RRPIframe} width="100%" ></iframe>
              :
              <EmptyStateModule orgName='RRP' moduleName='RRP' {...props} />
            }
          </Grid>
        </Grid>
      </div>
    </Container>
  )
}

const RRPScreenFinal: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    report: {
      reportRRP: useAccessValue(roleModules, Access.REPORT_RRP),
    },
  }
  useEffect(() => {
    if (access?.report?.reportRRP === false) {
      props?.router?.replace("/404")
    }
  }, [access?.report?.reportRRP])
  return (
    access?.report?.reportRRP ?
      <RRPScreen {...props} />
      :
      <></>
  )
}

export default RRPScreenFinal