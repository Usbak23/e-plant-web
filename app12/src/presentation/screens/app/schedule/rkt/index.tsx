import { ComponentProps } from '@app/model/ComponentProps'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
// import SearchRKT from '../../../../../../../_components/search-rkt';
import SearchRKT from './_components/search-rkt'
import React, { useEffect } from 'react'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'

const RKTScreen: React.FC<ComponentProps> = (props) => {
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

  useEffect(() => {
    props.dispatch.ePlantation.rkt.clearStateRktDetail()
    props.dispatch.ePlantation.rkt.clearStateNormDetail()
  }, [])

  return (
    access?.schedule?.rktRead ?
      <Container maxWidth={false}>
        <Box className="flex flex-col justify-center">
          <Box className={'text-center mt-12 sm:mx-auto sm:w-full sm:max-w-2xl'}>
            <Typography variant={'h2'} className={'text-center text-2xl text-primary leading-9 font-bold'}>
              Rencana Kerja Tahunan
            </Typography>
            <div className={'mt-12'}>
              <SearchRKT {...props} />
            </div>
          </Box>
        </Box>
      </Container>
      :
      <></>
  )

}

export default RKTScreen