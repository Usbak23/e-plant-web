import { ComponentProps } from "@app/model/ComponentProps";
import MainDialog, { MainDialogProps } from "@app/presentation/components/main-dialog";
import { CircularProgress } from "@mui/material";
import { Form, Formik } from "formik";
import { useContext, useRef } from "react";
import Grid from '@mui/material/Grid'
import React from "react";
import General from "./general";
import * as Yup from 'yup'
import SubActivityTableContext, { SubActivityTableContextType } from "../../context";
import { FilterSubActivityType } from "@app/model/SubActivity";
export interface FilterSubactivityCategoryDialogProps extends ComponentProps {
    isEdit?: boolean
    initEditValue?: FilterSubActivityType
    openCloseState: MainDialogProps['openCloseState']
    callback?: () => void
    category?: string[]
    subCategory?: string[]
}

const FilterCategorySubCategoryDivDialog: React.FC<FilterSubactivityCategoryDialogProps> = ({ ...props }) => {
    const context = useContext<SubActivityTableContextType>(SubActivityTableContext)
    const buttonRef = useRef<HTMLButtonElement>(null)
    const openCloseState = props.openCloseState
    const [open, setOpenDialog] = openCloseState
    const [success, setSuccess] = React.useState(false)
    const initialValue: FilterSubActivityType = {
        category: props.initEditValue?.category || [],
        subCategory: props.initEditValue?.subCategory || [],
    }
    const validationSchema = Yup.object({
        organizations: Yup.array().notRequired(),
        divisions: Yup.array().notRequired(),
        assistantDivisions: Yup.array().notRequired()
    })

    const handleSubmit = async (values: FilterSubActivityType) => {
        const payload: FilterSubActivityType = {
            category: values?.category,
            subCategory: values?.subCategory,
        }
        if (payload.category?.length > 0 || payload?.subCategory?.length > 0) {
            setTimeout(() => {
                context.updateContext({
                    ...context.state,
                    params: {
                        ...context.state?.params,
                        category: payload?.category,
                        subCategory: payload?.subCategory,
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
                category: '',
                subCategory: '',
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
                                disabled: success || formik?.values?.category?.toString() == '',
                                startIcon: (success ? <CircularProgress size={20} /> : <></>)
                            }}
                            cancelButtonProps={{
                                disabled: formik?.values?.category?.toString() === '',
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
export default FilterCategorySubCategoryDivDialog

