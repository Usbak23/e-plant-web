import { ComponentProps } from '@app/model/ComponentProps'
import SelectBox from '@app/presentation/components/select-box'
import { monthList } from '@app/presentation/utils/data'
import { LocalizationProvider, MobileDatePicker } from '@mui/lab'
import { Grid, InputAdornment, TextField, Typography } from '@mui/material'
import React, { useEffect, useState } from 'react'
import TodayIcon from '@mui/icons-material/Today'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import Button from '@app/presentation/components/button'
import CardProductionInfoSimple from '@app/presentation/components/card-production-info'
import formatReadableNumber from '../../master/costs/_components/_ToReadableNumberFormat'
import { DashboardProduksiCharts } from '@app/model/Dashboard'
import { withRouter } from 'next/router'
import { useAccessValue } from '@domain/utils/hooks/access'
import Access from '@domain/utils/accesses'
import FourOhFour from '@app/pages/404'


interface PerOrganisasiType {
    organizationId?: string
    divisiId?: string
    year?: string
    month?: string
}

interface DropdownStateType {
    organization: string,
    year: string,
    month: string
}

const DashboardPerOrganisasi: React.FC<ComponentProps> = props => {
    const currentUser = props?.db?.user?.currentUser?.data
    const currentUserOrg = currentUser?.organization?.includes(",") ? currentUser?.organization?.split(",") : [currentUser?.organization]
    const organizationOptions = useOrganizationOptions({})
    const params = props?.router?.query as PerOrganisasiType
    const [stateDropdown, setStateDropdown] = useState<DropdownStateType>({
        organization: '',
        year: params?.year || new Date().getFullYear.toString(),
        month: ''
    })

    const orgOptions = currentUserOrg?.filter((r: any) => r === organizationOptions?.find(res => res?.id === r)?.id)?.map((r: any) => {
        const data = organizationOptions?.find(res => res?.id === r)
        return data
    })

    const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
    const isHaveAccess = useAccessValue(roleModules, Access.DASHBOARD_PRODUCTION_PER_GROUP)


    //Static view-only
    const dashboardProduksiOrganisasi = props?.db?.ePlantation?.dashboard?.dashboardProduksiOrganisasi?.data

    //dynamic iframes
    const dashboardProduksiCharts = props?.db?.ePlantation?.dashboard?.dashboardProduksiCharts?.data || []

    const getDashboardProduksi = () => {
        props?.dispatch?.ePlantation?.dashboard?.getDashboardProduksiOrganisasi({
            year: params?.year,
            month: params?.month
        })
    }


    const getDashboardProduksiCharts = () => {
        props?.dispatch?.ePlantation?.dashboard?.getDashboardProduksiCharts({
            year: stateDropdown?.year,
            month: stateDropdown?.month,
            organization: stateDropdown?.organization
        })
    }

    useEffect(() => {
        if (params?.year) {
            getDashboardProduksi()
        }
    }, [params?.month, params?.year])

    useEffect(() => {
        setStateDropdown(prev => {
            return {
                ...prev,
                organization: '',
                year: params?.year || new Date().getFullYear.toString(),
                month: ''
            }
        })
    }, [])

    // useEffect(() => {
    //     getDashboardProduksiCharts()
    // }, [stateDropdown])

    return Boolean(isHaveAccess) ?
    
    
    <div id={'perorganisasi'} className='mt-16 mx-4 pb-32'>
        <div className='px-4 mx-4'>
            <Grid container spacing={3} >
                <Grid container spacing={3}>
                    <Grid item xs={12} md={4}>
                        <SelectBox
                            id={'organizationId'}
                            name={'organizationId'}
                            onChange={(e) => {
                                const val = e?.target?.value as string
                                setStateDropdown(prev => {
                                    return {
                                        ...prev,
                                        organization: val || ''
                                    }
                                })
                            }}
                            value={stateDropdown?.organization}
                            label={'Organisasi'}
                            options={orgOptions[0] === undefined ? organizationOptions : orgOptions}
                            placeholder={'Pilih Organisasi'}
                        />
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <LocalizationProvider dateAdapter={AdapterDateFns}>
                            <MobileDatePicker
                                label="Tahun"
                                value={stateDropdown?.year}
                                views={['year']}
                                onChange={(newValue) => {
                                    new Date().toJSON()
                                    if (newValue) {
                                        // @ts-ignore
                                        const dateString = newValue.getFullYear()?.toString()
                                        setStateDropdown((prevVal: DropdownStateType) => {
                                            return {
                                                ...prevVal,
                                                year: dateString
                                            }
                                        })
                                    } else {
                                        // @ts-ignore
                                        setDate({ date: null, dateString: "" })
                                    }
                                }}
                                inputFormat="yyyy"
                                renderInput={(params) => <TextField
                                    required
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
                    <Grid item xs={12} md={4}>
                        <SelectBox
                            id={'month'}
                            name={'month'}
                            onChange={(e) => {
                                const val = e?.target?.value as string
                                if (val) {
                                    const monthNumber = monthList?.find((x: any) => x?.displayValue === val)?.id
                                    setStateDropdown((prevVal: DropdownStateType) => {
                                        return {
                                            ...prevVal,
                                            month: monthNumber?.toString() || ''
                                        }
                                    })
                                } else {
                                    setStateDropdown((prevVal: DropdownStateType) => {
                                        return {
                                            ...prevVal,
                                            month: ''
                                        }
                                    })

                                }
                            }}
                            //   value={month?.value}
                            value={stateDropdown?.month ? monthList.find(m => m.id == stateDropdown.month)?.value : ''}
                            label={'Bulan'}
                            options={monthList}
                            placeholder={'Pilih Bulan'}
                        />
                    </Grid>
                </Grid>
                <Grid className='mt-8' item md={12} xs={12} xl={12}>
                    <div style={styleWrapperCard}>
                        <div className='flex flex-grow flex-row justify-between p-4 gap-2'>
                            <Typography fontSize={20} fontWeight={'500'} color={'#000'}>Dashboard Produksi Group</Typography>
                        </div>

                        <Grid item className='flex flex-row gap-4 mr-16 ml-16' xs={12} md={12}>
                            <CardProductionInfoSimple
                                title={'Budget Sensus'}
                                value={dashboardProduksiOrganisasi?.productionGroup?.budget ? formatReadableNumber(dashboardProduksiOrganisasi?.productionGroup?.budget || '0') : '-'}
                                unit={'Kg'} />
                            <CardProductionInfoSimple
                                title={'Realisasi'}
                                value={dashboardProduksiOrganisasi?.productionGroup?.realisasi ? formatReadableNumber(dashboardProduksiOrganisasi?.productionGroup?.realisasi || '0') : '-'}
                                unit={'Kg'} />
                            <CardProductionInfoSimple title={'Persentase'} value={dashboardProduksiOrganisasi?.productionGroup?.persentase?.data ? dashboardProduksiOrganisasi?.productionGroup?.persentase?.data?.toFixed(2) : '-'} unit={'%'} flag={dashboardProduksiOrganisasi?.productionGroup?.persentase?.status || undefined} />
                        </Grid>
                    </div>
                </Grid>


                <Grid item className='mt-8' md={12} xs={12} xl={12}>
                    <div style={styleWrapperCard}>
                        <div className='flex flex-grow flex-row justify-between p-4 gap-2'>
                            <Typography fontSize={20} fontWeight={'500'} color={'#000'}>Dashboard Produksi Organisasi</Typography>
                        </div>

                        <Grid container spacing={3}>
                            {
                                (dashboardProduksiOrganisasi?.productionOrganization || [])?.map((d: {
                                    name: string,
                                    budget: number,
                                    realisasi: number,
                                    persentase: number,
                                    status: number
                                }, i: number) => (
                                    <Grid item xs={12} md={4}>
                                        {/* <Typography>{JSON.stringify(d)}</Typography> */}
                                        {/* <Typography>{d?.status}</Typography> */}
                                        <CardProductionInfoSimple
                                            title={d?.name}
                                            value={d?.persentase != undefined && d?.persentase != null ? d.persentase?.toFixed(2) : '-'}
                                            unit={'%'}
                                            flag={d?.status == undefined ? undefined : d?.status}
                                            additionalLabels={[
                                                {
                                                    label: 'Budget',
                                                    value: d?.budget != undefined ? formatReadableNumber(d.budget) : '-'
                                                },
                                                {
                                                    label: 'Realisasi',
                                                    value: d?.realisasi != undefined ? formatReadableNumber(d.realisasi) : '-'
                                                },
                                            ]}
                                        />
                                    </Grid>

                                ))
                            }

                        </Grid>
                    </div>
                </Grid>

                {/* Dynamic Metabase iframes - Temporarily commented */}
                {/* {
                    (dashboardProduksiCharts || [])?.map((d: DashboardProduksiCharts, i: number) => (
                        <Grid item className='mt-8' md={12} xs={12} xl={12}>
                            <iframe style={{
                                boxShadow: "0px 3px 10px rgba(0, 0, 0, 0.15)", borderRadius: 8
                            }} src={d?.data?.iframe?.includes('http://') ? d?.data?.iframe?.replace("http", "https") : d?.data?.iframe} width="100%" height="600" ></iframe>
                        </Grid>
                    ))
                } */}
            </Grid>
        </div>
    </div>

    :

    <FourOhFour/>
}


const styleWrapperCard: any = {
    alignSelf: 'center',
    display: 'flex',
    flex: 1,
    flexGrow: 1,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    flexDirection: 'column'
}

export default withRouter(DashboardPerOrganisasi)