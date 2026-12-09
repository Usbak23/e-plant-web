import { ComponentProps } from '@app/model/ComponentProps'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import SearchTaxation from '@app/presentation/screens/app/schedule/taxations/_components/search-org-div-date-taxation-form'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'

const AKPScreen: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      taxationRead: useAccessValue(roleModules, Access.TAXATION_READ),
    },
  }
  return (
    <Container maxWidth={false}>
      <Box className={'flex flex-col justify-center'}>
        <Box className={'text-center mt-6 sm:mx-auto sm:w-full sm:max-w-2xl'}>
          <Typography variant={'h2'} className={'text-center text-2xl text-primary leading-9 font-bold'}>
            Taksasi
          </Typography>
          <div className={'mt-12'}>
            <SearchTaxation {...props} />
          </div>
        </Box>
      </Box>
    </Container>
  )

}

export default AKPScreen

