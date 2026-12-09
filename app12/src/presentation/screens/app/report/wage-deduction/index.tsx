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
import { useBlockOptions } from '@domain/redux/e-plantation/block/hook'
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

const WageDeductionScreen: React.FC<ComponentProps> = props => {
  const c = useStyles()
  const q = props?.router?.query as { organizationId: string, divisionId: string, date: string, blockId: string }
  const [org, setOrg] = useState(q?.organizationId || '')
  const [search, setSearch] = useState('')
  const [divs, setDivs] = useState(q?.divisionId || '')
  const [blocks, setBlocks] = useState(q?.blockId || '')
  const [month, setMonth] = useState({
    id: "",
    value: "",
  })
  const [date, setDate] = useState({
    date: null,
    dateString: '',
  })
  const akpTablePlan = props?.db?.ePlantation?.dashboard?.employeeWageDeductionTable?.data?.iframe
  async function getBJRReport() {
    await props?.dispatch?.ePlantation?.dashboard?.getDasboardEmployeeWageDeductionTable({
      organizationId: org,
      divisionId: divs,
      blockId: blocks,
      year: date?.dateString,
      month: month?.id,
      search: search,
    }).unwrap()
  }
  const currentUser = props?.db?.user?.currentUser?.data
  const currentUserOrg = currentUser?.organization?.includes(",") ? currentUser?.organization?.split(",") : [currentUser?.organization]

  const organizationOptions = useOrganizationOptions({})
  const divisionOptions = useDivisionOptions({ organization: org })
  const blockOptions = useBlockOptions({ division: divs })
  const orgOptions = currentUserOrg?.filter((r: any) => r === organizationOptions?.find(res => res?.id === r)?.id)?.map((r: any) => {
    const data = organizationOptions?.find(res => res?.id === r)
    return data
  })
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if ((org && divs
        // && blocks 
        && month?.id && date?.dateString && search) || (org && divs &&
          // blocks && 
          month?.id && date?.dateString))
        getBJRReport()
    }, 1000);
    return () => clearTimeout(delayDebounceFn);
  }, [org, divs, date?.dateString, search, month?.id, blocks])
  // useEffect(() => {
  //   if (monthList)
  //     setMonth({
  //       ...month,
  //       id: monthList[0].id,
  //       value: monthList[0].value
  //     })
  // }, [monthList])
  return (
    <Container maxWidth={false}>
      <Typography variant={"h1"}>Potongan Karyawan</Typography>
      <Grid container spacing={1}>
        <Grid item xs={12} md={2}>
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
            // @ts-ignore
            placeholder={<span>Pilih Organisasi <span style={{ color: "red" }}>*</span></span>}
            onChange={(e) => {
              const val = e?.target?.value as string
              setOrg(val)
              setDivs('')
              setBlocks('')
            }}
            value={org}
            options={orgOptions[0] === undefined ? organizationOptions : orgOptions}
          />
        </Grid>
        <Grid item xs={12} md={2}>
          <SelectBox
            id={'divisionId'}
            name={'divisi'}
            options={divisionOptions}
            // @ts-ignore
            placeholder={<span>Pilih Divisi <span style={{ color: "red" }}>*</span></span>}
            onChange={(e) => {
              const val = e?.target?.value as string
              setDivs(val)
              setBlocks('')
            }}
            value={divs}
            disabled={!org}
            className={!org ? c?.customDisable : ""}
          />
        </Grid>
        <Grid item xs={12} md={2}>
          <SelectBox
            id={'blockId'}
            name={'block'}
            options={blockOptions}
            placeholder={'Pilih Blok'}
            onChange={(e) => {
              const val = e?.target?.value as string
              setBlocks(val)
            }}
            value={blocks}
            disabled={divs === ''}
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
        </Grid>
      </Grid>
      {/* <Grid container spacing={1}>
        <Grid item md={12} xs={12}>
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
      </Grid> */}
      <div className='mt-3'>
        <Grid container spacing={3}>
          <Grid item xs={12} md={12}>
            {(org && divs
              // && blocks 
              && date?.dateString && month?.id) ?
              <iframe style={{ boxShadow: "0px 3px 10px rgba(0, 0, 0, 0.15)", borderRadius: 8, height: "75vh" }} className="census-reporter-embed" src={akpTablePlan?.includes('http://') ? akpTablePlan?.replace("http", "https") : akpTablePlan} width="100%" ></iframe>
              :
              <EmptyStateModule orgName='Potongan Karyawan' moduleName='Potongan Karyawan'  {...props} />
            }
          </Grid>
        </Grid>
      </div>
    </Container>
  )
}


const WageDeductionScreenFinal: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    report: {
      reportWageDeduction: useAccessValue(roleModules, Access.REPORT_WAGE_DEDUCTION_EMPLOYEE),
    },
  }
  useEffect(() => {
    if (access?.report?.reportWageDeduction === false) {
      props?.router?.replace("/404")
    }
  }, [access?.report?.reportWageDeduction])
  return (
    access?.report?.reportWageDeduction ?
      <WageDeductionScreen {...props} />
      :
      <></>
  )
}

export default withRouter(WageDeductionScreenFinal);