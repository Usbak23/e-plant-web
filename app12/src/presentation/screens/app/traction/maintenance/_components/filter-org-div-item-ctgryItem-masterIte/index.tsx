import React, {useState, Fragment} from "react";
import {ComponentProps} from "@app/model/ComponentProps";
import {FilterBKMTractionType} from "@app/model/ItemCheckup";
import MainDialog, {MainDialogProps} from "@app/presentation/components/main-dialog";
import {CircularProgress} from "@mui/material";
import {Form, Formik} from "formik";
import {useContext, useRef} from "react";
import {Grid} from "@mui/material";
import General from "./general";
import * as Yup from 'yup'
import ItemMaintenanceTableContext, {ItemMaintenanceTableContextType} from "../../context";
import {extend} from "lodash";

export interface FilterMaintenanceDialogProps extends ComponentProps {
  isEdit?: boolean
  initEditValue?: FilterBKMTractionType
  openCloseState: MainDialogProps['openCloseState']
  callback?: () => void
  organizations?: Array<string>
  divisions?: Array<string>
  categoryItems?: Array<string>
  masterItems?: Array<string>
  items?: Array<string>
}

const FilterOrgDivItemCategoryMasterItemDialog: React.FC<FilterMaintenanceDialogProps> = ({...props}) => {
  const context = useContext<ItemMaintenanceTableContextType>(ItemMaintenanceTableContext)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const [success, setSuccess] = useState(false)

  const inititalValue: FilterBKMTractionType = {
    organizations: props?.initEditValue?.organizations || [],
    divisions: props?.initEditValue?.divisions || [],
    categoryItems: props?.initEditValue?.categoryItems || [],
    masterItems: props?.initEditValue?.masterItems || [],
    items: props?.initEditValue?.items || []
  }

  const validationSchema = Yup.object({
    organizations: Yup.array().notRequired(),
    divisions: Yup.array().notRequired(),
    categoryItems: Yup.array().notRequired(),
    masterItems: Yup.array().notRequired(),
    items: Yup.array().notRequired()
  })

  const handleSubmit = async (values: FilterBKMTractionType) => {
    const payload: FilterBKMTractionType = {
      organizations: values?.organizations,
      divisions: values?.divisions,
      categoryItems: values?.categoryItems,
      masterItems: values?.masterItems,
      items: values?.items
    }

    if (payload?.organizations?.length! > 0 || payload?.divisions?.length! > 0 || payload?.categoryItems?.length! > 0 || payload?.masterItems?.length! > 0 || payload?.items?.length! > 0) {
      setTimeout(() => {
        context?.updateContext({
          ...context?.state,
          params: {
            ...context?.state?.params,
            organizations: payload?.organizations,
            divisions: payload?.divisions,
            categoryItems: payload?.categoryItems,
            masterItems: payload?.masterItems,
            items: payload?.items
          }
        })
      }, 2000)
    }

    setTimeout(() => {
      setSuccess(true)
    }, 1000)

    setTimeout(() => {
      setOpenDialog(false)
      setSuccess(false)
    }, 2000)

  }

  const handleCloseDialog = () => {
    setOpenDialog(false)
    context?.updateContext({
      ...context?.state,
      params: {
        ...context?.state?.params,
        organizations: [''],
        divisions: [''],
        categoryItems: [''],
        masterItems: [''],
        items: ['']
      }
    })
    setSuccess(false)
  }

  return (
    <Fragment>
      <Formik
        initialValues={inititalValue}
        onSubmit={handleSubmit}
        validationSchema={validationSchema}
        enableReinitialize
      >
        {(formik) => {
          return (
            <MainDialog
              openCloseState={props.openCloseState}
              title={'Filter'}
              submitButtonLabel="Terapkan"
              cancelButtonLabel="Reset"
              buttonRef={buttonRef}
              closeButtonProps={{
                onClick: () => {
                  handleCloseDialog()
                  formik.resetForm()
                }
              }}
              submitButtonProps={{
                disabled: success || (formik?.values?.organizations?.toString() === '' && formik?.values?.categoryItems?.toString() == ''),
                startIcon: (success ? <CircularProgress size={20} /> : <></>)
              }}
              cancelButtonProps={{
                disabled: (formik?.values?.organizations?.toString() === '' && formik?.values?.categoryItems?.toString() === ''),
                variant: "outlined",
                onClick: () => {
                  handleCloseDialog()
                  formik.resetForm()
                }
              }}
            >
              <Form
                id={`filter-bkm-traction`}
                aria-label="form"
                noValidate
              >
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    {
                      <General formik={formik} />
                    }
                  </Grid>
                </Grid>
                <button type={'submit'} ref={buttonRef} className="hidden">Submit</button>
              </Form>

            </MainDialog>
          )
        }}
      </Formik>
    </Fragment>
  )

}

export default FilterOrgDivItemCategoryMasterItemDialog