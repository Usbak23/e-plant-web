import { ComponentProps } from '@app/model/ComponentProps'
import React, { useEffect, useState } from 'react'
import { withRouter } from 'next/router'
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
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import SearchIcon from '@mui/icons-material/Search';
import { monthList } from '@app/presentation/utils/data'
import { useAccessValue } from '@domain/utils/hooks/access'
import Access from '@domain/utils/accesses'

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

const CostHarvestPerKgScreen: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()
  const [openErr, setErr] = useState(false)
  const classes = useStyles()
  const [org, setOrg] = useState('')
  const [search, setSearch] = useState('')
  const [divs, setDivs] = useState('')
  const [material, setMaterial] = useState('')
  const [month, setMonth] = useState({
    id: "",
    value: "",
  })
  const [dateYear, setDateYear] = useState({
    dateYear: null,
    dateYearString: '',
  })

  const currentUser = props?.db?.user?.currentUser?.data
  const currentUserOrg = currentUser?.organization?.includes(",") ? currentUser?.organization?.split(",") : [currentUser?.organization]

  const organizationOptions = useOrganizationOptions({})
  const divisionOptions = useDivisionOptions({ organization: org })

  const orgOptions = currentUserOrg?.filter((r: any) => r === organizationOptions?.find(res => res?.id === r)?.id)?.map((r: any) => {
    const data = organizationOptions?.find(res => res?.id === r)
    return data
  })

  const costPanenIframe = props?.db?.ePlantation?.dashboard?.costHarvestTable?.data?.iframe
  async function getCostHarvestReport() {
    await props?.dispatch?.ePlantation?.dashboard?.getDasboardCostHarvestTable({
      month: month?.id,
      year: dateYear?.dateYearString?.split('-')[0],
      organizationId: org,
      divisionId: divs,
      search: search
    }).unwrap()
  }

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if ((org && divs && search && month?.id && dateYear?.dateYearString) || (org && divs && month && dateYear?.dateYearString)) {
        getCostHarvestReport()
      }
    }, 1000)
    return () => clearTimeout(delayDebounceFn);
  }, [org, divs, search, month?.id, dateYear?.dateYearString])

  return (
    <Container maxWidth={false}>
      <Typography variant="h1">Biaya Kebun per Kg</Typography>
      <Grid container spacing={1}>
        <Grid item xs={12} md={12}>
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
        <Grid item xs={12} md={3}>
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
            className={!org ? classes?.customDisable : ""}
          />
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
              }
            }}
            value={month?.value}
            options={monthList}
            // @ts-ignore
            placeholder={<p>Pilih Bulan<small style={{ color: "red", fontSize: 14 }}>*</small></p>}
          />
        </Grid>
        <Grid item xs={12} md={3}>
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
                className={(!divs && !org && !month?.id) ? classes?.customDisable : ""}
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
      <div className='mt-3'>
        <Grid container spacing={3}>
          <Grid item xs={12} md={12}>
            {
              (org && divs && ((dateYear?.dateYearString && month?.id))) ?
                <iframe style={{ boxShadow: "0px 3px 10px rgba(0, 0, 0, 0.15)", borderRadius: 8, height: "75vh" }} className="census-reporter-embed" src={costPanenIframe?.includes('http://') ? costPanenIframe?.replace("http", "https") : costPanenIframe} width="100%" ></iframe>
                :
                <EmptyStateModule orgName='Biaya Panen per Kg' moduleName='Biaya Panen per Kg' {...props} />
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


const CostHarvestPerKgScreenFinal: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const hasReadAccess = useAccessValue(roleModules, Access.REPORT_COST_HARVEST)
  useEffect(() => {
    if (roleModules) {
      if (!hasReadAccess) {
        props?.router?.replace("/404")
      }
    }

  }, [hasReadAccess, roleModules])

  return (
    <CostHarvestPerKgScreen {...props} />
  )
}

export default withRouter(CostHarvestPerKgScreenFinal);