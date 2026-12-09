import { ComponentProps } from '@app/model/ComponentProps'
import routes from '@presentation/Routes'
import React, { useEffect, useState } from 'react'
import { withRouter, NextRouter } from 'next/router'
import { Container, Grid, IconButton, InputAdornment, TextField, Typography } from '@mui/material'
import SelectBox from '@app/presentation/components/select-box'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import { monthList } from '@app/presentation/utils/data'
import Button from '@app/presentation/components/button'
import SearchIcon from '@mui/icons-material/Search';
import { LocalizationProvider, MobileDatePicker } from '@mui/lab'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import TodayIcon from '@mui/icons-material/Today'
import { useBlockOptions } from '@domain/redux/e-plantation/block/hook'
import EmptyStateModule from '@app/presentation/components/empty-state'
import { useSubActivityOptions, useSubActivityByTakeCareOptions } from '@domain/redux/e-plantation/sub-activity/hook'
import { Theme } from '@mui/material/styles'
import makeStyles from '@mui/styles/makeStyles'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import { useRawMaterialOptionsByOrganizationAndType } from '@domain/redux/e-plantation/raw-material/hook'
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

const BMPScreen: React.FC<ComponentProps> = props => {
  const c = useStyles()
  const q = props?.router?.query as { organizationId: string, divisionId: string, date: string, blockId: string }
  const [org, setOrg] = useState('')
  const [search, setSearch] = useState('')
  const [divs, setDivs] = useState('')
  const [subActivity, setSubActivity] = useState('')
  const [material, setMaterial] = useState('')
  const [date, setDate] = useState({
    date: null,
    dateString: '',
  })
  const bmpTablePlan = props?.db?.ePlantation?.dashboard?.bmpTable?.data?.iframe
  async function getBMPReport() {
    await props?.dispatch?.ePlantation?.dashboard?.getDasboardBmp({
      organizationId: org,
      divisionId: divs,
      subActivityId: subActivity,
      materialId: material,
      year: date?.dateString,
      search: search,
    }).unwrap()
  }
  const currentUser = props?.db?.user?.currentUser?.data
  const currentUserOrg = currentUser?.organization?.includes(",") ? currentUser?.organization?.split(",") : [currentUser?.organization]

  const organizationOptions = useOrganizationOptions({})
  const divisionOptions = useDivisionOptions({ organization: org })
  const subActivityOptions = useSubActivityByTakeCareOptions()
  const materialOptions = useRawMaterialOptionsByOrganizationAndType(org, "Pupuk")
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
      if (org && divs && material && date?.dateString && subActivity)
        getBMPReport()
    }, 1000);
    return () => clearTimeout(delayDebounceFn);
  }, [org, divs, subActivity, date?.dateString, search, material])
  return (
    <Container maxWidth={false}>
      <Typography variant={"h1"}>Monitoring Pemupukan</Typography>
      <Grid container spacing={1}>
        <Grid item xs={12} md={2.4}>
          <SelectBox
            id={'organizationId'}
            name={'organizationId'}
            // @ts-ignore
            placeholder={<span>Pilih Organisasi <span style={{ color: "red" }}>*</span></span>}
            onChange={(e) => {
              const val = e?.target?.value as string
              setOrg(val)
              setDivs('')
              setSubActivity('')
              setMaterial('')
            }}
            value={org}
            options={orgOptions[0] === undefined ? organizationOptions : orgOptions}
          />
        </Grid>
        <Grid item xs={12} md={2.4}>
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
              setMaterial('')
            }}
            value={divs}
            disabled={!org}
            className={!org ? c?.customDisable : ""}
          />
        </Grid>
        <Grid item xs={12} md={2.4}>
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
        <Grid item xs={12} md={2.4}>
          <AutocompleteSingleBoxed
            id={'subActivity'}
            name={'subActivity'}
            placeholder={'Pilih Sub Aktivitas *'}
            isOptionEqualToValue={(option, value) => option.value === value.value}
            getOptionLabel={(option) => option.value}
            label={''}
            onChange={(event, value) => {
              const v = value?.value as string
              setSubActivity(v)
            }}
            options={subActivityOptions}
            fullWidth
          />
          {/* <SelectBox
            id={'subActivityId'}
            name={'subActivityId'}
            options={subActivityOptions}
            // @ts-ignore
            placeholder={<span>Pilih Sub Aktivitas <span style={{ color: "red" }}>*</span></span>}
            onChange={(e) => {
              const val = e?.target?.value as string
              setSubActivity(val)
            }}
            value={subActivity}
          /> */}
        </Grid>
        <Grid item xs={12} md={2.4}>
          <SelectBox
            id={'materialId'}
            name={'materialId'}
            options={materialOptions}
            // @ts-ignore
            placeholder={<span>Pilih Material <span style={{ color: "red" }}>*</span></span>}
            onChange={(e) => {
              const val = e?.target?.value as string
              setMaterial(val)
            }}
            value={material}
            disabled={!org}
            className={!org ? c?.customDisable : ""}
          />
        </Grid>
      </Grid>
      <Grid container spacing={1}>
        <Grid item md={12} xs={12}>
          <TextField
            onChange={(e) => { setSearch(e?.target?.value) }}
            placeholder="Masukkan nama blok"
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
      <div className='mt-3'>
        <Grid container spacing={3}>
          <Grid item xs={12} md={12}>
            {(org && divs && date?.dateString && subActivity && material) ?
              <iframe style={{ boxShadow: "0px 3px 10px rgba(0, 0, 0, 0.15)", borderRadius: 8, height: "75vh" }} className="census-reporter-embed" src={bmpTablePlan?.includes('http://') ? bmpTablePlan?.replace("http", "https") : bmpTablePlan} width="100%" ></iframe>
              :
              <EmptyStateModule orgName='Monitoring Pemupukan' moduleName='Monitoring Pemupukan' {...props} />
            }
          </Grid>
        </Grid>
      </div>
    </Container>
  )
}

const BMPScreenFinal: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    report: {
      reportBMP: useAccessValue(roleModules, Access.REPORT_BMP),
    },
  }
  useEffect(() => {
    if (access?.report?.reportBMP === false) {
      props?.router?.replace("/404")
    }
  }, [access?.report?.reportBMP])
  return (
    access?.report?.reportBMP ?
      <BMPScreen {...props} />
      :
      <></>
  )
}

export default withRouter(BMPScreenFinal);