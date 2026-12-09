import React, { useContext } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import TakeCaringTable
  from '@presentation/screens/app/schedule/rkb/_components/create-edit-page/work-force/take-care'
import {
  RKBCreateEditContext, RKBCreateEditStateContextType
} from '@presentation/screens/app/schedule/rkb/_components/create-edit-page/context'


import Container from '@mui/material/Container'
import HarvestingTable
  from '@presentation/screens/app/schedule/rkb/_components/create-edit-page/work-force/harvest'
import Summary from '../_summary'

const WorkerForce: React.FC<ComponentProps> = props => {
  const { state, setState } = useContext<RKBCreateEditStateContextType>(RKBCreateEditContext)
  const q = props.router?.query as { divisionId: string, year: string, month: string, rkbId: string, subActivityId: string, typeSubActivityId: string }

  return (
    <Container maxWidth={false} className={`mb8 ${props.className}`}>
      <Summary {...props} />
      {q?.typeSubActivityId === 'Rawat' && <TakeCaringTable {...props} />}
      {q?.typeSubActivityId === 'Panen' && <HarvestingTable {...props} />}
    </Container>
  )
}

export default WorkerForce