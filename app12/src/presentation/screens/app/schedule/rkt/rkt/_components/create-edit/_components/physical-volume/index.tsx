import React, { useContext } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import TakeCaringTable
  from '@presentation/screens/app/schedule/rkt/rkt/_components/create-edit/_components/physical-volume/take-care'
import {
  RKTCreateEditContext, RKTCreateEditStateContextType
} from '@presentation/screens/app/schedule/rkt/rkt/_components/create-edit/context'
import Container from '@mui/material/Container'
import HarvestingTable
  from '@presentation/screens/app/schedule/rkt/rkt/_components/create-edit/_components/physical-volume/harvest'
import Summary from '../_Summary'

const PhysicalVolume: React.FC<ComponentProps> = props => {
  const { state, setState } = useContext<RKTCreateEditStateContextType>(RKTCreateEditContext)
  return (
    <Container maxWidth={false} className={`mb8 ${props.className}`}>
      <Summary {...props} />
      {state.step1FormData.subActivityType === 'Rawat' && <TakeCaringTable {...props} />}
      {state.step1FormData.subActivityType === 'Panen' && <HarvestingTable {...props} />}
    </Container>
  )
}

export default PhysicalVolume