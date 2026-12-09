import { ComponentProps } from "@app/model/ComponentProps"
import Container from "@mui/material/Container";
import Box from '@mui/material/Box'
import React, { useContext, useEffect } from 'react'
import parseInt from 'lodash/parseInt'
import { TableState } from "@domain/utils/hooks/material-table";
import WagesTableContext, { WagesTableContextType } from "./context"
import DailyWagesEmployee from "./_components/_tabs";
import WagesTableContextThirdVersion, { WagesTableContextThirdVersionType } from "./contextV3";
import { BaseEmployeeWagesThirdVersionDetailType, WagesV3ContextParams } from "@app/model/BaseAndNorm";


export interface CreateOrEditWagesProps extends ComponentProps {
  value?: number
  index?: number
}

const EmployeeWages: React.FC<CreateOrEditWagesProps> = props => {
  const q = props?.router?.query as { organizationId: string, year: string }
  const context = useContext<WagesTableContextType>(WagesTableContext)
  const context3v = useContext<WagesTableContextThirdVersionType>(WagesTableContextThirdVersion)
  const datas = props.db?.ePlantation?.baseAndNorm?.detailBaseEmployeeWages?.data

  async function getDetailWages() {
    await props?.dispatch?.ePlantation?.baseAndNorm?.getBaseEmployeeWagesDetail({ organizationId: q?.organizationId, year: parseInt(q?.year) })
  }


  useEffect(() => {
    getDetailWages()
  }, [q?.organizationId, q?.year])

  useEffect(() => {
    context?.updateContext({
      ...context?.state,
    })
  }, [])

  useEffect(() => {
    context3v?.updateContext({
      ...context3v.state,
      params: {
        ...context3v.state?.params,
        // @ts-ignore
        panen: {
          ...context3v?.state.params?.panen,
          dailyBaseYearPanen: datas?.panen?.dailyBaseYearPanen || [],
          dailyBaseMonthPanen: datas?.panen?.dailyBaseMonthPanen || [],
          boronganBasePanen: datas?.panen?.boronganBasePanen || []
        },
        rawat: {
          ...context3v?.state.params?.rawat,
          boronganBaseRawat: datas?.rawat?.boronganBaseRawat || [],
          dailyBaseRawat: datas?.rawat?.dailyBaseRawat || []
        }
      }
    })
  }, [datas])

  return (
    <Container maxWidth={false}>
      <Box style={{ borderRadius: 22, padding: 14, marginBottom: 30 }}>
        <DailyWagesEmployee {...props} withSummary />
      </Box>
    </Container>
  )
}

const EmployeeWagesBase: React.FC<ComponentProps> = props => {
  const [state, updateContext] = React.useState<TableState<BaseEmployeeWagesThirdVersionDetailType, Partial<WagesV3ContextParams>>>({
    refreshKey: 0
  })

  return (
    <WagesTableContextThirdVersion.Provider value={{ state, updateContext }}>
      <EmployeeWages {...props} />
    </WagesTableContextThirdVersion.Provider>
  )
}

export default EmployeeWagesBase