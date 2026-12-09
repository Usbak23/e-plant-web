import { ComponentProps } from '@app/model/ComponentProps'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import SearchRKB from '@app/presentation/screens/app/schedule/rkb/_components/search-rkb/index'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import { useEffect } from 'react'

const RKBScreen: React.FC<ComponentProps> = (props) => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      rkbRead: useAccessValue(roleModules, Access.RKB_READ),
    },
  }
  useEffect(() => {
    if (access?.schedule?.rkbRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.schedule?.rkbRead])

  return (
    access?.schedule?.rkbRead ?
      <Container maxWidth={false}>
        <Box className="flex flex-col justify-center">
          <Box className={'text-center mt-12 sm:mx-auto sm:w-full sm:max-w-2xl'}>
            <Typography variant={'h2'} className={'text-center text-2xl text-primary leading-9 font-bold'}>
              Rencana Kerja Bulanan
            </Typography>
            <div className={'mt-12'}>
              <SearchRKB {...props} />
            </div>
          </Box>
        </Box>
      </Container>
      :
      <></>
  )

}

export default RKBScreen