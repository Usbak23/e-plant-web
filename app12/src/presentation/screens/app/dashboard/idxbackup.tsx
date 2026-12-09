import { ComponentProps } from '@app/model/ComponentProps'
import routes from '@presentation/Routes'
import React, { useEffect, useState } from 'react'
import { withRouter } from 'next/router'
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
    const [error, setError] = React.useState(false)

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
    const divisionOptions = useDivisionOptions({ organization: org })
    const subActivityOptions = useSubActivityByTakeCareOptions()
    const subActivityRawatDanPanen = useSubActivityOptions() //used in budgeting
    const orgOptions = currentUserOrg?.filter((r: any) => r === organizationOptions?.find(res => res?.id === r)?.id)?.map((r: any) => {
        const data = organizationOptions?.find(res => res?.id === r)
        return data
    })

    const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
    const access = {
        dashboard: {
            pmbOrganization: true,
            refraksiPks: true,
            totalRestan: true,
            totalProduction: useAccessValue(roleModules, Access.DASHBOARD_TOTAL_PROCUCTION),
            totalCareAndFertilizing: useAccessValue(roleModules, Access.DASHBOARD_TOTAL_CARE_AND_FERTILIZING),
            treatmentResult: useAccessValue(roleModules, Access.DASHBOARD_TREATMENT_RESULT),
            budgeting: useAccessValue(roleModules, Access.DASHBOARD_BUDGETING),
            takecareCostHa: useAccessValue(roleModules, Access.DASHBOARD_TAKE_CARE_COST_HA),
            harvestCostKg: useAccessValue(roleModules, Access.DASHBOARD_HARVEST_COST_KG),
            productionPerForeman: useAccessValue(roleModules, Access.DASHBOARD_PROCUCTION_PER_FOREMAN),
            productionPerPermanent: useAccessValue(roleModules, Access.DASHBOARD_PROCUCTION_PER_PERMANENT),
            qualityPerBlock: useAccessValue(roleModules, Access.DASHBOARD_QUALITY_FRUIT_PER_BLOCK),
        },
        report: {
            reportBjr: useAccessValue(roleModules, Access.REPORT_BJR_PER_BLOCK),
            reportBpbks: useAccessValue(roleModules, Access.REPORT_R_PMB),
            reportAkp: useAccessValue(roleModules, Access.REPORT_AKP),
            reportYield: useAccessValue(roleModules, Access.REPORT_YIELD),
        }
    }
    const accessLeftAnd = access?.report?.reportBjr && access?.report?.reportAkp && access?.report?.reportBpbks && access?.report?.reportYield
    const accessRightAnd = access?.dashboard?.productionPerForeman && access?.dashboard?.productionPerPermanent && access?.dashboard?.qualityPerBlock
    const accessLeftOr = access?.report?.reportBjr || access?.report?.reportAkp || access?.report?.reportBpbks || access?.report?.reportYield
    const accessRightOr = access?.dashboard?.productionPerForeman || access?.dashboard?.productionPerPermanent || access?.dashboard?.qualityPerBlock

    useEffect(() => {
        setTimeout(() => {
            setLoading(false)
        }, 2500)
    }, [])
    useEffect(() => {
        if (
            (access?.dashboard?.refraksiPks === true) ||
            (access?.dashboard?.totalRestan === true) ||
            (access?.dashboard?.totalProduction === true) ||
            (access?.dashboard?.totalCareAndFertilizing === true) ||
            (access?.dashboard?.treatmentResult === true) ||
            (access?.dashboard?.budgeting === true) ||
            (access?.dashboard?.takecareCostHa === true) ||
            (access?.dashboard?.harvestCostKg === true) ||
            (access?.dashboard?.productionPerForeman === true) ||
            (access?.dashboard?.productionPerPermanent === true) ||
            (access?.dashboard?.qualityPerBlock === true)
        ) {
            if (orgOptions?.length > 0)
                setOrg(orgOptions[0]?.value)
        }
    }, [orgOptions[0] !== undefined])
    useEffect(() => {
        if (date?.dateString && month?.id) {
            setMinDateRestan(`${date.dateString}/${parseInt(month.id) < 10 ? '0' + month.id : month.id}/01`)
            setMaxDateRestan(`${date.dateString}/${parseInt(month.id) < 10 ? '0' + month.id : month.id}/${getLastDay(parseInt(date.dateString), parseInt(month.id)).toString()}`)
        } else {
            setMinDateRestan('')
            setMaxDateRestan('')
        }

        if (
            (access?.dashboard?.refraksiPks === true) ||
            (access?.dashboard?.totalProduction === true) ||
            (access?.dashboard?.totalCareAndFertilizing === true) ||
            (access?.dashboard?.productionPerForeman === true) ||
            (access?.dashboard?.productionPerPermanent === true) ||
            (access?.dashboard?.qualityPerBlock === true)
        ) {
            if ((org && date?.dateString) || (org && date?.dateString && month?.id))
                getAllChart()
        }
    }, [org, divs, date?.dateString, month?.id, subActivity, subActivityInBudgeting, restanParamsDate])
    if (!loading) {
        if (
            (access?.dashboard?.totalRestan === true) ||
            (access?.dashboard?.refraksiPks === true) ||
            (access?.dashboard?.totalProduction === true) ||
            (access?.dashboard?.totalCareAndFertilizing === true) ||
            (access?.dashboard?.productionPerForeman === true) ||
            (access?.dashboard?.productionPerPermanent === true) ||
            (access?.dashboard?.qualityPerBlock === true)
        ) {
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


                        <div className="mt-6">
                            <Grid container spacing={3}>
                                {(org && date?.dateString) && allState?.map((r: any, index: any) => (
                                    ((r?.slug === "pmb-organization" && true)
                                        || (r?.slug == 'pmb-division' && true)
                                        || (r?.slug == 'refraksi-pks' && true)
                                        || (r?.slug == 'total-restan' && true)
                                        || (r?.slug === "total-produksi" && access?.dashboard?.totalProduction)
                                        || (r?.slug === "total-rawat-dan-pemupukan" && access?.dashboard?.totalCareAndFertilizing)
                                        || (r?.slug === "hasil-perawatan" && access?.dashboard?.treatmentResult)
                                        || (r?.slug === "budgeting" && access?.dashboard?.budgeting)
                                        || (r?.slug === "biaya-rawat-ha" && access?.dashboard?.takecareCostHa)
                                        || (r?.slug === "biaya-panen-kg" && access?.dashboard?.harvestCostKg)
                                        || (r?.slug === "kualitas-buah-per-blok" && access?.dashboard?.qualityPerBlock)) &&
                                    <Grid item xs={12} md={12} key={`${r}-${index}`}>
                                        <div style={r?.slug === 'pmb-organization' ||
                                            r?.slug == 'pmb-division' ||
                                            r?.slug === "hasil-perawatan" ||
                                            r?.slug == 'budgeting' ? { position: "relative", background: 'white', borderRadius: '6px', padding: '10px', } : { position: "relative" }}>
                                            {(r?.slug === "pmb-organization" || r?.slug == 'pmb-division') &&
                                                <Button
                                                    style={{ borderRadius: 5, position: "absolute", right: 88, top: 25, height: 25, width: "fit-content", fontSize: 10 }}
                                                    onClick={() => {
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
                                                    }}
                                                >Lihat Laporan
                                                </Button>
                                            }



                                            {r?.slug === "hasil-perawatan" &&
                                                <div style={{ width: '250px', minWidth: 'fitContent', float: 'right', marginRight: '12px', }}>
                                                    <AutocompleteSingleBoxed
                                                        id={'subActivityId'}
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
                                            }



                                            {
                                                r?.slug === 'budgeting' && <div style={{ width: '250px', minWidth: 'fitContent', float: 'right', marginRight: '12px' }}>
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
                                            }


                                            {
                                                r?.slug == 'total-restan' && <div style={{ borderRadius: 5, position: "absolute", right: 88, top: 25, width: "fit-content", fontSize: 10 }}>
                                                    <div className={'flex flex-row gap-4'}>
                                                        < LocalizationProvider dateAdapter={AdapterDateFns}>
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
                                                            style={{ minWidth: 155, alignSelf: 'end', height: 38 }}
                                                            // style={{ borderRadius: 5, position: "absolute", right: 25, top: 15, height: 25, width: "fit-content", fontSize: 10 }}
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


                                                </div>
                                            }
                                            <iframe style={{
                                                // paddingTop: r?.slug == 'pmb-organization' && (!divs && Object.keys(month).length == 0) ? '0px' : '20px',
                                                boxShadow: "0px 3px 10px rgba(0, 0, 0, 0.15)", borderRadius: 8
                                            }} src={r?.data?.iframe?.includes('http://') ? r?.data?.iframe?.replace("http", "https") : r?.data?.iframe} width="100%" height="600" ></iframe>
                                        </div>
                                    </Grid>


                                ))}
                                {
                                    accessLeftOr && accessRightOr ?
                                        <>
                                            <Grid item xs={12} md={6}>
                                                <Grid container spacing={3}>
                                                    {(org && date?.dateString) && allState?.map((r: any, index: any) => (
                                                        ((r?.slug === "bjr" && access?.report?.reportBjr)
                                                            || (r?.slug === "pmb" && access?.report?.reportBpbks)
                                                            || (r?.slug === "akp" && access?.report?.reportAkp)
                                                            || (r?.slug === "yield" && access?.report?.reportYield)) &&
                                                        <Grid item xs={12} md={12} key={`${r}-${index}`}>
                                                            <div style={{ position: "relative" }}>
                                                                {(r?.slug === "bjr" || r?.slug == 'pmb') &&
                                                                    <Button
                                                                        style={{ borderRadius: 5, position: "absolute", right: 25, top: 15, height: 25, width: "fit-content", fontSize: 10 }}
                                                                        onClick={() => {
                                                                            props?.router?.push({
                                                                                pathname:
                                                                                    r?.slug === "bjr" ? `${routes?.bjr}`
                                                                                        : r?.slug == "pmb" ? `${routes?.rPmb}` : "",
                                                                                query: {
                                                                                    organizationId: org,
                                                                                    divisionId: divs,
                                                                                    year: date?.date ? date?.date?.toString() : null,
                                                                                    yearString: date?.dateString,
                                                                                    monthId: month?.id,
                                                                                    monthValue: month.value,
                                                                                }
                                                                            })
                                                                        }}
                                                                    >Lihat Laporan
                                                                    </Button>
                                                                }
                                                                <iframe style={{ boxShadow: "0px 3px 10px rgba(0, 0, 0, 0.15)", borderRadius: 8 }} src={r?.data?.iframe?.includes('http://') ? r?.data?.iframe?.replace("http", "https") : r?.data?.iframe} width="100%" height="500" ></iframe>
                                                            </div>
                                                        </Grid>
                                                    ))}
                                                </Grid>
                                            </Grid>
                                            <Grid item xs={12} md={6}>
                                                <Grid container spacing={3}>
                                                    {(org && date?.dateString) && allState?.map((r: any, index: any) => (
                                                        ((r?.slug === "produksi-per-mandor" && access?.dashboard?.productionPerForeman)
                                                            || (r?.slug === "produksi-per-pemanen" && access?.dashboard?.productionPerPermanent)
                                                            // || (r?.slug === "kualitas-buah-per-blok" && access?.dashboard?.qualityPerBlock)
                                                        ) &&
                                                        <Grid item xs={12} md={12} key={`${r}-${index}`}>
                                                            <div style={{ position: "relative" }}>
                                                                <iframe style={{ boxShadow: "0px 3px 10px rgba(0, 0, 0, 0.15)", borderRadius: 8 }} src={r?.data?.iframe?.includes('http://') ? r?.data?.iframe?.replace("http", "https") : r?.data?.iframe} width="100%" height={"500"} ></iframe>
                                                            </div>
                                                        </Grid>
                                                    ))}
                                                </Grid>
                                            </Grid>

                                        </>
                                        :
                                        accessLeftOr ?
                                            (org && date?.dateString) && allState?.map((r: any, index: any) => (
                                                ((r?.slug === "bjr" && access?.report?.reportBjr)
                                                    || (r?.slug === "pmb" && access?.report?.reportBpbks)
                                                    || (r?.slug === "akp" && access?.report?.reportAkp)
                                                    || (r?.slug === "yield" && access?.report?.reportYield)) &&
                                                <Grid item xs={12} md={6} key={`${r}-${index}`}>
                                                    <div style={{ position: "relative" }}>
                                                        {(r?.slug === "bjr" || r?.slug === 'pmb') &&
                                                            <Button
                                                                style={{ borderRadius: 5, position: "absolute", right: 15, top: 15, height: 25, width: "fit-content", fontSize: 10 }}
                                                                onClick={() => {
                                                                    props?.router?.push({
                                                                        pathname:
                                                                            r?.slug === "bjr" ? `${routes?.bjr}`
                                                                                : r?.slug == 'pmb' ? `${routes?.rPmb}` : "",
                                                                        query: {
                                                                            organizationId: org,
                                                                            divisionId: divs,
                                                                            year: date?.date ? date?.date?.toString() : null,
                                                                            yearString: date?.dateString,
                                                                            monthId: month?.id,
                                                                            monthValue: month.value,
                                                                        }
                                                                    })
                                                                }}
                                                            >Lihat Laporan
                                                            </Button>
                                                        }
                                                        <iframe style={{ boxShadow: "0px 3px 10px rgba(0, 0, 0, 0.15)", borderRadius: 8 }} src={r?.data?.iframe?.includes('http://') ? r?.data?.iframe?.replace("http", "https") : r?.data?.iframe} width="100%" height="500" ></iframe>
                                                    </div>
                                                </Grid>
                                            ))
                                            : accessRightOr &&
                                            (org && date?.dateString) && allState?.map((r: any, index: any) => (
                                                ((r?.slug === "produksi-per-mandor" && access?.dashboard?.productionPerForeman)
                                                    || (r?.slug === "produksi-per-pemanen" && access?.dashboard?.productionPerPermanent)
                                                    // || (r?.slug === "kualitas-buah-per-blok" && access?.dashboard?.qualityPerBlock)
                                                ) &&
                                                <Grid item xs={12} md={6} key={`${r}-${index}`}>
                                                    <div style={{ position: "relative" }}>
                                                        <iframe style={{ boxShadow: "0px 3px 10px rgba(0, 0, 0, 0.15)", borderRadius: 8 }} src={r?.data?.iframe?.includes('http://') ? r?.data?.iframe?.replace("http", "https") : r?.data?.iframe} width="100%" height={"500"} ></iframe>
                                                    </div>
                                                </Grid>
                                            ))
                                }

                            </Grid>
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