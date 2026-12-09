import { ComponentProps } from "@app/model/ComponentProps";
import { FilterDivType } from "@app/model/Division";
import MainDialog, { MainDialogProps } from "@app/presentation/components/main-dialog";
import { CircularProgress } from "@mui/material";
import { Form, Formik } from "formik";
import { useContext, useRef } from "react";
import Grid from '@mui/material/Grid'
import React from "react";
import General from "./general";
import * as Yup from 'yup'
import DivisionTableContext, { DivisionTableContextType } from "../../context";

export interface FilterOrgDivAssDivDialogProps extends ComponentProps {
    isEdit?: boolean
    initEditValue?: FilterDivType
    openCloseState: MainDialogProps['openCloseState']
    callback?: () => void
    organizations?: string[]
    divisions?: string[]
}

const FilterOrgDivAssDivDialog: React.FC<FilterOrgDivAssDivDialogProps> = ({ ...props }) => {
    const context = useContext<DivisionTableContextType>(DivisionTableContext)
    const buttonRef = useRef<HTMLButtonElement>(null)
    const openCloseState = props.openCloseState
    const [open, setOpenDialog] = openCloseState
    const [success, setSuccess] = React.useState(false)

    const initialValue: FilterDivType = {
        organizations: props.initEditValue?.organizations || [],
        divisions: props.initEditValue?.divisions || [],
        assistantDivisions: props.initEditValue?.assistantDivisions || [],
    }

    const validationSchema = Yup.object({
        organizations: Yup.array().notRequired(),
        divisions: Yup.array().notRequired(),
        assistantDivisions: Yup.array().notRequired()
    })

    const handleSubmit = async (values: FilterDivType) => {
        const payload: FilterDivType = {
            organizations: values?.organizations,
            divisions: values?.divisions,
            assistantDivisions: values?.assistantDivisions,
        }
        if (payload.organizations?.length > 0 || payload?.divisions?.length > 0) {
            setTimeout(() => {
                context.updateContext({
                    ...context.state,
                    params: {
                        ...context.state?.params,
                        organizations: payload?.organizations,
                        divisions: payload?.divisions,
                        assistantDivisions: payload?.assistantDivisions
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
                assistantDivisions: ''
            }
        })
        setSuccess(false)
    }
    return (
        <>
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
                            cancelButtonLabel={'Reset'}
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
                            cancelButtonProps={{
                                disabled: formik?.values?.organizations?.toString() === '',
                                variant: 'outlined',
                                onClick: () => {
                                    handleCloseDialog()
                                    formik?.resetForm()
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
                                            <General formik={formik} />
                                        }
                                    </Grid>
                                </Grid>
                                <button type={'submit'} ref={buttonRef} className={'hidden'}>Submit</button>
                            </Form>
                        </MainDialog>
                    )
                }}
            </Formik>
        </>
    )
}
export default FilterOrgDivAssDivDialog

