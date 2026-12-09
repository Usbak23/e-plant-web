import { ComponentProps } from '@app/model/ComponentProps'
import routes from '@presentation/Routes'
import React, { useEffect, useState } from 'react'
import router, { withRouter } from 'next/router'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Grid from '@mui/material/Grid'
import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import SelectBox from '@app/presentation/components/select-box'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import { monthList } from '@app/presentation/utils/data'
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { ReportIconBlack } from '@app/presentation/components/icons'
import { LocalizationProvider, MobileDatePicker } from '@mui/lab'
import TodayIcon from '@mui/icons-material/Today'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import { useAccessValue } from '@domain/utils/hooks/access'
import Access from '@domain/utils/accesses'
import Link from 'next/link'
import Image from 'next/image'
import FourOhFourIcon from "public/images/icons/fourOhFour.png"
import Backdrop from '@mui/material/Backdrop'
import { useSubActivityByTakeCareOptions, useSubActivityOptions } from '@domain/redux/e-plantation/sub-activity/hook'
import AutocompleteSingleBoxed from '@app/presentation/components/autocomplete-single-boxed'
import { Typography } from '@mui/material'
import IconButton from '@mui/material/IconButton'
import CloseOutlined from '@mui/icons-material/CloseOutlined'
import CardProductionInfoSimple from '@app/presentation/components/card-production-info'
import formatReadableNumber from '../master/costs/_components/_ToReadableNumberFormat'


interface DashboardIframeType {
  label?: string
  slug?: string
  position?: 'full' | 'left' | 'right'
  arr?: [],
  data?: {
    iframe: string
  }
}

const DashboardScreen: React.FC<ComponentProps> = props => {

  const getLastDay = function (year: number, month: number) {
    return new Date(year, month, 0).getDate();
  }

  const q = props?.router?.query as { organizationId: string, divisionId: string, date: string }
  const [loading, setLoading] = useState(true)
  const [openDrop, setOpenDrop] = React.useState(false);
  const [org, setOrg] = useState('')
  const [divs, setDivs] = useState('')
  const [month, setMonth] = useState({
    id: "",
    value: "",
  })
  const [date, setDate] = useState({
    date: new Date() || null,
    dateString: new Date()?.getFullYear()?.toString(),
  })

  const [minDateRestan, setMinDateRestan] = useState('')
  const [maxDateRestan, setMaxDateRestan] = useState('')
  const [subActivity, setSubActivity] = useState('')
  const [subActivityInBudgeting, setSubActivityInBudgeting] = useState('')
  const [restanParamsDate, setRestanParamsDate] = useState<string | null>('')
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const allState = props?.db?.ePlantation?.dashboard?.allChart?.data
  const dashboardProduksiOrganisasi = props?.db?.ePlantation?.dashboard?.dashboardProduksiOrganisasi?.data?.productionGroup
  const [error, setError] = React.useState(false)

  async function getDashboardProduksi() {
    try {
      await props?.dispatch?.ePlantation?.dashboard?.getDashboardProduksiOrganisasi({
        year: date?.dateString,
        month: month?.id,
        divisionId: divs || undefined
      })
    } catch (e) {
      setError(true)
    }
  }

  async function getAllChart() {
    try {
      await props?.dispatch?.ePlantation?.dashboard?.getDasboardAllChart({
        organizationId: org,
        divisionId: divs,
        year: date?.dateString,
        month: month?.id,
        subActivityId: subActivity || '',
        subActivityIdBudgeting: subActivityInBudgeting,
        restanParamsDate: restanParamsDate ? restanParamsDate : '',
      }).unwrap()
    } catch (e) {
      setError(true)
    }
  }
  const currentUser = props?.db?.user?.currentUser?.data
  const currentUserOrg = currentUser?.organization?.includes(",") ? currentUser?.organization?.split(",") : [currentUser?.organization]
  const organizationOptions = useOrganizationOptions({})
  const divisionOptions = [{ label: 'Semua Divisi', value: '', displayValue: 'Semua Divisi' }, ...useDivisionOptions({ organization: org })]
  const subActivityOptions = useSubActivityByTakeCareOptions()
  const subActivityRawatDanPanen = useSubActivityOptions() //used in budgeting
  const orgOptions = currentUserOrg?.filter((r: any) => r === organizationOptions?.find(res => res?.id === r)?.id)?.map((r: any) => {
    const data = organizationOptions?.find(res => res?.id === r)
    return data
  })

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    dashboard: {
      'produksi-group': useAccessValue(roleModules, Access.DASHBOARD_PRODUCTION_PER_GROUP),
      // 'pmb-organization': useAccessValue(roleModules, Access.DASHBOARD_PMB_ORGANIZATION),
      // 'pmb-division': useAccessValue(roleModules, Access.DASHBOARD_PMB_DIVISION),
      'refraksi-pks': useAccessValue(roleModules, Access.DASHBOARD_REFRAKSI),
      // 'total-restan': useAccessValue(roleModules, Access.DASHBOARD_RESTAN),
      'total-produksi': useAccessValue(roleModules, Access.DASHBOARD_TOTAL_PROCUCTION),
      // // totalCareAndFertilizing: useAccessValue(roleModules, Access.DASHBOARD_TOTAL_CARE_AND_FERTILIZING), disable due phase 3 UAT request
      // // 'hasil-perawatan': useAccessValue(roleModules, Access.DASHBOARD_TREATMENT_RESULT),
      // // budgeting: useAccessValue(roleModules, Access.DASHBOARD_BUDGETING),
      'biaya-rawat-ha': useAccessValue(roleModules, Access.DASHBOARD_TAKE_CARE_COST_HA),
      'biaya-panen-kg': useAccessValue(roleModules, Access.DASHBOARD_HARVEST_COST_KG),
      'produksi-per-mandor': useAccessValue(roleModules, Access.DASHBOARD_PROCUCTION_PER_FOREMAN),
      'produksi-per-pemanen': useAccessValue(roleModules, Access.DASHBOARD_PROCUCTION_PER_PERMANENT),
      'kualitas-buah-per-blok': useAccessValue(roleModules, Access.DASHBOARD_QUALITY_FRUIT_PER_BLOCK),
    },
    report: {
      bjr: useAccessValue(roleModules, Access.REPORT_BJR_PER_BLOCK),
      pmb: useAccessValue(roleModules, Access.REPORT_R_PMB),
      akp: useAccessValue(roleModules, Access.REPORT_AKP),
      yield: useAccessValue(roleModules, Access.REPORT_YIELD),
    }
  }


  useEffect(() => {
    setTimeout(() => {
      setLoading(false)
    }, 2500)
  }, [])

  const isAllowedDashboard = () => {
    const keys = Object.keys(access.dashboard) || []
    for (let i = 0; i < keys.length; i++) {
      //@ts-ignore
      if (access?.dashboard?.[keys[i]] == true) {
        return true
      }
    }
    return false
  }




  useEffect(() => {
    if (isAllowedDashboard()) {
      if (orgOptions?.length > 0)
        setOrg(orgOptions[0]?.value)
    }
  }, [orgOptions[0] !== undefined])

  useEffect(() => {
    if (date?.dateString) {
      getDashboardProduksi()
    }
  }, [date?.dateString, month?.id, divs])

  useEffect(() => {
    if (date?.dateString && month?.id) {
      setMinDateRestan(`${date.dateString}/${parseInt(month.id) < 10 ? '0' + month.id : month.id}/01`)
      setMaxDateRestan(`${date.dateString}/${parseInt(month.id) < 10 ? '0' + month.id : month.id}/${getLastDay(parseInt(date.dateString), parseInt(month.id)).toString()}`)
    } else {
      setMinDateRestan('')
      setMaxDateRestan('')
    }

    if (isAllowedDashboard()) {
      if ((org && date?.dateString) || (org && date?.dateString && month?.id))
        getAllChart()
    }
  }, [org, divs, date?.dateString, month?.id, subActivity, subActivityInBudgeting, restanParamsDate])

  const checkAccess = (slug: string): boolean => {
    if (Object.keys(access.dashboard).includes(slug)) {
      //@ts-ignore
      return Boolean(access['dashboard'][slug])
    } else if (Object.keys(access.report).includes(slug)) {
      //@ts-ignore
      return Boolean(access['report'][slug])
    }
    return false
  }

  const checkAccessArray = (arr: string[]) => {

  }


  if (!loading) {
    if (isAllowedDashboard()) {
      return (
        <div id={'dashboard'} data-cy={'dashboard-0408280921'}>
          <div className='px-4 mx-4'>
            <Grid container spacing={3}>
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
                  label={'Organisasi'}
                  options={orgOptions[0] === undefined ? organizationOptions : orgOptions}
                  placeholder={'Pilih Organisasi'}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <MobileDatePicker
                    label="Tahun"
                    value={date?.date}
                    views={['year']}
                    onChange={(newValue) => {
                      new Date().toJSON()
                      if (newValue) {
                        // @ts-ignore
                        const dateString = newValue.getFullYear()?.toString()
                        setDate({ ...date, date: newValue, dateString: dateString })
                      } else {
                        // @ts-ignore
                        setDate({ date: null, dateString: "" })
                      }
                    }}
                    inputFormat="yyyy"
                    renderInput={(params) => <TextField
                      disabled
                      name="date" {...params}
                      placeholder={'Pilih Tahun'}
                      InputProps={{
                        ...params.InputProps,
                        endAdornment: (
                          <InputAdornment position={'end'}>
                            <TodayIcon />
                          </InputAdornment>
                        )
                      }}
                      InputLabelProps={{ shrink: true }}
                    />
                    }
                  />
                </LocalizationProvider>
              </Grid>
              <Grid item xs={12} md={3}>
                <SelectBox
                  id={'divisionId'}
                  name={'divisionId'}
                  onChange={(e) => {
                    const val = e?.target?.value as string
                    setDivs(val)
                  }}
                  value={divs}
                  label={'Divisi'}
                  options={divisionOptions}
                  placeholder={'Pilih Divisi'}
                  disabled={org === ''}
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
                    } else {
                      setMonth({ ...month, id: '', value: '' })
                    }
                  }}
                  value={month?.value}
                  label={'Bulan'}
                  options={monthList}
                  placeholder={'Pilih Bulan'}
                />
              </Grid>
            </Grid>

            {/* Performance Dashboard Navigation */}
            {/* <div className="mt-6">
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                Dashboard Performa Inti
              </Typography>
              <Grid container spacing={2}>
                {access?.report?.bjr && (
                  <Grid item xs={12} md={3}>
                    <Button
                      variant="contained"
                      fullWidth
                      sx={{ 
                        backgroundColor: '#1976d2',
                        '&:hover': { backgroundColor: '#1565c0' },
                        py: 2
                      }}
                      onClick={() => router.push(routes.dashboardBjr)}
                    >
                      Dashboard BJR
                    </Button>
                  </Grid>
                )}
                {access?.report?.akp && (
                  <Grid item xs={12} md={3}>
                    <Button
                      variant="contained"
                      fullWidth
                      sx={{ 
                        backgroundColor: '#388e3c',
                        '&:hover': { backgroundColor: '#2e7d32' },
                        py: 2
                      }}
                      onClick={() => router.push(routes.dashboardAkp)}
                    >
                      Dashboard AKP
                    </Button>
                  </Grid>
                )}
                {access?.report?.yield && (
                  <Grid item xs={12} md={3}>
                    <Button
                      variant="contained"
                      fullWidth
                      sx={{ 
                        backgroundColor: '#f57c00',
                        '&:hover': { backgroundColor: '#ef6c00' },
                        py: 2
                      }}
                      onClick={() => router.push(routes.dashboardYield)}
                    >
                      Dashboard Yield
                    </Button>
                  </Grid>
                )}
                {access?.dashboard?.['total-produksi'] && (
                  <Grid item xs={12} md={3}>
                    <Button
                      variant="contained"
                      fullWidth
                      sx={{ 
                        backgroundColor: '#7b1fa2',
                        '&:hover': { backgroundColor: '#6a1b9a' },
                        py: 2
                      }}
                      onClick={() => router.push(routes.dashboardProduksi)}
                    >
                      Dashboard Produksi
                    </Button>
                  </Grid>
                )}
              </Grid>
            </div> */}

            {
              access?.dashboard?.['produksi-group'] && (
                <div className="mt-6">
                  <Grid container spacing={3}>

                    <div style={{
                      alignSelf: 'center',
                      display: 'flex',
                      flex: 1,
                      flexGrow: 1,
                      backgroundColor: '#fff',
                      padding: 16,
                      margin: 20,
                      borderRadius: 8,
                      flexDirection: 'column'
                    }}>
                      <div className='flex flex-grow flex-row justify-between p-4 gap-2'>
                        <Typography fontSize={20} fontWeight={'500'} color={'#000'}>Dashboard Produksi Group</Typography>
                        <Button onClick={() => {
                          router.push(`${routes.dashboardPerOrganisasi}?organizationId=${org}&divisiId=${divs}&year=${date?.dateString}&month=${month?.id}`)
                        }}>
                          <Typography color='white'>Lihat Dashboard Per Organisasi</Typography>
                        </Button>
                      </div>

                      <Grid className='flex flex-row gap-4 mr-16 ml-16' xs={12} md={12}>
                        <CardProductionInfoSimple
                          title={'Budget'}
                          value={dashboardProduksiOrganisasi?.budget ? formatReadableNumber(dashboardProduksiOrganisasi?.budget || '0') : '-'}
                          unit={'Kg'} />
                        <CardProductionInfoSimple
                          title={'Realisasi'}
                          value={dashboardProduksiOrganisasi?.realisasi ? formatReadableNumber(dashboardProduksiOrganisasi?.realisasi || '0') : '-'}
                          unit={'Kg'} />
                        <CardProductionInfoSimple title={'Persentase'} value={dashboardProduksiOrganisasi?.persentase?.data ? dashboardProduksiOrganisasi?.persentase?.data?.toFixed(2) : '-'} unit={'%'} flag={dashboardProduksiOrganisasi?.persentase?.status || undefined} />
                      </Grid>
                    </div>
                  </Grid>
                </div>
              )
            }
            <div className="mt-6 flex flex-col w-full">
              {
                (org && date?.dateString) && allState?.map((iframe: DashboardIframeType, index: number) => {
                  if (checkAccess(iframe.slug || '') == false && !iframe.arr) {
                    return <>
                    </>
                  } else if (iframe.arr && iframe.arr.length > 0) {
                    let isNeedToRender = false
                    iframe.arr.forEach((inested: any) => {
                      if (checkAccess(inested.slug)) {
                        isNeedToRender = true
                      }
                    })
                    if (!isNeedToRender) {
                      return <>
                      </>
                    }
                  }

                  // Check if there's any content to render
                  const hasContent = iframe?.data?.iframe && checkAccess(iframe.slug || '');
                  
                  if (!hasContent) {
                    return null; // Don't render anything if no content
                  }

                  return  <div className='flex flex-col justify-between w-full my-4' style={{
                    backgroundColor: '#fff',
                    padding: 16,
                    borderRadius: 10
                  }}>
                    {/* {
                      (iframe.slug == 'pmb-organization' || iframe.slug == 'pmb-division' || iframe.slug == 'pmb') && <div className='flex flex-row justify-between self-end p-2'>
                        <Button onClick={() => {
                          props?.router?.push({
                            pathname: `${routes?.rPmb}`,
                            query: {
                              organizationId: org,
                              divisionId: divs,
                              year: date?.date ? date?.date?.toString() : null,
                              yearString: date?.dateString,
                              monthId: month?.id,
                              monthValue: month.value,
                            }
                          })
                        }}>
                          <Typography color='white'>Lihat Laporan PMB</Typography>
                        </Button>

                      </div>
                    } */}

                    {/* {
                      (iframe.slug == 'bjr') && <div className='flex flex-row justify-between self-end p-2'>
                        <Button onClick={() => {
                          props?.router?.push({
                            pathname: `${routes?.bjr}`,
                            query: {
                              organizationId: org,
                              divisionId: divs,
                              year: date?.date ? date?.date?.toString() : null,
                              yearString: date?.dateString,
                              monthId: month?.id,
                              monthValue: month.value,
                            }
                          })
                        }}>
                          <Typography color='white'>Lihat Laporan BJR</Typography>
                        </Button>

                      </div>
                    } */}


                    {/* {
                      iframe.slug == 'total-restan' && Boolean(access?.dashboard?.['total-restan']) && <div className='flex flex-row self-end items-end content-end p-2 gap-2'>
                        <LocalizationProvider dateAdapter={AdapterDateFns}>
                          <MobileDatePicker
                            label='Tanggal'
                            showTodayButton={false}
                            defaultCalendarMonth={new Date(minDateRestan)}
                            minDate={new Date(minDateRestan)}
                            maxDate={new Date(maxDateRestan)}
                            value={restanParamsDate}
                            inputFormat="yyyy/MM/dd"
                            onChange={(newValue, e) => {
                              const d = new Date(newValue || Date.now())
                              var dateFormat = d.getFullYear() + "-" + ((d.getMonth() + 1) < 10 ? "0" + (d.getMonth() + 1) : (d.getMonth() + 1)) + "-" + (d.getDate() < 10 ? "0" + d.getDate() : d.getDate());
                              setRestanParamsDate(dateFormat)
                            }}
                            InputProps={{
                              sx: {
                                height: '34px'
                              }
                            }}

                            renderInput={(params) => <TextField
                              name="restanParamsDate" {...params}
                              placeholder={'Pilih Tanggal'}
                              // required
                              InputProps={{
                                ...params.InputProps,
                                autoComplete: 'off',
                                endAdornment: (
                                  <IconButton onClick={() => {
                                    setRestanParamsDate('')
                                  }}
                                  >
                                    <CloseOutlined />
                                  </IconButton>
                                ),
                              }}
                              InputLabelProps={{ shrink: true }}
                            />}
                          />
                        </LocalizationProvider>
                        <Button
                          style={{ minWidth: 155, height: 38, alignContent: 'end' }}
                          onClick={() => {
                            props?.router?.push({
                              pathname: routes?.rrp,
                              query: {
                                organizationId: org,
                                divisionId: divs,
                                date: restanParamsDate ? restanParamsDate : null,
                              }
                            })
                          }}
                        >Lihat Report RRP
                        </Button>

                      </div>
                    } */}

                    {/* {
                      iframe.slug == 'hasil-perawatan' &&
                      <div className='flex flex-row self-end p-2 w-3/12'>
                        <AutocompleteSingleBoxed
                          id={'subActivityId'}
                          style={{ paddingBottom: 2 }}
                          name={'subActivityId'}
                          placeholder={'Pilih Sub Aktivitas'}
                          isOptionEqualToValue={(option, value) => option.value === value.value}
                          getOptionLabel={(option) => option.value}
                          label={'Sub Aktivitas'}
                          onChange={(event, value) => {
                            const v = value?.value as string
                            setSubActivity(v)
                          }}
                          options={subActivityOptions}
                          fullWidth
                        />
                      </div>

                    } */}

                    {/* {
                      iframe.slug == 'budgeting' && <div className='flex flex-row self-end p-2 w-3/12'>
                        <AutocompleteSingleBoxed
                          id={'budgeting'}
                          name={'subActivityIdBudgeting'}
                          placeholder={'Pilih Sub Aktivitas.'}
                          isOptionEqualToValue={(option, value) => option.value === value.value}
                          getOptionLabel={(option) => option.value}
                          label={'Sub Aktivitas'}
                          onChange={(event, value) => {
                            const v = value?.value as string
                            setSubActivityInBudgeting(v)
                          }}
                          options={subActivityRawatDanPanen}
                          fullWidth
                        />
                      </div>
                    } */}


                    {/* {
                      iframe?.slug == 'produksi-per-mandor---produksi-per-pemanen' && (
                        <div className='flex flex-row gap-4'>
                          <div className='flex w-full m-2 space-between gap-4'>
                            {
                              iframe?.arr?.map((nestedIframe: DashboardIframeType) => (
                                checkAccess(nestedIframe.slug || '') && <iframe
                                  style={{
                                    boxShadow: "0px 3px 10px rgba(0, 0, 0, 0.15)",
                                    borderRadius: 8
                                  }}
                                  src={nestedIframe?.data?.iframe?.includes('http://') ? nestedIframe?.data?.iframe?.replace("http", "https") : nestedIframe?.data?.iframe}
                                  width="100%"
                                  height={"610"}
                                />
                              ))
                            }

                          </div>
                        </div>
                      )
                    } */}

                    {/* {
                      iframe?.slug == 'biaya-rawat-ha---biaya-panen-kg' && (
                        <div className='flex flex-row gap-4'>
                          <div className='flex w-full m-2 space-between gap-4'>
                            {
                              iframe?.arr?.map((nestedIframe: DashboardIframeType) => (
                                checkAccess(nestedIframe.slug || '') && <iframe
                                  style={{
                                    boxShadow: "0px 3px 10px rgba(0, 0, 0, 0.15)",
                                    borderRadius: 8
                                  }}
                                  src={nestedIframe?.data?.iframe?.includes('http://') ? nestedIframe?.data?.iframe?.replace("http", "https") : nestedIframe?.data?.iframe}
                                  width="100%"
                                  height={"610"}
                                />
                              ))
                            }

                          </div>
                        </div>
                      )
                    } */}


                  {
                      iframe?.data?.iframe && checkAccess(iframe.slug || '') && <iframe
                        style={{
                          boxShadow: "0px 3px 10px rgba(0, 0, 0, 0.15)",
                          borderRadius: 8
                        }}
                        src={iframe?.data?.iframe?.includes('http://') ? iframe?.data?.iframe?.replace("http", "https") : iframe?.data?.iframe}
                        width="100%"
                        height={"610"}
                      >
                      </iframe>
                    } 

                  </div>
                })
              }
            </div>
          </div>
        </div >
      )
    } else {
      return <FourOhFour />
    }
  } else {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", flexDirection: "column" }}>
        <div>
          <CircularProgress sx={{ color: (theme) => theme.palette.grey[500] }} />
        </div>
      </div>
    )
  }
}

function FourOhFour() {
  return (
    <div
      style={{
        height: "80vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          marginBottom: 70
        }}
      >
        <Image
          src={FourOhFourIcon}
          alt="Picture of the author"
        />
      </div>
      <div
        style={{
          fontSize: 18
        }}
      >
        <Link href="/">
          <a>
            Akses di tolak!
          </a>
        </Link>
      </div>
    </div>
  )
}

export default withRouter(DashboardScreen);