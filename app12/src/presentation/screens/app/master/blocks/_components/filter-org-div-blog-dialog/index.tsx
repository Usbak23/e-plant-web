import React, {Fragment, useState} from 'react'
import {ComponentProps} from "@app/model/ComponentProps";
import MainDialog, {MainDialogProps} from "@app/presentation/components/main-dialog";
import {CircularProgress} from "@mui/material";
import {Form, Formik} from "formik";
import {useContext, useRef} from "react";
import Grid from '@mui/material/Grid'
import * as Yup from 'yup'
import BlockTableContext, {BlockTableContextType} from "../../context";
import {FilterBlockType} from "@app/model/Block";
import GeneralFilterBlock from './general';

export interface FilterOrgDivBlockDialogProps extends ComponentProps {
    isEdit?: boolean
    initEditValue?: FilterBlockType
    openCloseState: MainDialogProps['openCloseState']
    callback?: () => void
}

const FilterOrgDivBlockDialog: React.FC<FilterOrgDivBlockDialogProps> = props => {
    const context = useContext<BlockTableContextType>(BlockTableContext)
    const buttonRef = useRef<HTMLButtonElement>(null)
    const openCloseState = props.openCloseState
    const [open, setOpenDialog] = openCloseState
    const [success, setSuccess] = useState(false)

    const initialValue: FilterBlockType = {
        organizations: props.initEditValue?.organizations || [],
        divisions: props.initEditValue?.divisions || [],
        blocks: props.initEditValue?.blocks || []
    }

    const validationSchema = Yup.object({
        organizations: Yup.array().notRequired(),
        divisions: Yup.array().notRequired(),
        blocks: Yup.array().notRequired()
    })

    const handleSubmit = async (values: FilterBlockType) => {
        const payload: FilterBlockType = {
            organizations: values?.organizations,
            divisions: values?.divisions,
            blocks: values?.blocks,
        }
        if (payload.organizations?.length > 0 || payload?.divisions?.length > 0) {
            setTimeout(() => {
                context.updateContext({
                    ...context.state,
                    params: {
                        ...context.state?.params,
                        organizations: payload?.organizations,
                        divisions: payload?.divisions,
                        blocks: payload?.blocks,
                    }
                })
            }, 2000)
        }
        setTimeout(() => {
            setSuccess(true)
        }, 1000)
        setTimeout(() => {
            setOpenDialog(false),
                setSuccess(false)
        }, 2000)
    }

    const handleCloseDialog = () => {
        setOpenDialog(false)
        context.updateContext({
            ...context.state,
            params: {
                ...context.state?.params,
                organizations: '',
                divisions: '',
                blocks: '',
            }
        })
        setSuccess(false)
    }

    return (
        <Fragment>
            <Formik
                initialValues={initialValue}
                onSubmit={handleSubmit}
                enableReinitialize
                validationSchema={validationSchema}
            >
                {(formik) => {
                    return (
                        <MainDialog
                            openCloseState={props.openCloseState}
                            title={'Filter'}
                            submitButtonLabel={'Terapkan'}
                            buttonRef={buttonRef}
                            closeButtonProps={{
                                onClick: () => {
                                    handleCloseDialog()
                                    formik.resetForm()
                                }
                            }}
                            submitButtonProps={{
                                disabled: success || formik?.values?.organizations?.toString() == '',
                                startIcon: (success ? <CircularProgress size={20} /> : <></>)
                            }}
                            cancelButtonLabel={'Reset'}
                            cancelButtonProps={{
                                disabled: formik?.values?.organizations?.toString() === '',
                                variant: 'outlined',
                                onClick: () => {
                                    handleCloseDialog()
                                    formik.resetForm()
                                }
                            }}
                        >
                            <Form
                                id={`filter-division`}
                                aria-label={'form'}
                                noValidate
                            >
                                <Grid container spacing={3}>
                                    <Grid item xs={12}>
                                        {
                                            <GeneralFilterBlock formik={formik} />
                                        }
                                    </Grid>
                                </Grid>
                                <button type={'submit'} ref={buttonRef} className={'hidden'}>Submit</button>
                            </Form>
                        </MainDialog>
                    )
                }}
            </Formik>
        </Fragment>
    )
}

export default FilterOrgDivBlockDialog