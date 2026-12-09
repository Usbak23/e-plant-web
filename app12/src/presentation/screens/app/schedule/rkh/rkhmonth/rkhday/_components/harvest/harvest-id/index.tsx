import { ComponentProps } from '@app/model/ComponentProps'
import { useSelector } from 'react-redux'
import React, { useEffect } from 'react'
import { RootState } from '@domain/redux/store'
import Paper from '@mui/material/Paper'
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import { Theme } from '@mui/material/styles'
import { makeStyles } from '@mui/styles'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import LoadingButton from '@mui/lab/LoadingButton'
import { useRouter } from 'next/router'
import CircularIndeterminate from '@app/presentation/components/loading/loading';
import { roleName, getDateTimeWithMonths, fixedIntoThreeNumbers } from '@app/presentation/utils/data'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const useStyles = makeStyles((theme: Theme) => ({
  labelSummary: {
    paddingRight: 40,
    color: "#9C9C9C",
  }
}))

const ExportHarvestCsvButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const { data, loading, error } = props.db.ePlantation.rkhHarvest.exportCsvStatus
  const [openError, setError] = React.useState(false)
  const router = useRouter()
  const dataRouter = router.asPath.split('/')
  const dataId = dataRouter[dataRouter.length - 2] as string
  const [open, setOpen] = React.useState(false)
  const handleClick = async () => {
    try {
      await props.dispatch.ePlantation.rkhHarvest.exportRKHHarvestCsv({ rkhHarvestId: dataId }).unwrap()
      setOpen(false)
    } catch (e) {
      setOpen(false)
      setError(true)
    }
  }
  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.rkhHarvest.clearStateExportRKHHarvestCsv()
    }
  }, [])
  return (
    <>
      <LoadingButton
        loading={loading}
        onClick={() => setOpen(true)}
        className={'whitespace-nowrap'}
        variant={'contained'}>Export .xls</LoadingButton>
      <ConfirmationDialog
        open={open}
        title={'Anda yakin akan mengekspor data RKH Panen?'}
        message={'Data RKH Panen akan diekspor dalam format.xls'}
        onClickOuterDialog={() => setOpen(true)}
        variant={'warning'}
        primaryButtonProps={{
          label: 'Export',
          onClick: () => handleClick()
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: () => setOpen(false)
        }}
      />
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          open={openError}
          title={'Periksa internet atau server anda'}
          variant={error?.severity || 'error'}
          onClickOuterDialog={() => setError(false)}
        />
        :
        <ConfirmationDialog
          open={openError}
          title={error?.message || 'Error'}
          variant={error?.severity || 'error'}
          onClickOuterDialog={() => setError(false)}
        />
      }
    </>
  )
}

const RKHHarvestCardScreen: React.FC<ComponentProps & { RKHHarvest?: string }> = props => {
  const classes = useStyles()
  const rkhHarvestDetail = useSelector((state: RootState) => state.ePlantation?.rkhHarvest?.RKHHarvestDetail?.data)
  return (
    <>
      <Paper className={'mx-0 my-10 p-8'} elevation={0} sx={{ backgroundColor: '#f0f0f0', margin: 0 }}>
        <div className={'flex-col md:flex-row flex'}>
          <Typography variant={'h3'} component={'h2'}>{`${rkhHarvestDetail?.akp?.block?.division?.organization?.name || ''} - ${rkhHarvestDetail?.akp?.block?.division?.name || ''}` || '-'}</Typography>
          <div className={'flex-grow'} />
          <ExportHarvestCsvButton {...props} />
        </div>
        <Grid container spacing={0} mt={2}>
          <Grid item xs={12} md={5}>
            <table>
              <tbody>
                <tr className={"pb-2"}>
                  <td className={"pb-2 align-baseline"}><p className={classes.labelSummary}>Sub Aktivitas</p></td>
                  <td className={"pb-2 align-baseline"}><b>:</b></td>
                  <td className={"pb-2 align-baseline"}><b>{'Panen'}</b></td>
                </tr>
                <tr>
                  <td className={"pb-2 align-baseline"}><p className={classes.labelSummary}>Blok</p></td>
                  <td className={"pb-2 align-baseline"}><b>:</b></td>
                  <td className={"pb-2 align-baseline"}><b>{rkhHarvestDetail?.akp?.block?.code || '-'}</b></td>
                </tr>
                <tr>
                  <td className={"pb-2 align-baseline"}><p className={classes.labelSummary}>Luas Blok</p></td>
                  <td className={"pb-2 align-baseline"}><b>:</b></td>
                  <td className={"pb-2 align-baseline"}><b>{rkhHarvestDetail?.akp?.block?.blockArea || '-'}</b></td>
                </tr>
                <tr>
                  <td className={"pb-2 align-baseline"}><p className={classes.labelSummary}>Tahun Tanam</p></td>
                  <td className={"pb-2 align-baseline"}><b>:</b></td>
                  <td className={"pb-2 align-baseline"}><b>{rkhHarvestDetail?.akp?.block?.plantingYear?.join() || '-'}</b></td>
                </tr>
                <tr>
                  <td className={"pb-2 align-baseline"}><p className={classes.labelSummary}>Tanggal Panen</p></td>
                  <td className={"pb-2 align-baseline"}><b>:</b></td>
                  <td className={"pb-2 align-baseline"}><b>{getDateTimeWithMonths(rkhHarvestDetail?.akp?.harvestDate) || '-'}</b></td>
                </tr>
                <tr>
                  <td className={"pb-2 align-baseline"}><p className={classes.labelSummary}>Kapel Panen</p></td>
                  <td className={"pb-2 align-baseline"}><b>: </b></td>
                  <td className={"pb-2 align-baseline"}><b>{rkhHarvestDetail?.harvestChapel || '-'}</b></td>
                </tr>
                <tr>
                  <td className={"pb-2 align-baseline"}><p className={classes.labelSummary}>Mandor Panen</p></td>
                  <td className={"pb-2 align-baseline"}><b>:</b></td>
                  <td className={"pb-2 align-baseline"}><b>{roleName(rkhHarvestDetail?.bkm?.foreman) || "-"}</b></td>
                </tr>
              </tbody>
            </table>
          </Grid>
          <Grid item xs={12} md={3} />
          <Grid item xs={12} md={4}>
            <table>
              <tbody>
                <tr>
                  <td className={"pb-2 align-baseline"}><p className={classes.labelSummary}>Total Ha Rencana</p></td>
                  <td className={"pb-2 align-baseline"}><b>:</b></td>
                  <td className={"pb-2 align-baseline"}><b>{fixedIntoThreeNumbers(rkhHarvestDetail?.planHectareArea)}</b></td>
                </tr>
                <tr>
                  <td className={"pb-2 align-baseline"}><p className={classes.labelSummary}>Total Ha Realisasi</p></td>
                  <td className={"pb-2 align-baseline"}><b>:</b></td>
                  <td className={"pb-2 align-baseline"}><b>{fixedIntoThreeNumbers(rkhHarvestDetail?.realizationHectareArea)}</b></td>
                </tr>
                <tr>
                  <td className={"pb-2 align-baseline"}><p className={classes.labelSummary}>Total HK Rencana</p></td>
                  <td className={"pb-2 align-baseline"}><b>:</b></td>
                  <td className={"pb-2 align-baseline"}><b>{fixedIntoThreeNumbers(rkhHarvestDetail?.totalHkPlan)}</b></td>
                </tr>
                <tr>
                  <td className={"pb-2 align-baseline"}><p className={classes.labelSummary}>Total HK Realisasi</p></td>
                  <td className={"pb-2 align-baseline"}><b>:</b></td>
                  <td className={"pb-2 align-baseline"}><b>{fixedIntoThreeNumbers(rkhHarvestDetail?.totalHkRealization)}</b></td>
                </tr>
                <tr>
                  <td className={"pb-2 align-baseline"}><p className={classes.labelSummary}>Kilogram</p></td>
                  <td className={"pb-2 align-baseline"}><b>:</b></td>
                  <td className={"pb-2 align-baseline"}><b>{fixedIntoThreeNumbers(rkhHarvestDetail?.kilogram)}</b></td>
                </tr>
                <tr>
                  <td className={"pb-2 align-baseline"}><p className={classes.labelSummary}>Total Janjang</p></td>
                  <td className={"pb-2 align-baseline"}><b>:</b></td>
                  <td className={"pb-2 align-baseline"}><b>{fixedIntoThreeNumbers(rkhHarvestDetail?.ripeFruit)}</b></td>
                </tr>
              </tbody>
            </table>
          </Grid>
        </Grid>
      </Paper>
    </>
  )
}

const RKHHarvestScreen: React.FC<ComponentProps> = props => {
  const { data, loading } = props.db?.ePlantation?.rkhHarvest?.RKHHarvestDetail
  return (
    <Container maxWidth={false}>
      {
        loading ?
          <Box style={{ alignItems: "center", display: "flex", justifyContent: "center" }}>
            <CircularIndeterminate />
          </Box>
          :
          <React.Fragment>
            <RKHHarvestCardScreen {...props} />
          </React.Fragment>
      }
    </Container>
  )
}
export default RKHHarvestScreen