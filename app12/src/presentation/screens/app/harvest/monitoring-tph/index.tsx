import { ComponentProps } from '@app/model/ComponentProps'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import SearchMonitoringTPH from './_components'

const MonitoringTPHScreen: React.FC<ComponentProps> = (props) => {
  return (
    <Container maxWidth={false}>
      <Box className="flex flex-col justify-center">
        <Box className="text-center mt-6 sm:mx-auto sm:w-full sm:max-w-2xl">
          <Typography variant="h2" className="text-center text-2xl text-primary leading-9 font-bold">
            Monitoring TPH
          </Typography>
          <div className="mt-12">
            <SearchMonitoringTPH {...props} />
          </div>
        </Box>
      </Box>
    </Container>
  )
}

export default MonitoringTPHScreen
