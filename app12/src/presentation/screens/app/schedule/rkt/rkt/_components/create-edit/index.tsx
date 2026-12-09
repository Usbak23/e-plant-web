import { ComponentProps } from '@app/model/ComponentProps'
import React, { useEffect, useState } from 'react'
import Stepper from '@mui/material/Stepper'
import StepLabel from '@mui/material/StepLabel'
import Step from '@mui/material/Step'
import Grid from '@mui/material/Grid'
import Rkt from '@presentation/screens/app/schedule/rkt/rkt/_components/create-edit/_components/rkt'
import {
  _INITIAL_STATE_, RKTCreateEditContext, RKTCreateEditStateType
} from '@presentation/screens/app/schedule/rkt/rkt/_components/create-edit/context'
import PhysicalVolume
  from '@presentation/screens/app/schedule/rkt/rkt/_components/create-edit/_components/physical-volume'
import Workers from '@presentation/screens/app/schedule/rkt/rkt/_components/create-edit/_components/workers'
import Materials from '@presentation/screens/app/schedule/rkt/rkt/_components/create-edit/_components/materials'
import { useSelector } from 'react-redux'
import { RootState } from '@domain/redux/store'
import * as _ from 'lodash'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'

const __STEPS__ = ['RKT', 'Volume Fisik', 'Tenaga Kerja', 'Material']


const RktCreateEditHorizontalStepper: React.FC<ComponentProps> = props => {
  const db = useSelector((state: RootState) => state)
  const [state, setState] = useState<RKTCreateEditStateType>(_INITIAL_STATE_.state)
  const query = props.router.query as { organizationId: string, rktId?: string, year?: string }
  const years = new Date(query?.year || '')?.getFullYear()
  const rktDetail = db.ePlantation.rkt.getdetailRktStatus?.data

  useEffect(() => {
    if (query?.organizationId && years) {
      props?.dispatch?.ePlantation?.baseAndNorm?.getNormSubActivityList({ organizationId: query?.organizationId, year: years })
      props?.dispatch?.ePlantation?.baseAndNorm?.getNormMaterialList({ organizationId: query?.organizationId, year: years })
      props?.dispatch?.ePlantation?.baseAndNorm?.getNormItemList({ organizationId: query?.organizationId, year: years })
    }
  }, [query?.organizationId, years])

  React.useEffect(() => {
    // When edit mode, populate the data
    if (query?.rktId) {
      // @ts-ignore
      setState((state) => {
        const materials = rktDetail?.rktActivities?.material || []
        const rawMaterialsGroupedByItsRawMaterialId = _.groupBy(materials, elm => elm?.rawMaterial?.id)
        const rawMaterialsGroupedByItsRawMaterialIdArr = Object.values(rawMaterialsGroupedByItsRawMaterialId) || []
        const rawMaterialStates = rawMaterialsGroupedByItsRawMaterialIdArr.map((materials) => {
          const firstMaterial = materials[0]
          return {
            rawMaterialId: firstMaterial.rawMaterial?.id,
            dataMaterial: materials.map(material => {
              return {
                blockId: material?.block?.id,
                qty: material?.qty,
                rotation: material?.rotation,
                totalMaterial: material?.totalMaterial,
                dataEveryMonth: material?.rktMonths
              }
            })
          }
        })

        return {
          ...state,
          step1FormData: {
            ...state.step1FormData,
            divisionId: rktDetail?.division?.id,
            subActivityId: rktDetail?.subActivity?.id,
            subActivityType: rktDetail?.subActivity?.category,
          },
          step2FormData: (rktDetail?.rktActivities?.physicalVolume || []).map(p => {
            return {
              blockId: p?.block?.id,
              rotation: p?.rotation,
              physicalVolume: p?.physicalVolume,
              dataEveryMonth: p?.rktMonths
            }
          }),
          step4FormData: rawMaterialStates
        }
      })
    }
  }, [query?.rktId, rktDetail])

  return (
    <RKTCreateEditContext.Provider value={{ state, setState }}>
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
        <>
          <Rkt {...props} db={db} className={state.stepIndex === 0 ? 'block' : 'hidden'} />
          <PhysicalVolume {...props} db={db} className={state.stepIndex === 1 ? 'block' : 'hidden'} />
          <Workers {...props} db={db} className={state.stepIndex === 2 ? 'block' : 'hidden'} />
          <Materials {...props} db={db} className={state.stepIndex === 3 ? 'block' : 'hidden'} />
        </>
      </Grid>
    </RKTCreateEditContext.Provider>
  )
}

const RktCreateEditHorizontalStepperFinal: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      rktRead: useAccessValue(roleModules, Access.RKT_READ),
      rktManage: useAccessValue(roleModules, Access.RKT_MANAGE),
    },
  }
  useEffect(() => {
    if ((access?.schedule?.rktRead === false) && (access?.schedule?.rktManage === false)) {
      props?.router?.replace("/404")
    }
  }, [access?.schedule?.rktRead, access?.schedule?.rktManage === false])
  return (
    (access?.schedule?.rktRead && access?.schedule?.rktManage) ?
      <RktCreateEditHorizontalStepper {...props} />
      :
      <></>
  )
}

export default RktCreateEditHorizontalStepperFinal