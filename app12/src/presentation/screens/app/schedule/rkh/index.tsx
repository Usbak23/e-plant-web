import { ComponentProps } from '@app/model/ComponentProps'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import SearchRKH from './_components/search-rkh';
import Access from '@domain/utils/accesses';
import { useAccessValue } from '@domain/utils/hooks/access';
import { useEffect } from 'react';

const RKHScreen: React.FC<ComponentProps> = (props) => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      rkhRead: useAccessValue(roleModules, Access.RKH_READ),
    },
  }
  useEffect(() => {
    if (access?.schedule?.rkhRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.schedule?.rkhRead])

  return (
    access?.schedule?.rkhRead ?
      <Container maxWidth={false}>
        <Box className="flex flex-col justify-center">
          <Box className={'text-center mt-12 sm:mx-auto sm:w-full sm:max-w-2xl'}>
            <Typography variant={'h2'} className={'text-center text-2xl text-primary leading-9 font-bold'}>
              Rencana Kerja Harian
            </Typography>
            <div className={'mt-12'}>
              <SearchRKH {...props} />
            </div>
          </Box>
        </Box>
      </Container>
      :
      <></>
  )

}

export default RKHScreen