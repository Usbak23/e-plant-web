import { ComponentProps } from "@app/model/ComponentProps"
import React, { useState, useContext } from 'react'
import Stepper from '@mui/material/Stepper'
import StepLabel from '@mui/material/StepLabel'
import Step from '@mui/material/Step'
import Grid from '@mui/material/Grid'
import BKM from '@app/presentation/screens/app/harvest/bkm/create-edit/bkm'
import BKMWorkForce from '@app/presentation/screens/app/harvest/bkm/create-edit/bkmWorkforce'
import {
  BKMCreateEditContext, BKMCreateEditStateType, _INITIAL_STATE_,
} from '@app/presentation/screens/app/harvest/bkm/create-edit/context'
import { EmployeeBKM } from "@app/model/Bkm"



const __STEPS__ = ['Pilih Mandor', 'BKM Karyawan']


const BKMCreateEditHorizontalStepper: React.FC<ComponentProps> = props => {
  const [state, setState] = useState<BKMCreateEditStateType>(_INITIAL_STATE_.state)
  const q = props.router.query as { dateBkm: string, divisionId: string, idBkm: string }
  const divisionDetail = props.db.ePlantation.division.divisionDetail.data
  const setActiveStep = (step: number) => setState({
    ...state,
    stepIndex: step,
  })

  const getStepContent = (stepIndex: number) => {
    switch (stepIndex) {
      case 0:
        return <BKM {...props} />
      case 1:
        return <BKMWorkForce {...props} />
    }
  }

  React.useEffect(() => {
    if (q?.idBkm)
      setTimeout(async () => {
        await props.dispatch.ePlantation.bkm.getBkmDetail({ id: q?.idBkm }).unwrap().then((res) => {
          const response = res.data.response
          const step1 = {
            dateBkm: q?.dateBkm || "",
            divisionId: q?.divisionId || divisionDetail?.id,
            foremanId: response?.foreman?.id || "",
          }
          const step2: EmployeeBKM[] = response?.bkmEmployees?.map((e: any, i: any) => {
            const tempPayload: EmployeeBKM = {}
            tempPayload.userId = e?.user?.id
            tempPayload.role = e?.role?.id
            tempPayload.supervisionId = e?.supervision?.id
            tempPayload.workResultHa = e?.workResultHa
            tempPayload.hkAmount = e?.hkAmount
            tempPayload.workStatus = e?.workStatus?.id
            tempPayload.blockId = e?.block?.id
            tempPayload.blockArea = e?.block?.blockArea
            return tempPayload
          })
          setState({
            ...state, step1FormValues: { ...state.step1FormValues, ...step1 },
            step2FormValues: [...state.step2FormValues, ...step2]
          })
        })
      }, 500)
  }, [q?.idBkm])
  return (
    <BKMCreateEditContext.Provider value={{ state, setState }}>
      <Grid container spacing={0}>
        <Grid item xs={12} className={'my-10'}>
          <Stepper activeStep={state.stepIndex} alternativeLabel>
            {
              __STEPS__.map((label, index) => {
                return (
                  <Step key={label}>
                    <StepLabel>{label}</StepLabel>
                  </Step>
                )
              })
            }
          </Stepper>
        </Grid>
        {getStepContent(state.stepIndex)}
      </Grid>
    </BKMCreateEditContext.Provider>
  )
}

export default BKMCreateEditHorizontalStepper