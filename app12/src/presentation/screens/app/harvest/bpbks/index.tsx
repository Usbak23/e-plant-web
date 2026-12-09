import { ComponentProps } from '@app/model/ComponentProps'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import SearchBPBKS from './_components'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import { useEffect } from 'react'

const BPBKSScreen: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    harvest: {
      bpbksRead: useAccessValue(roleModules, Access.BPBKS_READ),
    },
  }
  useEffect(() => {
    if (access?.harvest?.bpbksRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.harvest?.bpbksRead])
  return (
    access?.harvest?.bpbksRead ?
      <Container maxWidth={false}>
        <Box className="flex flex-col justify-center">
          <Box className={'text-center mt-6 sm:mx-auto sm:w-full sm:max-w-2xl'}>
            <Typography variant={'h2'} className={'text-center text-2xl text-primary leading-9 font-bold'}>
              BPBKS
            </Typography>
            <div className={'mt-12'}>
              <SearchBPBKS {...props} />
            </div>
          </Box>
        </Box>
      </Container>
      :
      <></>
  )
}

export default BPBKSScreen