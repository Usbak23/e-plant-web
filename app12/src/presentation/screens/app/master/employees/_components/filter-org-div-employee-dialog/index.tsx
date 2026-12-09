import { ComponentProps } from "@app/model/ComponentProps";
import MainDialog, { MainDialogProps } from "@app/presentation/components/main-dialog";
import { CircularProgress } from "@mui/material";
import { Form, Formik } from "formik";
import { useContext, useRef } from "react";
import Grid from '@mui/material/Grid'
import React from "react";
// import General from "./general";
import * as Yup from 'yup'
import EmployeeTableContext, {EmployeeTableContextType} from "../../context";
import { FilterEmployeeType } from "@app/model/Employee";
import GeneralFilterEmployee from "./generalFiterEmployee";

export interface FilterOrgDivEmployeeDialogProps extends ComponentProps {
    isEdit?: boolean
    initEditValue?: FilterEmployeeType
    openCloseState: MainDialogProps['openCloseState']
    callback?: () => void
    organizations?: string[]
    divisions?: string[]
}

const FilterOrgDivEmployeeDialog: React.FC<FilterOrgDivEmployeeDialogProps> = ({ ...props }) => {
    const context = useContext<EmployeeTableContextType>(EmployeeTableContext)
    const buttonRef = useRef<HTMLButtonElement>(null)
    const openCloseState = props.openCloseState
    const [open, setOpenDialog] = openCloseState
    const [success, setSuccess] = React.useState(false)

    const initialValue: FilterEmployeeType = {
        organizations: props.initEditValue?.organizations || [],
        divisions: props.initEditValue?.divisions || [],
        userIds: props.initEditValue?.userIds || []
    }

    const validationSchema = Yup.object({
        organizations: Yup.array().notRequired(),
        divisions: Yup.array().notRequired(),
        userIds: Yup.array().notRequired()
    })

    const handleSubmit = async (values: FilterEmployeeType) => {
        const payload: FilterEmployeeType = {
            organizations: values?.organizations,
            divisions: values?.divisions,
            userIds: values?.userIds
        }
        if (payload.organizations?.length > 0 || payload?.divisions?.length > 0 || payload.userIds?.length > 0) { 
            setTimeout(() => { 
                context.updateContext({
                    ...context.state,
                    params: { 
                        ...context.state?.params,
                          organizations : payload?.organizations,
                          divisions: payload?.divisions,
                          userIds: payload?.userIds,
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
                  organizations : '',
                  divisions: '',
                  userIds: '' 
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
                                startIcon: (success  ? <CircularProgress size={20} /> : <></>)
                            }}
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
                                            <GeneralFilterEmployee formik={formik} />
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
export default FilterOrgDivEmployeeDialog

