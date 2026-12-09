import { ComponentProps } from '@app/model/ComponentProps'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import SearchBKM from './_components/search-bkm'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import { useEffect } from 'react'

const BKMScreen: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    harvest: {
      bkmRead: useAccessValue(roleModules, Access.BKM_READ),
    },
  }
  useEffect(() => {
    if (access?.harvest?.bkmRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.harvest?.bkmRead])
  return (
    access?.harvest?.bkmRead ?
      <Container maxWidth={false}>
        <Box className={'flex flex-col justify-center'}>
          <Box className={'text-center mt-6 sm:mx-auto sm:w-full sm:max-w-2xl'}>
            <Typography variant={'h2'} className={'text-center text-2xl text-primary leading-9 font-bold'}>
              Buku Kerja Mandor
            </Typography>
            <div className={'mt-12'}>
              <SearchBKM {...props} />
            </div>
          </Box>
        </Box>
      </Container>
      :
      <></>
  )
}

export default BKMScreen