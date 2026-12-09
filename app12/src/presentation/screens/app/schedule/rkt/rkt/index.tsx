import { ComponentProps } from '@app/model/ComponentProps'
import Container from '@mui/material/Container'
import { TableState } from '@domain/utils/hooks/material-table'
import React, { useEffect } from 'react'
import { RktPagingParams, RktType } from '@app/model/Rkt'
import RktTableContext from './_components/list-locked-submitted/context'
import RktAcceptedSubmittedScreen from './_components/list-locked-submitted'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'

const RKTScreen: React.FC<ComponentProps> = props => {
  const [state, updateContext] = React.useState<TableState<RktType, Partial<RktPagingParams>>>({ refreshKey: 0 })
  
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      rktRead: useAccessValue(roleModules, Access.RKT_READ),
    },
  }
  useEffect(() => {
    if (access?.schedule?.rktRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.schedule?.rktRead])

  /**
   * Perform clean up after using context
   */
  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])

  return (
    access?.schedule?.rktRead ?
      <Container maxWidth={false}>
        <RktTableContext.Provider value={{ state, updateContext }}>
          <RktAcceptedSubmittedScreen {...props} />
        </RktTableContext.Provider>
      </Container>
      :
      <></>
  )
}

export default RKTScreen

