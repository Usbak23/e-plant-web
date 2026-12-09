import { ComponentProps } from '@app/model/ComponentProps'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import SearchAttendance from '@presentation/screens/app/attendance/employee-attendance/_components/search-attendance';

const RKTScreen: React.FC<ComponentProps> = (props) => {
  return (
    <Container maxWidth={false}>
      <Box className="flex flex-col justify-center">
        <Box className={'text-center mt-8 sm:mx-auto sm:w-full sm:max-w-2xl'}>
          <Typography variant={'h2'} className={'text-center text-2xl text-primary leading-9 font-bold'}>
            Absensi Karyawan
          </Typography>
          <div className={'mt-16'}>
            <SearchAttendance {...props} />
          </div>
        </Box>
      </Box>
    </Container>
  )

}

export default RKTScreen