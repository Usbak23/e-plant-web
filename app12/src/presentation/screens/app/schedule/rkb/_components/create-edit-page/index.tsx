import { ComponentProps } from "@app/model/ComponentProps";
import React, { useState, useEffect, useContext } from 'react'
import Stepper from '@mui/material/Stepper'
import StepLabel from '@mui/material/StepLabel'
import Step from '@mui/material/Step'
import Grid from '@mui/material/Grid'
import { useSelector } from "react-redux";
import { RootState } from '@domain/redux/store'
import {
  __INITIAL_STATE__, RKBCreateEditContext,
  RKBCreateEditStateType
} from '@presentation/screens/app/schedule/rkb/_components/create-edit-page/context'
import RKB from '@presentation/screens/app/schedule/rkb/_components/create-edit-page/rkb'
import WorkerForce from "@presentation/screens/app/schedule/rkb/_components/create-edit-page/work-force";
import Materials from "./materials";
import RKBTableContext, { RKBTableContextType } from "../list-rkb/context";
import { monthList } from "@app/presentation/utils/data";
import Access from "@domain/utils/accesses";
import { useAccessValue } from "@domain/utils/hooks/access";
import toString from 'lodash/toString'


const RKBCreateEditHorizontalStepper: React.FC<ComponentProps> = props => {
  const db = useSelector((state: RootState) => state)
  const q = props.router?.query as { divisionId: string, year: string, month: string, rkbId: string, subActivityId: string, typeSubActivityId: string }
  const [state, setState] = useState<RKBCreateEditStateType>(__INITIAL_STATE__.state)
  const { data, loading, error } = db.ePlantation.rkb.rkbDetail
  const monthSelected = monthList?.filter((r) => r?.displayValue === q?.month)?.map((r) => r?.id)?.toString()
  const context = useContext<RKBTableContextType>(RKBTableContext)
  const listNormSubActivity = props.db.ePlantation.baseAndNorm?.listNormSubActivity?.data
  const activity = listNormSubActivity?.activity?.find(r => r?.subActivity?.id === q?.subActivityId)
  const divisionDetail = db.ePlantation.division.divisionDetail.data
  async function getDetailRkb() {
    try {
      const r = await props.dispatch.ePlantation.rkb.getRKBDetail({
        divisionId: q?.divisionId || '',
        month: monthSelected! || '',
        year: q?.year || '',
        subActivityId: context?.state?.params?.subActivityId || q?.subActivityId,
      }).unwrap()
      const res = r?.data?.response
      const rkbBlockHarvest = res?.rkbBlocks?.map((row: any) => {
        const cont: any = {}
        cont.blockId = row?.block?.id;
        cont.code = row?.block?.code;
        cont.plantingYear = row?.block?.plantingYear;
        cont.blockArea = row?.block?.blockArea;
        cont.hkAmmount = ((activity?.qty || 0) * row?.block?.blockArea);
        cont.qty = row?.qty;
        cont.janjang = toString(row?.janjang);
        cont.bjr = toString(row?.bjr);
        cont.yield = toString(row?.yield);
        cont.ratio = row?.ratio;
        cont.hkPerHa = (activity?.qty || 0);
        cont.rkbMaterials = row?.rkbMaterials?.map((r: any) => {
          const container: any = {};
          container.rawMaterialId = r?.rawMaterial?.id;
          container.rawMaterialName = r?.rawMaterial?.name;
          container.qty = r?.qty
          return container
        })
        return cont
      })
      const rkbBlockTakeCare = res?.rkbBlocks?.map((row: any) => {
        const cont: any = {}
        cont.blockId = row?.block?.id;
        cont.code = row?.block?.code;
        cont.plantingYear = row?.block?.plantingYear;
        cont.blockArea = row?.block?.blockArea;
        cont.hkAmmount = row?.hkAmmount || 0;
        cont.qty = row?.qty;
        cont.ratio = row?.ratio;
        cont.hkPerHa = row?.hkPerHa || 0;
        cont.rkbMaterials = row?.rkbMaterials?.map((r: any) => {
          const container: any = {};
          container.rawMaterialId = r?.rawMaterial?.id;
          container.rawMaterialName = r?.rawMaterial?.name;
          container.qty = r?.qty
          return container
        })
        return cont
      })

      const materialChip = res?.rkbBlocks?.length > 0 ? res?.rkbBlocks[0]?.rkbMaterials?.length > 0 ? res?.rkbBlocks[0]?.rkbMaterials?.map((res: any) => {
        const listM = {
          rawMaterialId: res?.rawMaterial?.id,
          rawMaterialName: res?.rawMaterial?.name,
          qty: res?.qty
        }
        return listM
      }) : [] : []
      setState({
        ...state,
        step1FormData: { ...state?.step1FormData, subActivityType: res?.subActivity?.category },
        step2FormValues: { ...state?.step2FormValues, harvestingData: rkbBlockHarvest, takeCaringData: rkbBlockTakeCare },
        step3FormData: [...materialChip],
        step3FormValues: [...rkbBlockTakeCare]

      })
    } catch (e) {
      // setErrorDataTable(false)
    }
  }
  async function getListBlock() {
    try {
      const r = await props.dispatch.ePlantation.block.getBlockList({ division: q?.divisionId }).unwrap()
      const res = r?.data?.response
      const rkbBlockHarvest = res?.map((row: any) => {
        const cont: any = {}
        cont.blockId = row?.id;
        cont.code = row?.code;
        cont.plantingYear = row?.plantingYear;
        cont.blockArea = row?.blockArea;
        cont.hkAmmount = ((activity?.qty || 0) * row?.blockArea);
        cont.qty = row?.qty || 0;
        cont.ratio = row?.ratio || 0;
        cont.hkPerHa = (activity?.qty || 0);
        cont.rkbMaterials = row?.rkbMaterials?.map((r: any) => {
          const container: any = {};
          container.rawMaterialId = r?.rawMaterial?.id;
          container.rawMaterialName = r?.rawMaterial?.name;
          container.qty = r?.qty
          return container
        })
        return cont
      })
      const rkbBlockTakeCare = res?.map((row: any) => {
        const cont: any = {}
        cont.blockId = row?.id;
        cont.code = row?.code;
        cont.plantingYear = row?.plantingYear;
        cont.blockArea = row?.blockArea;
        cont.hkAmmount = row?.hkAmmount || 0;
        cont.qty = row?.qty || 0;
        cont.ratio = row?.ratio || 0;
        cont.hkPerHa = row?.hkPerHa || 0;
        cont.rkbMaterials = row?.rkbMaterials?.map((r: any) => {
          const container: any = {};
          container.rawMaterialId = r?.rawMaterial?.id;
          container.rawMaterialName = r?.rawMaterial?.name;
          container.qty = r?.qty
          return container
        })
        return cont
      })
      const materialChip = res?.rkbBlocks?.length > 0 ? res?.rkbBlocks[0]?.rkbMaterials?.length > 0 ? res?.rkbBlocks[0]?.rkbMaterials?.map((res: any) => {
        const listM = {
          rawMaterialId: res?.rawMaterial?.id,
          rawMaterialName: res?.rawMaterial?.name,
          qty: res?.qty
        }
        return listM
      }) : [] : []
      setState({
        ...state,
        step2FormValues: { ...state?.step2FormValues, harvestingData: rkbBlockHarvest, takeCaringData: rkbBlockTakeCare },
        step3FormData: [...materialChip],
        step3FormValues: [...rkbBlockTakeCare]
      })
    } catch (e) {
      // setErrorDataTable(false)
    }
  }
  async function getDetailNorma() {
    await props?.dispatch?.ePlantation?.baseAndNorm?.getNormSubActivityList({ organizationId: divisionDetail?.organization?.id, year: parseInt(q?.year) })
    await props?.dispatch?.ePlantation?.baseAndNorm?.getNormMaterialList({ organizationId: divisionDetail?.organization?.id, year: parseInt(q?.year) })
    // await props?.dispatch.ePlantation.rkt.detailNorma({ organizationId: divisionDetail?.organization?.id, year: parseInt(q?.year) }).unwrap()
  }
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (divisionDetail?.organization?.id) {
        getDetailNorma()
      }
    }, 1000);
    return () => clearTimeout(delayDebounceFn);
  }, [divisionDetail?.organization?.id])
  useEffect(() => {
    if (q?.rkbId) {
      getDetailRkb()
    } else {
      getListBlock()
    }
  }, [q?.rkbId, q?.subActivityId, q?.divisionId, activity?.qty])

  const __STEPS__ = q?.typeSubActivityId === 'Panen' ? [] : q?.typeSubActivityId === 'Rawat' ? ['Tenaga Kerja', 'Material'] : []

  return (
    <RKBCreateEditContext.Provider value={{ state, setState }}>
      <Grid container spacing={0}>
        <Grid item xs={12} className={'my-4'}>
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
        <React.Fragment>
          {/* <RKB {...props} db={db} className={state.stepIndex === 0 ? 'block' : 'hidden'} /> */}
          <WorkerForce {...props} db={db} className={state.stepIndex === 0 ? 'block' : 'hidden'} />
          <Materials {...props} db={db} className={state.stepIndex === 1 ? 'block' : 'hidden'} />
        </React.Fragment>
      </Grid>
    </RKBCreateEditContext.Provider>
  )
}

const RKBSummaryScreenFinalSummary: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      rkbRead: useAccessValue(roleModules, Access.RKB_READ),
      rkbManage: useAccessValue(roleModules, Access.RKB_MANAGE),
    },
  }
  useEffect(() => {
    if ((access?.schedule?.rkbRead === false) && (access?.schedule?.rkbManage === false)) {
      props?.router?.replace("/404")
    }
  }, [access?.schedule?.rkbRead])

  return (
    (access?.schedule?.rkbRead && access?.schedule?.rkbManage) ?
      <RKBCreateEditHorizontalStepper {...props} />
      :
      <></>
  )
}
export default RKBSummaryScreenFinalSummary