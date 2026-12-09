import { ComponentProps } from '@app/model/ComponentProps'
import React, { useEffect, useState } from 'react'
import { withRouter } from 'next/router'
import { Container, Grid, IconButton, InputAdornment, TextField, Typography } from '@mui/material'
import SelectBox from '@app/presentation/components/select-box'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import { monthList } from '@app/presentation/utils/data'
import SearchIcon from '@mui/icons-material/Search';
import { LocalizationProvider, MobileDatePicker } from '@mui/lab'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import TodayIcon from '@mui/icons-material/Today'
import EmptyStateModule from '@app/presentation/components/empty-state'
import makeStyles from '@mui/styles/makeStyles'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'

const useStyles = makeStyles(() => ({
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

const BPKScreen: React.FC<ComponentProps> = props => {
  const c = useStyles()
  const q = props?.router?.query as { organizationId: string, divisionId: string, date: string, blockId: string }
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
  const bpkTablePlan = props?.db?.ePlantation?.dashboard?.bpkTable?.data?.iframe
  async function getBPKReport() {
    await props?.dispatch?.ePlantation?.dashboard?.getDasboardBpk({
      organizationId: org,
      divisionId: divs,
      year: date?.dateString,
      month: month?.id,
      search: search,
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
  }, [q?.organizationId, q?.divisionId])
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (org && divs && month?.id && date?.dateString)
        getBPKReport()
    }, 1000);
    return () => clearTimeout(delayDebounceFn);
  }, [org, divs, date?.dateString, search, month?.id])
  return (
    <Container maxWidth={false}>
      <Typography variant={"h1"}>Buku Prestasi Kerja</Typography>
      <Grid container spacing={1}>
        <Grid item md={12} xs={12}>
          <TextField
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
        <Grid item xs={12} md={3}>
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
        <Grid item xs={12} md={3}>
          <SelectBox
            id={'divisionId'}
            name={'divisi'}
            options={divisionOptions}
            // @ts-ignore
            placeholder={<span>Pilih Divisi <span style={{ color: "red" }}>*</span></span>}
            onChange={(e) => {
              const val = e?.target?.value as string
              setDivs(val)
            }}
            value={divs}
            disabled={!org}
            className={!org ? c?.customDisable : ""}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <MobileDatePicker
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
        <Grid item xs={12} md={3}>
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
            options={monthList}
            // @ts-ignore
            placeholder={<p>Pilih Bulan<small style={{ color: "red", fontSize: 14 }}>*</small></p>}
          />
        </Grid>
      </Grid>
      <div className='mt-3'>
        <Grid container spacing={3}>
          <Grid item xs={12} md={12}>
            {(org && divs && date?.dateString && month?.id) ?
              <iframe style={{ boxShadow: "0px 3px 10px rgba(0, 0, 0, 0.15)", borderRadius: 8, height: "75vh" }} className="census-reporter-embed" src={bpkTablePlan?.includes('http://') ? bpkTablePlan?.replace("http", "https") : bpkTablePlan} width="100%" ></iframe>
              :
              <EmptyStateModule orgName='Buku Prestasi Kerja' moduleName='Buku Prestasi Kerja' {...props} />
            }
          </Grid>
        </Grid>
      </div>
    </Container>
  )
}

const BPKScreenFinal: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    report: {
      reportBPK: useAccessValue(roleModules, Access.REPORT_BPK),
    },
  }
  useEffect(() => {
    if (access?.report?.reportBPK === false) {
      props?.router?.replace("/404")
    }
  }, [access?.report?.reportBPK])
  return (
    access?.report?.reportBPK ?
      <BPKScreen {...props} />
      :
      <></>
  )
}

export default withRouter(BPKScreenFinal);