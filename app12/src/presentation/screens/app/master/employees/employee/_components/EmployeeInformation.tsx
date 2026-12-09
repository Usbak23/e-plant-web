import React from 'react'
import {ComponentProps} from '@app/model/ComponentProps'
import {Grid, Typography} from '@mui/material'
import Button from '@components/button'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import Tooltip, {tooltipClasses, TooltipProps} from "@mui/material/Tooltip";
import {styled} from '@mui/material/styles';
import {Theme} from "@mui/material/styles";
import makeStyles from "@mui/styles/makeStyles";
import Access from '@domain/utils/accesses'
import {useAccessValue} from '@domain/utils/hooks/access'



const useStyles = makeStyles((theme: Theme) => ({
  // .css-1pn8ne6-MuiGrid-root>.MuiGrid-item
  root: {
    "&.MuiGrid-item": {
      [theme.breakpoints.down('md')]: {
        paddingTop: 2,
      }
    }
  }
}))

interface EmployeeInfoProps extends ComponentProps {
  printing?: boolean
}

const EmployeeInformation: React.FC<EmployeeInfoProps> = props => {
  const {loading, error, data} = props.db.ePlantation.employee.employeeDetail
  const [open, setOpenDialog] = React.useState(false)
  const c = useStyles()
  const handleClose = () => {
    setOpenDialog(false)
  }
  const handleEdit = async () => {
    try {
      await props.dispatch.user.profile.generatePassword({id: data.id}).unwrap()?.then(async () => {
        await props?.dispatch?.ePlantation?.employee?.getEmployeeDetail({userId: data.id}).unwrap()
      })
      setOpenDialog(false)
      // props.openCloseSuccess[1](true)
    } catch (e) {
      // setDialogError(true)
    }
  }

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      employeeManage: useAccessValue(roleModules, Access.EMPLOYEE_MANAGE),
    },
  }
  if (!props?.printing) {
    return (
      <div>
        <Grid container spacing={2}>
          <Grid item xs={5} md={2}>
            <Typography>NIP</Typography>
          </Grid>
          <Grid item xs={7} md={4}>
            <Typography>{data?.nip || '-'}</Typography>
          </Grid>

          <Grid item xs={5} md={2}>
            <Typography>Jenis Kelamin</Typography>
          </Grid>
          <Grid item xs={7} md={4}>
            <Typography>{(data?.gender === 'L' ? 'Laki-laki' : 'Perempuan') || '-'}</Typography>
          </Grid>

          <Grid item xs={5} md={2}>
            <Typography>Nama Karyawan</Typography>
          </Grid>
          <Grid item xs={7} md={4}>
            <Typography>{data?.name || '-'}</Typography>
          </Grid>

          <Grid item xs={5} md={2}>
            <Typography>Peran</Typography>
          </Grid>
          <Grid item xs={7} md={4}>
            <Typography>{data?.role?.name || '-'}</Typography>
          </Grid>

          <Grid item xs={5} md={2}>
            <Typography>Alamat</Typography>
          </Grid>
          <Grid item xs={7} md={4}>
            <Typography>{data?.address || '-'}</Typography>
          </Grid>

          <Grid item xs={5} md={2}>
            <Typography>Jenis Karyawan</Typography>
          </Grid>
          <Grid item xs={7} md={4}>
            <Typography>{data?.typeEmployee?.name || '-'}</Typography>
          </Grid>

          <Grid item xs={5} md={2}>
            <Typography>Nomor telepon</Typography>
          </Grid>
          <Grid item xs={7} md={4}>
            <Typography>{data?.phoneNumber || '-'}</Typography>
          </Grid>

          <Grid item xs={5} md={2}>
            <Typography>Kata Sandi</Typography>
          </Grid>
          <Grid item xs={7} md={2} >
            <Typography sx={{display: 'flex', flexDirection: 'column'}} style={{width: 'fit-content'}}>{data?.passwordGenerate || '-'}</Typography>
          </Grid>
          {access?.master?.employeeManage && !props?.router?.asPath.includes("print") ?
            <Grid item xs={12} md={2} className={c.root}
            >
              <Button
                sx={{float: "right", marginTop: "-7px"}}
                variant="contained"
                onClick={() => setOpenDialog(true)}
              >
                Ubah Kata Sandi
              </Button>
            </Grid>
            :
            <Grid item xs={12} md={1} />
          }
          <Grid item xs={5} md={2}>
            <Typography>Email</Typography>
          </Grid>
          <Grid item xs={7} md={4}>
            <Typography>{data?.email || '-'}</Typography>
          </Grid>
        </Grid>
        <ConfirmationDialog
          disableOuterClick
          variant={'warning'}
          open={open}
          title={'Anda yakin ingin mengubah kata sandi?'}
          message={"Kata sandi akan berubah dan tidak dapat dikembalikan.\n Anda dapat mengubahnya kembali pada halaman profile."}
          onClickOuterDialog={handleClose}
          primaryButtonProps={{
            label: 'Ubah',
            onClick: handleEdit
          }}
          secondaryButtonProps={{
            label: 'Batal',
            onClick: handleClose
          }}
        />
      </div >
    )
  } else {
    return (
      <div>
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <Grid container spacing={2}>
              <Grid item xs={5.4}>
                <Typography>NIP</Typography>
              </Grid>
              <Grid item xs={0.1} sx={{textAlign: "right"}}>
                <Typography>:</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography>{data?.nip || '-'}</Typography>
              </Grid>
              <Grid item xs={5.4}>
                <Typography>Nama Karyawan</Typography>
              </Grid>
              <Grid item xs={0.1}>
                <Typography>:</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography>{data?.name || '-'}</Typography>
              </Grid>
              <Grid item xs={5.4}>
                <Typography>Alamat</Typography>
              </Grid>
              <Grid item xs={0.1}>
                <Typography>:</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography>{data?.address || '-'}</Typography>
              </Grid>
              <Grid item xs={5.4}>
                <Typography>Nomor Telepon</Typography>
              </Grid>
              <Grid item xs={0.1}>
                <Typography>:</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography>{data?.phoneNumber || '-'}</Typography>
              </Grid>
              <Grid item xs={5.4}>
                <Typography>Email</Typography>
              </Grid>
              <Grid item xs={0.1}>
                <Typography>:</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography>{data?.email || '-'}</Typography>
              </Grid>
            </Grid>
          </Grid>
          <Grid item xs={6}>
            <Grid container spacing={2}>
              <Grid item xs={5.4}>
                <Typography>Jenis Kelamin</Typography>
              </Grid>
              <Grid item xs={0.1}>
                <Typography>:</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography>{(data?.gender === 'L' ? 'Laki-laki' : 'Perempuan') || '-'}</Typography>
              </Grid>
              <Grid item xs={5.4}>
                <Typography>Peran</Typography>
              </Grid>
              <Grid item xs={0.1}>
                <Typography>:</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography>{data?.role?.name || '-'}</Typography>
              </Grid>
              <Grid item xs={5.4}>
                <Typography>Jenis Karyawan</Typography>
              </Grid>
              <Grid item xs={0.1}>
                <Typography>:</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography>{data?.role?.roleCategory || '-'}</Typography>
              </Grid>
              <Grid item xs={5.4}>
                <Typography>Kata Sandi</Typography>
              </Grid>
              <Grid item xs={0.1}>
                <Typography>:</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography>{data?.passwordGenerate?.substring(0, 10) + '...' || ''}</Typography>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </div>
    )
  }
}

export default EmployeeInformation