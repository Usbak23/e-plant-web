import React, { useEffect, useRef, useState } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid'
import Tooltip, { tooltipClasses, TooltipProps } from "@mui/material/Tooltip";
import { styled } from '@mui/material/styles';
import { MyProfileApprove, MyProfileWorkerSpace } from "@presentation/screens/app/my-profile/index"

const BootstrapTooltip = styled(({ className, ...props }: TooltipProps) => (
  <Tooltip {...props} arrow classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.arrow}`]: {
    color: theme.palette.common.black,
  },
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: theme.palette.common.black,
  },
  textAlign: 'center'
}))

interface EmployeeInfoProps extends ComponentProps {
  printing?: boolean
}

const EmployeeInformation: React.FC<EmployeeInfoProps> = props => {
  const data = props?.db?.user?.currentUser?.data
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
            <Typography>{data?.gender || '-'}</Typography>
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
          <Grid item xs={7} md={2}>
            <Typography >{data?.passwordGenerate || ''}</Typography>
            {/* <Tooltip title={data?.passwordGenerate || ''}>
            <Typography>{data?.passwordGenerate?.substring(0, 10) + '...' || ''}</Typography>
          </Tooltip> */}
            {/* <BootstrapTooltip title={data?.passwordGenerate || ''} placement="right-start" arrow>
              <Typography sx={{ display: 'flex', flexDirection: 'column' }} style={{ width: 'fit-content' }}>{data?.passwordGenerate || ''}</Typography>
            </BootstrapTooltip> */}
          </Grid>

          <Grid item xs={12} md={2} />

          <Grid item xs={5} md={2}>
            <Typography>Email</Typography>
          </Grid>
          <Grid item xs={7} md={4}>
            <Typography>{data?.email || '-'}</Typography>
          </Grid>
        </Grid>
      </div>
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
              <Grid item xs={0.1} sx={{ textAlign: "right" }}>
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

// eslint-disable-next-line react/display-name
export const PrintScreen: React.FC<ComponentProps> = React.forwardRef((props, ref) => {
  return (
    <div ref={ref} className="p-10">
      <Typography variant={'h3'} className={'mb-3'}>Data Karyawan</Typography>
      <EmployeeInformation {...props} printing={true} />
      <MyProfileApprove {...props} printing={true} />
      <MyProfileWorkerSpace {...props} printing={true} />
    </div>
  )
})