import * as Yup from 'yup'
import {ComponentProps} from '@app/model/ComponentProps'
import {SPBBlockType, SPBFormData, SPBFormDataCreate, SPBType, SPBTypeEditResponse} from '@app/model/Spb'
import MainDialog, {MainDialogProps} from '@app/presentation/components/main-dialog'
import {formatDateFromString, formateDateFromStringWithDDMMYYY, } from '@app/presentation/utils/data'
import {FieldArray, Form, Formik, FormikHelpers, FormikValues, useFormikContext} from 'formik'
import React, {Fragment, useEffect, useState} from 'react'
import {LocalizationProvider, MobileDatePicker} from '@mui/lab'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import {Autocomplete, Box, CircularProgress, Grid, InputAdornment, Paper, SelectChangeEvent, TextField} from '@mui/material'
import SelectBox from '@app/presentation/components/select-box'
import {useOrganizationOptions} from '@domain/redux/e-plantation/organization/hook'
import {useTransportationType} from '@domain/redux/e-plantation/base-and-norm/hook'
import {useSelector} from 'react-redux'
import {RootState} from '@domain/redux/store'
import makeStyles from '@mui/styles/makeStyles'
import {nomorPoDoForSPBModule, usePONumbersWithDrive} from '@domain/redux/e-plantation/spb/hook'
import Button from '@app/presentation/components/button'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'

interface DialogStateType {
    type: 'SUCCESS' | 'ERROR' | 'IDLE',
    message: string
}
const useStyles = makeStyles(() => ({
    iconInCard: {
        color: '#FFF',
        borderRadius: 10,
        marginLeft: 4,
        backgroundColor: '#24272B',
        '&:hover': {
            background: "#24272B"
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
        },
        "& .MuiOutlinedInput-notchedOutline": {
            border: 'none'
        }
    },
}))

export interface SPBDialogProps extends ComponentProps {
    isEdit?: boolean
    isDetail?: boolean
    // initEditValue?: SPBType
    initEditValue?: SPBTypeEditResponse
    openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
    callback?: () => void
}

const validationSchema = Yup.object({
    date: Yup.string().required('Tanggal tidak boleh kosong'),
    organizationId: Yup.string().required('Organisasi tidak boleh kosong'),
    poId: Yup.string().required('No. Nota (PO/DO) tidak boleh kosong'),
    pksName: Yup.string().required('Nama PKS tidak boleh kosong'),
    transportType: Yup.number().required('Jenis Angkutan tidak boleh kosong'),
    itemId: Yup.string().required('No kendaraan tidak boleh kosong'),
    driver: Yup.string().required('Supir tidak boleh kosong').nullable(),
    description: Yup.string().required('Keterangan tidak boleh kosong'),
    spbBlocks: Yup.array().notRequired().of(
        Yup.object().shape({
            blockId: Yup.string().required('Blok tidak boleh kosong'),
            totalJanjang: Yup.number().required('Jumlah Janjang tidak boleh kosong').min(0, 'Minimal adalah 0'),
            brondolan: Yup.number().required('Brondolan (Kg) tidak boleh kosong'),
            handlingEachUnit: Yup.number().notRequired().nullable(),
            lansiran: Yup.number().notRequired().nullable(),
        })
    )
})

const SPBDialog: React.FC<SPBDialogProps> = (props) => {
    const c = useStyles()
    const isEdit = Boolean(props.isEdit)
    const passedData = props.initEditValue
    const openCloseState = props.openCloseState
    const dialogTitle = isEdit ? 'Ubah SPB' : 'Tambah SPB'

    const initialValues: SPBFormData = {
        date: isEdit ? passedData?.date : '',
        poId: isEdit ? passedData?.po?.id : '',
        organizationId: passedData?.organization?.id || '',
        pksName: passedData?.pksName || '',
        transportType: passedData?.transportType || 1,
        itemId: passedData?.item?.id || '',
        driver: passedData?.driver || '',
        description: passedData?.description || '',
        spbBlocks: passedData?.spbBlocks?.map((e) => {
            const cont: SPBBlockType = {}
            cont.blockId = e?.block?.id;
            cont.totalJanjang = e?.totalJanjang;
            cont.handlingEachUnit = e?.handlingEachUnit;
            cont.lansiran = e?.lansiran;
            cont.brondolan = e?.brondolan;
            return cont
        }) || [],
    }

    const loadingOrganization = useSelector((state: RootState) => state.ePlantation.organization.organizationsList.loading)
    const organizationOptions = useOrganizationOptions({})
    const transportationType = useTransportationType()
    const [dialogState, setDialogState] = React.useState<DialogStateType>({
        type: 'IDLE',
        message: ''
    })


    const [payload, setPayload] = useState<SPBFormDataCreate>({
        date: '',
        organizationId: '',
        poId: null,
        pksName: '',
        transportType: 1,
        itemId: '',
        driver: '',
        description: '',
        spbBlocks: []
    })

    const numberPoDoOptions = nomorPoDoForSPBModule({
        organizationId: payload.organizationId,
        type: 'all',
        date: payload.date
    })

    const closeMainDialog = () => {
        openCloseState[1](false)
        props?.dispatch?.ePlantation?.spb?.clearStateCreateSPB()
        props?.dispatch?.ePlantation?.spb?.clearStateUpdateSPB()
    }

    const resetStateValues = () => {
        setPayload({
            date: '',
            organizationId: '',
            poId: null,
            pksName: '',
            transportType: 1,
            itemId: '',
            driver: '',
            description: '',
            spbBlocks: []
        })
    }

    const buttonRef = React.useRef<HTMLButtonElement>(null)

    const isValidJsonString = (message: any) => {
        try {
            JSON.parse(message)
            return true
        } catch (e) {
            return false
        }
    }

    const handleSubmitCreateSPB = async (values: SPBFormData, actions: FormikHelpers<SPBFormData>) => {
        try {
            const payloadCreate = {
                ...values,
            } as SPBFormData
            await props?.dispatch?.ePlantation?.spb?.createSPB(payloadCreate).unwrap()
            setDialogState(previousValue => {
                return {
                    ...previousValue,
                    type: 'SUCCESS',
                    message: 'SPB berhasil disimpan'
                }
            })
            resetStateValues()
            actions.resetForm()
            closeMainDialog()
        } catch (e: any) {
            const isValidJson = isValidJsonString(e?.message)
            if (isValidJson) {
                const parsed = JSON.parse(e?.message)
                setDialogState(previousValue => {
                    return {
                        ...previousValue,
                        type: 'ERROR',
                        message: parsed?.message || 'Gagal menyimpan SPB'
                    }
                })
            } else {
                setDialogState(previousValue => {
                    return {
                        ...previousValue,
                        type: 'ERROR',
                        message: 'Gagal menyimpan SPB'
                    }
                })
            }
        }
    }

    const handleSubmitEditSPB = async (values: SPBFormData, actions: FormikHelpers<SPBFormData>) => {
        try {
            const payloadEdit = {
                ...values,
            } as SPBFormData
            await props?.dispatch?.ePlantation?.spb?.updateSPB({...payloadEdit, id: passedData!.id}).unwrap()
            setDialogState(previousValue => {
                return {
                    ...previousValue,
                    type: 'SUCCESS',
                    message: 'SPB berhasil disimpan'
                }
            })
            resetStateValues()
            actions.resetForm()
            closeMainDialog()
        } catch (e: any) {
            const isValidJson = isValidJsonString(e?.message)
            if (isValidJson) {
                const parsed = JSON.parse(e?.message)
                setDialogState(previousValue => {
                    return {
                        ...previousValue,
                        type: 'ERROR',
                        message: parsed?.message || 'Gagal menyimpan SPB'
                    }
                })
            } else {
                setDialogState(previousValue => {
                    return {
                        ...previousValue,
                        type: 'ERROR',
                        message: 'Gagal menyimpan SPB'
                    }
                })
            }
        }
    }

    useEffect(() => {
        if (payload.date && payload.organizationId) {
            props?.dispatch.ePlantation.gardenTonnage.getGardenTonnageList({
                organizationId: payload.organizationId,
                type: 'all',
                date: payload.date
            })
        }
    }, [payload.date, payload.organizationId])


    useEffect(() => {
        if (passedData && isEdit) {
            setPayload({
                date: passedData?.date,
                organizationId: passedData?.organization?.id,
                poId: {
                    id: passedData?.po?.id,
                    value: passedData?.po?.id,
                    label: passedData?.po?.poNumber,
                    driverName: passedData?.po?.driver,
                    item: {
                        id: passedData?.item?.id,
                        serialNumber: passedData?.item?.serialNumber,
                        name: passedData?.item?.name
                    },
                    blokTonaseKebun: passedData?.spbBlocks?.map(b => {
                        return {
                            blockId: b?.block?.id,
                            block: b?.block,
                            totalJanjang: b?.totalJanjang
                        }
                    })
                },
                pksName: passedData?.pksName,
                transportType: passedData?.transportType,
                itemId: passedData?.item?.id,
                driver: passedData?.driver,
                description: passedData?.description,
                spbBlocks: passedData?.spbBlocks?.map((e) => {
                    const cont: SPBBlockType = {}
                    cont.blockId = e?.block?.id;
                    cont.totalJanjang = e?.totalJanjang;
                    cont.handlingEachUnit = e?.handlingEachUnit;
                    cont.lansiran = e?.lansiran;
                    cont.brondolan = e?.brondolan;
                    return cont
                }) || []
            })
        }
    }, [passedData])

    return <>
        <Formik
            enableReinitialize
            validationSchema={validationSchema}
            initialValues={initialValues}
            onSubmit={isEdit ? handleSubmitEditSPB : handleSubmitCreateSPB}>
            {({values, errors, ...formikProps}) => (
                <MainDialog
                    buttonRef={buttonRef}
                    openCloseState={openCloseState}
                    title={dialogTitle}
                    submitButtonLabel={dialogTitle}
                    closeButtonProps={{
                        onClick: () => {
                            closeMainDialog()
                            formikProps.resetForm()
                        }
                    }}
                    submitButtonProps={{
                        disabled: formikProps?.isSubmitting,
                        startIcon: formikProps?.isSubmitting ? <CircularProgress size={20} /> : <></>
                    }}
                >

                    <Form id={`${isEdit ? 'edit' : 'create'}-spb-form`} aria-label={'form'} noValidate>
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={6}>
                                <LocalizationProvider dateAdapter={AdapterDateFns}>
                                    <MobileDatePicker
                                        label="Tanggal"
                                        onAccept={(newValue) => {
                                            if (newValue) {
                                                const formattedValue = formatDateFromString(newValue)
                                                if (formattedValue == values.date) {
                                                    return
                                                }
                                                formikProps.setFieldValue('date', formattedValue)
                                                formikProps.setFieldValue('poId', '') // we reset the po do because the date is changes
                                                formikProps.setFieldValue('driver', '')
                                                formikProps.setFieldValue('spbBlocks', [])
                                                setPayload(previousValue => {
                                                    return {
                                                        ...previousValue,
                                                        date: formattedValue,
                                                        poId: null,
                                                        driver: ''
                                                    }
                                                })
                                            }
                                        }}
                                        inputFormat='dd MMMM yyyy'
                                        value={values.date}
                                        onChange={(newValuie) => { }}
                                        renderInput={(params) => <TextField
                                            {...params}
                                            placeholder={'Pilih Tanggal'}
                                            error={formikProps.touched.date && Boolean(errors.date)}
                                            helperText={formikProps.touched.date && errors.date}
                                            required
                                            InputProps={{
                                                ...params.InputProps,
                                                autoComplete: 'off',
                                                endAdornment: (
                                                    <InputAdornment position={'end'} />
                                                )
                                            }}
                                            InputLabelProps={{shrink: true}}
                                            onBlur={formikProps.handleChange} />} />
                                </LocalizationProvider>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <SelectBox
                                    id={'organizationId'}
                                    name={'organizationId'}
                                    label={'Nama Organisasi'}
                                    options={organizationOptions}
                                    placeholder={'Contoh: PT Aksara Integrasi Sejahtera'}
                                    onChange={(event, elm) => {
                                        const id = event?.target?.value as string
                                        if (id !== values.organizationId) {
                                            formikProps.setFieldValue('organizationId', event.target.value as string)
                                            formikProps.setFieldValue('poId', '') // we reset the number po do due to organization change
                                            formikProps.setFieldValue('driver', '') // we reset due to organization change that makes podo also changes
                                            formikProps.setFieldValue('spbBlocks', []) // reset the block
                                            formikProps.setFieldValue('itemId', '')
                                            setPayload((previousValue) => {
                                                return {
                                                    ...previousValue,
                                                    organizationId: event.target.value as string,
                                                    driver: "",
                                                    poId: null
                                                }
                                            })
                                        }
                                    }}
                                    onSelect={formikProps.handleChange}
                                    onBlur={formikProps.handleBlur}
                                    value={values.organizationId}
                                    error={formikProps.touched.organizationId && Boolean(errors.organizationId)}
                                    // @ts-ignore
                                    helperText={formikProps.touched.organizationId && errors.organizationId}
                                    required
                                    endAdornment={<InputAdornment position="end">
                                        {
                                            loadingOrganization ?
                                                <CircularProgress color="inherit" size={20} />
                                                :
                                                null}
                                    </InputAdornment>} />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Autocomplete
                                    fullWidth={true}
                                    disabled={!Boolean(values?.organizationId)}
                                    className={!Boolean(values?.organizationId) ? c.customDisable : ''}
                                    disablePortal
                                    id={'combo-box-spb'}
                                    options={numberPoDoOptions}
                                    onChange={(event, newVal) => {
                                        if (newVal && newVal.id != payload.poId?.id) {
                                            formikProps.setFieldValue("poId", newVal?.id)
                                            formikProps.setFieldValue('driver', newVal.driverName)
                                            formikProps.setFieldValue('itemId', newVal.item?.id)
                                            formikProps.setFieldValue('noKendaraan', newVal.item?.serialNumber)
                                            formikProps.setFieldValue('spbBlocks', newVal?.blokTonaseKebun?.map((blok) => ({
                                                blockId: blok?.block?.id,
                                                totalJanjang: blok?.totalJanjang,
                                                handlingEachUnit: 0,
                                                lansiran: 0,
                                                brondolan: 0
                                            }) || []))
                                            setPayload(payload => {
                                                return {
                                                    ...payload,
                                                    poId: newVal,
                                                }
                                            })
                                        }
                                    }}
                                    value={payload.poId}
                                    getOptionLabel={(option) => option?.label || ''}
                                    isOptionEqualToValue={(option, value) => option?.id === value.id}
                                    onBlur={formikProps?.handleBlur}
                                    renderInput={(params: any) => <TextField
                                        {...params}
                                        fullWidth={true}
                                        name={'poId'}
                                        label={'No. Nota (PO/DO)'}
                                        InputProps={{
                                            ...params.InputProps,
                                            autoComplete: 'off'
                                        }}
                                        InputLabelProps={{shrink: true}}
                                        placeholder={"Pilih No. Nota (PO/DO)"}
                                        onBlur={formikProps.handleBlur}
                                        error={formikProps.touched.poId && Boolean(errors.poId)}
                                        helperText={formikProps.touched.poId && errors.poId}
                                        required />} />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth={true}
                                    id={`pksName`}
                                    name={`pksName`}
                                    label={'Nama PKS'}
                                    InputLabelProps={{shrink: true}}
                                    type={"text"}
                                    placeholder={"Masukkan nama pks"}
                                    value={values?.pksName}
                                    onChange={formikProps.handleChange}
                                    onBlur={formikProps.handleBlur}
                                    required
                                    error={formikProps.touched.pksName && Boolean(errors.pksName)}
                                    helperText={formikProps.touched.pksName && errors.pksName} />
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <SelectBox
                                    id={'transportType'}
                                    name={'transportType'}
                                    label={'Jenis Angkutan'}
                                    onChange={(e) => {
                                        const val = e?.target?.value as unknown as number
                                        setPayload(previousValue => {
                                            return {
                                                ...previousValue,
                                                transportType: val
                                            }
                                        })
                                        formikProps?.setValues({
                                            ...values,
                                            transportType: val
                                        })
                                    }}
                                    value={payload.transportType}
                                    options={transportationType}
                                    placeholder={'Pilih jenis Angkutan'}
                                    onSelect={formikProps.handleChange}
                                    onBlur={formikProps.handleBlur}
                                    error={formikProps.touched.transportType && Boolean(errors.transportType)}
                                    helperText={formikProps.touched.transportType && errors.transportType}
                                    required />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth={true}
                                    id={`noKendaraan`}
                                    name={`noKendaraan`}
                                    label={'No. Kendaraan'}
                                    InputLabelProps={{shrink: true}}
                                    type={"text"}
                                    placeholder={"Contoh: B12245"}
                                    value={payload?.poId?.item?.serialNumber || ''}
                                    onChange={formikProps.handleChange}
                                    onBlur={formikProps.handleBlur}
                                    disabled={true}
                                    className={c.customDisable}
                                    // @ts-ignore
                                    error={formikProps.touched?.noKendaraan && Boolean(errors?.noKendaraan)}
                                    // @ts-ignore
                                    helperText={formikProps.touched?.noKendaraan && errors?.noKendaraan} />
                            </Grid>
                            <Grid item xs={12} md={12}>
                                <TextField
                                    fullWidth={true}
                                    id={`driver`}
                                    name={`driver`}
                                    label={'Nama Supir'}
                                    InputLabelProps={{shrink: true}}
                                    type={"text"}
                                    placeholder={"Contoh : 3"}
                                    value={values?.driver}
                                    onChange={formikProps.handleChange}
                                    onBlur={formikProps.handleBlur}
                                    required
                                    disabled={true}
                                    className={c.customDisable}
                                    error={formikProps.touched.driver && Boolean(errors.driver)}
                                    helperText={formikProps.touched.driver && errors.driver} />
                            </Grid>
                            <Grid item xs={12} md={12}>
                                <TextField
                                    fullWidth={true}
                                    id={`description`}
                                    name={`description`}
                                    label={'Deskripsi'}
                                    InputLabelProps={{shrink: true}}
                                    type={"text"}
                                    placeholder={"Tulis deskripsi"}
                                    value={values?.description}
                                    onChange={formikProps.handleChange}
                                    onBlur={formikProps.handleBlur}
                                    required
                                    error={formikProps.touched.description && Boolean(errors.description)}
                                    helperText={formikProps.touched.description && errors.description} />
                            </Grid>
                        </Grid>




                        <Grid container spacing={3}>
                            <Grid item xs={12} md={12} sx={{marginTop: 3}}>
                                <FieldArray name="spbBlocks">
                                    {({insert, remove, push}) => (
                                        <Fragment>
                                            {values?.spbBlocks?.map((r: any, i: any) => {
                                                return (
                                                    <Grid item xs={12} md={12} key={i} sx={{marginTop: 0}}>
                                                        <Paper elevation={0} sx={{backgroundColor: 'white', margin: 0, borderRadius: 2}}>
                                                            <Box>
                                                                <Box sx={{display: 'flex', justifyContent: 'space-between', background: "#F0F0F0", borderRadius: 3, marginBottom: 2}}>
                                                                    <Grid container sx={{margin: 2}} spacing={2} style={{paddingRight: '16px', paddingBottom: '16px'}}>
                                                                        <Grid item xs={12} md={6}>
                                                                            <SelectBox
                                                                                className={c.customDisable}
                                                                                disabled={true}
                                                                                id={`spbBlocks.${i}.blockId`}
                                                                                name={`spbBlocks.${i}.blockId`}
                                                                                label={'Blok'}

                                                                                options={payload?.poId?.blokTonaseKebun?.map((blok) => ({
                                                                                    id: blok?.block?.id || '',
                                                                                    value: blok?.block?.id || '',
                                                                                    displayValue: blok?.block?.code || '-'
                                                                                })) || []}
                                                                                value={values.spbBlocks && values.spbBlocks[i] && values.spbBlocks[i]?.blockId}
                                                                                placeholder={'Pilih Blok'}
                                                                                onChange={(event, x) => {
                                                                                    formikProps.setFieldValue(`spbBlocks.${i}.blockId`, event.target.value)
                                                                                    const janjang = payload?.poId?.blokTonaseKebun?.find((blok) => blok.block?.id == event.target.value)?.totalJanjang || 0
                                                                                    if (janjang != undefined && janjang != null) {
                                                                                        formikProps.setFieldValue(`spbBlocks.${i}.totalJanjang`, janjang)
                                                                                    }


                                                                                }}
                                                                                onBlur={formikProps.handleBlur}
                                                                                required
                                                                                // @ts-ignore
                                                                                error={(formikProps.touched.spbBlocks && errors.spbBlocks) && (formikProps.touched.spbBlocks[i]?.blockId && Boolean(errors.spbBlocks[i]?.blockId))}
                                                                                // @ts-ignore
                                                                                helperText={(formikProps.touched.spbBlocks && errors.spbBlocks) && (formikProps.touched.spbBlocks[i]?.blockId && errors.spbBlocks[i]?.blockId)} />
                                                                        </Grid>
                                                                        <Grid item xs={12} md={6}>
                                                                            <TextField
                                                                                className={c.customDisable}
                                                                                disabled={true}
                                                                                fullWidth={true}
                                                                                id={`spbBlocks[${i}].totalJanjang`}
                                                                                name={`spbBlocks[${i}].totalJanjang`}
                                                                                label={'Jumlah Janjang'}
                                                                                InputLabelProps={{shrink: true}}
                                                                                type={"number"}
                                                                                placeholder={"Contoh : 3"}
                                                                                value={values!?.spbBlocks![i]?.totalJanjang || ""}
                                                                                onChange={formikProps.handleChange}
                                                                                onBlur={formikProps.handleBlur}
                                                                                required
                                                                                // @ts-ignore
                                                                                onWheel={event => event.target.blur()}
                                                                                // @ts-ignore
                                                                                error={(formikProps.touched.spbBlocks && errors.spbBlocks) && (formikProps.touched.spbBlocks[i]?.totalJanjang && Boolean(errors.spbBlocks[i]?.totalJanjang))}
                                                                                // @ts-ignore
                                                                                helperText={(formikProps.touched.spbBlocks && errors.spbBlocks) && (formikProps.touched.spbBlocks[i]?.totalJanjang && errors.spbBlocks[i]?.totalJanjang)}
                                                                                inputProps={{inputMode: 'numeric', pattern: "[0-9]*"}} />
                                                                        </Grid>
                                                                        <Grid item xs={12} md={6}>
                                                                            <TextField
                                                                                fullWidth={true}
                                                                                id={`spbBlocks[${i}].brondolan`}
                                                                                name={`spbBlocks[${i}].brondolan`}
                                                                                label={'Brondolan (Kg)'}
                                                                                InputLabelProps={{shrink: true}}
                                                                                type={"number"}
                                                                                placeholder={"Contoh : 3"}
                                                                                value={values!?.spbBlocks![i]?.brondolan || ""}
                                                                                onChange={formikProps.handleChange}
                                                                                onBlur={formikProps.handleBlur}
                                                                                required
                                                                                // @ts-ignore
                                                                                onWheel={event => event.target.blur()}
                                                                                // @ts-ignore
                                                                                error={(formikProps.touched.spbBlocks && errors.spbBlocks) && (formikProps.touched.spbBlocks[i]?.brondolan && Boolean(errors.spbBlocks[i]?.brondolan))}
                                                                                // @ts-ignore
                                                                                helperText={(formikProps.touched.spbBlocks && errors.spbBlocks) && (formikProps.touched.spbBlocks[i]?.brondolan && errors.spbBlocks[i]?.brondolan)}
                                                                                inputProps={{inputMode: 'numeric', pattern: "[0-9]*"}} />
                                                                        </Grid>
                                                                        <Grid item xs={12} md={6}>
                                                                            <TextField
                                                                                fullWidth={true}
                                                                                id={`spbBlocks[${i}].handlingEachUnit`}
                                                                                name={`spbBlocks[${i}].handlingEachUnit`}
                                                                                label={'Handling/Unit'}
                                                                                InputLabelProps={{shrink: true}}
                                                                                type={"number"}
                                                                                placeholder={"Contoh : 3"}
                                                                                value={values!?.spbBlocks![i]?.handlingEachUnit || ""}
                                                                                onChange={formikProps.handleChange}
                                                                                onBlur={formikProps.handleBlur}

                                                                                // @ts-ignore
                                                                                onWheel={event => event.target.blur()}
                                                                                // @ts-ignore
                                                                                error={(formikProps.touched.spbBlocks && errors.spbBlocks) && (formikProps.touched.spbBlocks[i]?.handlingEachUnit && Boolean(errors.spbBlocks[i]?.handlingEachUnit))}
                                                                                // @ts-ignore
                                                                                helperText={(formikProps.touched.spbBlocks && errors.spbBlocks) && (formikProps.touched.spbBlocks[i]?.handlingEachUnit && errors.spbBlocks[i]?.handlingEachUnit)}
                                                                                inputProps={{inputMode: 'numeric', pattern: "[0-9]*"}} />
                                                                        </Grid>
                                                                        <Grid item xs={12} md={12}>
                                                                            <TextField
                                                                                fullWidth={true}
                                                                                id={`spbBlocks[${i}].lansiran`}
                                                                                name={`spbBlocks[${i}].lansiran`}
                                                                                label={'Lansiran (Kg)'}
                                                                                InputLabelProps={{shrink: true}}
                                                                                type={"number"}
                                                                                placeholder={"Contoh : 3"}
                                                                                value={values!?.spbBlocks![i]?.lansiran || ""}
                                                                                onChange={formikProps.handleChange}
                                                                                onBlur={formikProps.handleBlur}

                                                                                // @ts-ignore
                                                                                onWheel={event => event.target.blur()}
                                                                                // @ts-ignore
                                                                                error={(formikProps.touched.spbBlocks && errors.spbBlocks) && (formikProps.touched.spbBlocks[i]?.lansiran && Boolean(errors.spbBlocks[i]?.lansiran))}
                                                                                // @ts-ignore
                                                                                helperText={(formikProps.touched.spbBlocks && errors.spbBlocks) && (formikProps.touched.spbBlocks[i]?.lansiran && errors.spbBlocks[i]?.lansiran)}
                                                                                inputProps={{inputMode: 'numeric', pattern: "[0-9]*"}} />
                                                                        </Grid>
                                                                    </Grid>
                                                                </Box>
                                                            </Box>
                                                        </Paper>
                                                    </Grid>
                                                )
                                            }
                                            )}
                                        </Fragment>
                                    )}
                                </FieldArray>
                            </Grid>
                        </Grid>
                        <button type={'submit'} disabled={false} ref={buttonRef} className={'hidden'}>Submit</button>
                    </Form>
                </MainDialog>
            )}


        </Formik>
        <ConfirmationDialog
            disableOuterClick
            open={dialogState.type != 'IDLE'}
            variant={dialogState.type == 'ERROR' ? 'error' : dialogState.type == 'IDLE' ? 'info' : 'success'}
            title={dialogState.message}
            onClickOuterDialog={() => {
                if (props.callback) {
                    props.callback()
                }
                setDialogState(previousValue => {
                    return {
                        ...previousValue,
                        type: 'IDLE',
                        message: ''
                    }
                })
            }}
            primaryButtonProps={{
                label: 'Ok',
                onClick(): void | Promise<void> {
                    setDialogState(previousValue => {
                        return {
                            ...previousValue,
                            type: 'IDLE',
                            message: ''
                        }
                    })
                    if (props.callback) {
                        props.callback()
                        if (dialogState.type != 'ERROR') {
                            closeMainDialog()
                        }
                        return
                    }
                    if (dialogState.type != 'ERROR') {
                        closeMainDialog()
                    }
                }
            }}
        />
    </>
}

export default SPBDialog