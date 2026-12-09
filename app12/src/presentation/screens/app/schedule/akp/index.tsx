import { ComponentProps } from '@app/model/ComponentProps'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import SearchAKP from './_components/search-org-div-date-akp-form'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'

const AKPScreen: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      akpRead: useAccessValue(roleModules, Access.AKP_READ),
    },
  }
  return (
    <Container maxWidth={false}>
      <Box className={'flex flex-col justify-center'}>
        <Box className={'text-center mt-6 sm:mx-auto sm:w-full sm:max-w-2xl'}>
          <Typography variant={'h2'} className={'text-center text-2xl text-primary leading-9 font-bold'}>
            Angka Kerapatan Panen
          </Typography>
          <div className={'mt-12'}>
            <SearchAKP {...props} />
          </div>
        </Box>
      </Box>
    </Container>
  )

}

export default AKPScreen

