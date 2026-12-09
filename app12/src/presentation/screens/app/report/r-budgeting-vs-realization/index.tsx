import { ComponentProps } from '@app/model/ComponentProps'
import routes from '@presentation/Routes'
import React, { useEffect, useState } from 'react'
import { withRouter, NextRouter } from 'next/router'
import { Autocomplete, Container, Grid, IconButton, InputAdornment, TextField, Typography, Box, Card, CardContent } from '@mui/material'
import SelectBox from '@app/presentation/components/select-box'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import { monthList, rupiah } from '@app/presentation/utils/data'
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
import AutocompleteSingleBoxed from '@app/presentation/components/autocomplete-single-boxed';
import { useSelector } from 'react-redux';
import { RootState } from '@domain/redux/store';
import { useSubActivityList, useSubActivityOptions, useSubActivityOptionsByCategory } from "@domain/redux/e-plantation/sub-activity/hook";
import { Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow } from '@mui/material';
import Paper from '@mui/material/Paper'
import BudgetingRealizationScreenTable from '@presentation/screens/app/report/r-budgeting-plan/_components/tablex'
import Tooltip, { tooltipClasses, TooltipProps } from "@mui/material/Tooltip";
import { styled } from '@mui/material/styles';
import CircularIndeterminate from '@components/loading/loading'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'

const useStyles = makeStyles((theme: Theme) => ({
  widthAvatar: {
    minWidth: 53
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
    color: '24272B',
    fontSize: 14,
    fontWeight: 600
  },
  sizeEmptyStateIcon: {
    '& svg': {
      fontSize: 400
    }
  },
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

const BudgetingRealizationScreen: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()
  const [openErr, setErr] = useState(false)
  const c = useStyles()
  const q = props?.router?.query as { organizationId: string, divisionId: string, date: string, blockId: string }
  const [stateDropddown, setStateDropdown] = useState<{
    organizationId?: string,
    divisionId?: string,
    subActivityId?: string,
    year: string,
    search?: string
  }>({
    year: new Date().getFullYear().toString(),
    organizationId: '',
    divisionId: '',
    subActivityId: '',
    search: ''
  })

  const subActivityData = props?.db?.ePlantation?.subActivity?.subActivityList?.data


  const budgetingLoading = props?.db?.ePlantation?.dashboard?.getBudgetingVsRealization?.loading
  const budgetingData = props?.db?.ePlantation?.dashboard?.getBudgetingVsRealization?.data
  async function getBudgetingVsRealizationReport() {
    await props?.dispatch?.ePlantation?.dashboard.getBudgetingVsRealization({
      organizationId: stateDropddown?.organizationId,
      divisionId: stateDropddown?.divisionId,
      subActivityId: stateDropddown?.subActivityId,
      year: stateDropddown?.year,
      search: stateDropddown?.search
    }).unwrap()
  }
  const currentUser = props?.db?.user?.currentUser?.data
  const currentUserOrg = currentUser?.organization?.includes(",") ? currentUser?.organization?.split(",") : [currentUser?.organization]
  const organizationOptions = useOrganizationOptions({})
  const orgOptions = currentUserOrg?.filter((r: any) => r === organizationOptions?.find(res => res?.id === r)?.id)?.map((r: any) => {
    const data = organizationOptions?.find(res => res?.id === r)
    return data
  })
  const divisionOptions = useDivisionOptions({ organization: stateDropddown?.organizationId })
  const __subActivityOptions = useSubActivityList()
  const subActivityOptions = (__subActivityOptions || []).filter((s) => s.category != 'Transportasi').map((sub) => ({
    id: sub.id,
    value: sub.id,
    displayValue: sub.name || '-'
  }))

  console.log(subActivityOptions)


  const constructTableName = (): string => {
    if (!stateDropddown?.organizationId) {
      return "Organisasi"
    }

    if (!stateDropddown?.divisionId) {
      return "Divisi"
    }

    if (stateDropddown?.divisionId) {
      return "Blok"
    }

    return "Nama"
  }

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      getBudgetingVsRealizationReport()
    }, 1000);
    return () => clearTimeout(delayDebounceFn);


  }, [stateDropddown])

  return (
    <Container maxWidth={false}>
      <Typography variant={"h1"}>Cost Budget Vs Realisasi</Typography>
      <Grid container spacing={2}>
        <Grid item md={12} xs={12}>
          <TextField
            onChange={(e) => {
              setStateDropdown(prev => {
                return {
                  ...prev,
                  search: e.target.value
                }
              })
            }}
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
      <Grid container spacing={1} >
        <Grid item xs={12} md={3}>
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <MobileDatePicker
              value={stateDropddown?.year}
              views={['year']}
              onChange={(newValue) => {
                if (newValue) {
                  const asDate = new Date(newValue)
                  setStateDropdown(prev => {
                    return {
                      ...prev,
                      year: asDate.getFullYear().toString()
                    }
                  })
                } else {
                  // @ts-ignore
                  setStateDropdown(prev => {
                    return {
                      ...prev,
                      year: new Date().getFullYear().toString()
                    }
                  })
                }
              }}
              clearable
              clearText="Reset"
              inputFormat="yyyy"
              renderInput={(params) => <TextField
                // placeholder='Pilih Tahun'
                name="dateYear" {...params}
                InputProps={{
                  ...params.InputProps,
                  // placeholder: 'Pilih Tahun',
                  style: {
                    paddingLeft: 5
                  },
                  startAdornment: (
                    <InputAdornment position={'start'} sx={{ width: "0px !important", fontStyle: "italic", color: "#b3b3b3" }}>
                      {!stateDropddown?.year &&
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
            required={false}
            id={'organizationId'}
            name={'organizationId'}
            // @ts-ignore
            placeholder={<span>Pilih Organisasi</span>}
            onChange={(e) => {
              const val = e?.target?.value as string
              setStateDropdown(prev => {
                return {
                  ...prev,
                  organizationId: val
                }
              })
            }}
            value={stateDropddown?.organizationId}
            options={orgOptions[0] === undefined ? organizationOptions : orgOptions}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <SelectBox
            id={'divisi'}
            name={'divisi'}
            onChange={(e) => {
              const val = e?.target?.value as string
              setStateDropdown(prev => {
                return {
                  ...prev,
                  divisionId: val
                }
              })
            }}
            value={stateDropddown?.divisionId}
            // label={''}
            options={divisionOptions}
            // @ts-ignore
            placeholder={<span>Pilih Divisi</span>}
            disabled={!stateDropddown?.organizationId}
            className={!stateDropddown?.organizationId ? c?.customDisable : ""}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          {/* @ts-ignore */}
          <AutocompleteSingleBoxed
            id={'subActivity'}
            name={'subActivity'}
            loading={budgetingLoading}
            isOptionEqualToValue={(option, value) => option.value === value.value}
            getOptionLabel={(option) => option.value}
            onChange={(event, value) => {
              const v = value?.value as string
              setStateDropdown(prev => {
                return {
                  ...prev,
                  subActivityId: v
                }
              })
            }}
            options={subActivityOptions}
            placeholder={"Pilih Sub Aktivitas"}
            fullWidth
          />
        </Grid>
      </Grid>



      <div>
        {
          (stateDropddown?.year && budgetingData?.panen) && (
            <Grid container spacing={1}>
              <Grid item xs={12} md={12}>
                <>
                  <Typography fontSize={18} style={{ marginTop: 28 }} fontWeight={'700'}>Cost Panen</Typography>
                  <div style={{ display: 'grid' }} >
                    <TableContainer style={{ marginTop: 16 }} component={Paper} >
                      <Table sx={{ minWidth: 650 }} size="small" aria-label="simple table">
                        <TableHead >
                          <TableRow sx={{ background: "#E5E5E5", }}>
                            <TableCell className={c.th} rowSpan={2} colSpan={3}>{constructTableName()}</TableCell>
                            <TableCell className={c.th} rowSpan={1} colSpan={3}>Januari</TableCell>
                            <TableCell className={c.th} rowSpan={1} colSpan={3}>Februari</TableCell>
                            <TableCell className={c.th} rowSpan={1} colSpan={3}>Maret</TableCell>
                            <TableCell className={c.th} rowSpan={1} colSpan={3}>April</TableCell>
                            <TableCell className={c.th} rowSpan={1} colSpan={3}>Mei</TableCell>
                            <TableCell className={c.th} rowSpan={1} colSpan={3}>Juni</TableCell>
                            <TableCell className={c.th} rowSpan={1} colSpan={3}>Juli</TableCell>
                            <TableCell className={c.th} rowSpan={1} colSpan={3}>Agustus</TableCell>
                            <TableCell className={c.th} rowSpan={1} colSpan={3}>September</TableCell>
                            <TableCell className={c.th} rowSpan={1} colSpan={3}>Oktober</TableCell>
                            <TableCell className={c.th} rowSpan={1} colSpan={3}>November</TableCell>
                            <TableCell className={c.th} rowSpan={1} colSpan={3}>Desember</TableCell>
                          </TableRow>
                          <TableRow sx={{ background: "#E5E5E5", }}>
                            <TableCell className={c.th} rowSpan={2}>Budget</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Cost/Kg</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Real</TableCell>

                            <TableCell className={c.th} rowSpan={2}>Budget</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Cost/Kg</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Real</TableCell>

                            <TableCell className={c.th} rowSpan={2}>Budget</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Cost/Kg</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Real</TableCell>

                            <TableCell className={c.th} rowSpan={2}>Budget</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Cost/Kg</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Real</TableCell>

                            <TableCell className={c.th} rowSpan={2}>Budget</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Cost/Kg</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Real</TableCell>

                            <TableCell className={c.th} rowSpan={2}>Budget</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Cost/Kg</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Real</TableCell>

                            <TableCell className={c.th} rowSpan={2}>Budget</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Cost/Kg</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Real</TableCell>

                            <TableCell className={c.th} rowSpan={2}>Budget</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Cost/Kg</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Real</TableCell>

                            <TableCell className={c.th} rowSpan={2}>Budget</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Cost/Kg</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Real</TableCell>

                            <TableCell className={c.th} rowSpan={2}>Budget</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Cost/Kg</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Real</TableCell>

                            <TableCell className={c.th} rowSpan={2}>Budget</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Cost/Kg</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Real</TableCell>

                            <TableCell className={c.th} rowSpan={2}>Budget</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Cost/Kg</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Real</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody >
                          {
                            budgetingData?.panen && budgetingData?.panen?.map((d: any, i: number) => {
                              return (
                                <TableRow>
                                  <TableCell className={c.th} rowSpan={1} colSpan={3}>{d?.name || '-'}</TableCell>
                                  {
                                    (d?.data && Array.isArray(d?.data)) && d?.data?.map((data: any, j: number) => {
                                      return <>
                                        <TableCell className={c.th} rowSpan={1}>{data?.budget != undefined ? rupiah.format(data?.budget || 0) : '-'}</TableCell>
                                        <TableCell className={c.th} rowSpan={1}>{data?.cost != undefined ? rupiah.format(data?.cost || 0) : '-'}</TableCell>
                                        <TableCell className={c.th} rowSpan={1}>{data?.real != undefined ? rupiah.format(data?.real || 0) : '-'}</TableCell>

                                      </>
                                    })
                                  }
                                </TableRow>

                              )
                            })
                          }
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </div>

                </>

              </Grid>
            </Grid>

          )
        }
      </div>
      <div>


        {
          (stateDropddown?.year && budgetingData?.rawat) && (
            <Grid container spacing={1}>
              <Grid item xs={12} md={12}>
                <>
                  <Typography fontSize={18} style={{ marginTop: 28 }} fontWeight={'700'}>Cost Rawat</Typography>
                  <div style={{ display: 'grid' }} >
                    <TableContainer style={{ marginTop: 16 }} component={Paper} >
                      <Table sx={{ minWidth: 650 }} size="small" aria-label="simple table">
                        <TableHead >
                          <TableRow sx={{ background: "#E5E5E5", }}>
                            <TableCell className={c.th} rowSpan={2} colSpan={3}>{constructTableName()}</TableCell>
                            <TableCell className={c.th} rowSpan={1} colSpan={3}>Januari</TableCell>
                            <TableCell className={c.th} rowSpan={1} colSpan={3}>Februari</TableCell>
                            <TableCell className={c.th} rowSpan={1} colSpan={3}>Maret</TableCell>
                            <TableCell className={c.th} rowSpan={1} colSpan={3}>April</TableCell>
                            <TableCell className={c.th} rowSpan={1} colSpan={3}>Mei</TableCell>
                            <TableCell className={c.th} rowSpan={1} colSpan={3}>Juni</TableCell>
                            <TableCell className={c.th} rowSpan={1} colSpan={3}>Juli</TableCell>
                            <TableCell className={c.th} rowSpan={1} colSpan={3}>Agustus</TableCell>
                            <TableCell className={c.th} rowSpan={1} colSpan={3}>September</TableCell>
                            <TableCell className={c.th} rowSpan={1} colSpan={3}>Oktober</TableCell>
                            <TableCell className={c.th} rowSpan={1} colSpan={3}>November</TableCell>
                            <TableCell className={c.th} rowSpan={1} colSpan={3}>Desember</TableCell>
                          </TableRow>
                          <TableRow sx={{ background: "#E5E5E5", }}>
                            <TableCell className={c.th} rowSpan={2}>Budget</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Cost/Ha</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Real</TableCell>

                            <TableCell className={c.th} rowSpan={2}>Budget</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Cost/Ha</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Real</TableCell>

                            <TableCell className={c.th} rowSpan={2}>Budget</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Cost/Ha</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Real</TableCell>

                            <TableCell className={c.th} rowSpan={2}>Budget</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Cost/Ha</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Real</TableCell>

                            <TableCell className={c.th} rowSpan={2}>Budget</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Cost/Ha</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Real</TableCell>

                            <TableCell className={c.th} rowSpan={2}>Budget</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Cost/Ha</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Real</TableCell>

                            <TableCell className={c.th} rowSpan={2}>Budget</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Cost/Ha</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Real</TableCell>

                            <TableCell className={c.th} rowSpan={2}>Budget</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Cost/Ha</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Real</TableCell>

                            <TableCell className={c.th} rowSpan={2}>Budget</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Cost/Ha</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Real</TableCell>

                            <TableCell className={c.th} rowSpan={2}>Budget</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Cost/Ha</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Real</TableCell>

                            <TableCell className={c.th} rowSpan={2}>Budget</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Cost/Ha</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Real</TableCell>

                            <TableCell className={c.th} rowSpan={2}>Budget</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Cost/Ha</TableCell>
                            <TableCell className={c.th} rowSpan={2}>Real</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody >
                          {
                            budgetingData?.rawat && budgetingData?.rawat?.map((d: any, i: number) => {
                              return (
                                <TableRow>
                                  <TableCell className={c.th} rowSpan={1} colSpan={3}>{d?.name || '-'}</TableCell>
                                  {
                                    (d?.data && Array.isArray(d?.data)) && d?.data?.map((data: any, j: number) => {
                                      return <>
                                        <TableCell className={c.th} rowSpan={1}>{data?.budget != undefined ? rupiah.format(data?.budget || 0) : '-'}</TableCell>
                                        <TableCell className={c.th} rowSpan={1}>{data?.cost != undefined ? rupiah.format(data?.cost || 0) : '-'}</TableCell>
                                        <TableCell className={c.th} rowSpan={1}>{data?.real != undefined ? rupiah.format(data?.real || 0) : '-'}</TableCell>

                                      </>
                                    })
                                  }
                                </TableRow>

                              )
                            })
                          }
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </div>

                </>

              </Grid>
            </Grid>

          )
        }
      </div>



      {/* {org && date?.dateString ?
        <>
          <Button sx={{ position: 'absolute', right: "25px" }} onClick={async () => {
            const r = await props?.dispatch?.ePlantation?.dashboard?.exportBudgetingRealization({
              organizationId: org || '',
              year: date?.dateString || '',
              subActivityId: subActivity || ''
            })
            // @ts-ignore
            if (r?.error) {
              setErr(true)
            }
          }}>Export</Button>
          {(subActivityCategory === "") &&
            <BudgetingRealizationScreenTable
              {...props}
              label="Total Produksi"
              data={budgetingData?.totalProduction?.data}
            />
          }
          {(subActivityCategory === "Panen" || subActivityCategory === "") &&
            <BudgetingRealizationScreenTable
              {...props}
              label="Biaya Panen"
              data={budgetingData?.harvestCost?.data}
            />
          }
          {(subActivityCategory === "Rawat" || subActivityCategory === "") &&
            <BudgetingRealizationScreenTable
              {...props}
              label="Biaya Rawat"
              data={budgetingData?.takeCareCost?.data}
            />
          }
          <BudgetingRealizationScreenTable
            {...props}
            label="Biaya Transport"
            data={budgetingData?.takeCareCost?.data}
          />
          <BudgetingRealizationScreenTable
            {...props}
            label="Biaya Maintenance"
            data={budgetingData?.maintenanceCost?.data}
          />
          <BudgetingRealizationScreenTable
            {...props}
            label="Biaya Material"
            data={budgetingData?.materialCost?.data}
            material={true}
          />
        </>
        :
        <EmptyStateModule orgName='Cost Budget Vs Realization' moduleName='Cost Budget Vs Realization' {...props} />
      } */}
      {budgetingLoading &&
        <CircularIndeterminate />
      }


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

const BudgetingVsRealizationScreenFinal: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const hasReadAccess = useAccessValue(roleModules, Access.REPORT_BUDGETING_REALIZATION)
  useEffect(() => {
    if (roleModules) {
      if (!hasReadAccess) {
        props?.router?.replace("/404")
      }
    }

  }, [hasReadAccess, roleModules])
  return (
    // <Typography>Hello world</Typography>
    <BudgetingRealizationScreen {...props} />
  )
}

export default withRouter(BudgetingVsRealizationScreenFinal);