import { ComponentProps } from "@app/model/ComponentProps"
import React, { useEffect, Fragment } from 'react'
import makeStyles from "@mui/styles/makeStyles"
import Paper from "@mui/material/Paper"
import Typography from "@mui/material/Typography"
import Button from "@mui/material/Button"
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import ListItemAvatar from "@mui/material/ListItemAvatar"
import ListItemText from '@mui/material/ListItemText'
import Container from "@mui/material/Container"
import ConfirmationDialog from '@components/confirmation-dialog'
import TabbedDetail from '@presentation/screens/app/schedule/rkt/rkt/_components/detail/tabbed-detail'
import sumBy from "lodash/sumBy"
import {
  OrganisasiNameIcon,
  Division2Icon,
  TonaseCensusIcon,
  PembuaIcon
} from '@app/presentation/components/icons'
import { Theme } from '@mui/material/styles'
import { HTTPErrorType } from "@app/model/ResponseType"
import { RktDetail } from "@app/model/Rkt"
import router from 'next/router'
import routes from '@presentation/Routes'
import LoadingButton from '@mui/lab/LoadingButton'
import { roleName } from "@app/presentation/utils/data"
import Access from "@domain/utils/accesses"
import { useAccessValue } from "@domain/utils/hooks/access"
import CircularIndeterminate from "@app/presentation/components/loading/loading"
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const useStyles = makeStyles((theme: Theme) => ({
  buttonChangeHeader: {
    border: `1px solid #C4C4C4`,
    color: "#00000"
  },
  widthAvatar: {
    minWidth: 50,
  }
}))

const EditButtonHeader: React.FC<ComponentProps & { data: RktDetail }> = props => {
  const query = props.router.query as { organizationId: string, rktId: string, year?: string }
  return (
    <div>
      <div onClick={
        () => {
          router.push(routes.getOrganizationRktUpdateUrl(query?.organizationId, query?.rktId, query?.year))
        }}>
        Ubah
      </div>
    </div>
  )
}


const DeleteButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const detail = props.db.ePlantation.rkt.getdetailRktStatus.data
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = React.useState(false)
  const [dialogSuccess, setDialogSuccess] = React.useState(false)
  const error = props.db.ePlantation.rkt.deleteStatus.error as HTTPErrorType
  const q = props.router.query as { organizationId: string, year: string }
  const handleClose = () => {
    setOpenDialog(false)
    props.dispatch.ePlantation.rkt.clearStateDeleteRkt()
  }

  const handleDelete = async () => {
    try {
      await props.dispatch.ePlantation.rkt.deleteRkt({ id: detail?.id }).unwrap()
        ?.then((e) => {
          setOpenDialog(false)
        })
        ?.catch((err) => {
          setDialogError(true)
        })
      setDialogSuccess(true)
    } catch (e) {
      setDialogError(true)
    }
  }

  return (
    <>
      <Button size="small" variant={'contained'} color={'error'} onClick={() => setOpenDialog(true)}>
        Hapus
      </Button>
      <ConfirmationDialog
        disableOuterClick
        variant={'error'}
        open={open}
        title={`Anda yakin ingin menghapus RKT?`}
        message={
          'Menghapus RKT akan menghapus data di dalamnya dan tidak dapat dikembalikan.'
        }
        onClickOuterDialog={handleClose}
        primaryButtonProps={{
          label: 'Hapus',
          onClick: handleDelete,
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: handleClose,
        }}
      />
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          disableOuterClick
          open={dialogError}
          title={'Periksa internet atau server anda'}
          message={error?.errorDetail?.message || error?.message}
          variant={error?.severity || 'error'}
          onClickOuterDialog={() => setDialogError(false)}
          primaryButtonProps={{
            label: 'Ok',
            onClick(): void | Promise<void> {
              setDialogError(false)
            }
          }}
        />
        :
        <ConfirmationDialog
          disableOuterClick
          open={dialogError}
          title={error?.errorDetail?.title || 'Error'}
          message={error?.errorDetail?.message || error?.message}
          variant={error?.severity || 'error'}
          onClickOuterDialog={() => setDialogError(false)}
          primaryButtonProps={{
            label: 'Ok',
            onClick(): void | Promise<void> {
              setDialogError(false)
            }
          }}
        />
      }
      <ConfirmationDialog
        disableOuterClick
        variant={'success'}
        open={dialogSuccess}
        title={'RKT berhasil dihapus!'}
        onClickOuterDialog={() => setDialogSuccess(false)}
        primaryButtonProps={{
          label: 'Ok',
          onClick(): void | Promise<void> {
            setDialogSuccess(false)
            props.router.push(routes.rkt + `/${q?.organizationId}?year=${q.year}`)
          }
        }}
      />
    </>
  )
}

const ExportButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const { data, loading, error } = props.db.ePlantation.rkt.exportCsvStatus || { data: [], loading: false, error: null }
  const [openError, setError] = React.useState(false)
  const q = props.router.query as { organizationId: string, year: string }
  const yearParam = q?.year ? new Date(q?.year)?.getFullYear()?.toString() : new Date()?.getFullYear()?.toString()
  const [open, setOpen] = React.useState(false)
  const handleClick = async () => {
    try {
      await props.dispatch.ePlantation.rkt.exportRktCsv({ organizationId: q?.organizationId, year: yearParam }).unwrap()
      setOpen(false)
    } catch (e) {
      setOpen(false)
      setError(true)
    }
  }
  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.rkt.clearStateExportRktCsv()
    }
  }, [])
  return (
    <div>
      <LoadingButton sx={{ color: 'transparant' }} loading={loading} onClick={() => setOpen(true)} variant={'contained'} className={'whitespace-nowrap'}>Unduh</LoadingButton>
      <ConfirmationDialog
        open={open}
        title={'Anda yakin akan Unduh Rencana Kerja Tahunan?'}
        message={'Data Rencana Kerja Tahunan akan diekspor dalam format.xlsx'}
        onClickOuterDialog={() => setOpen(true)}
        variant={'warning'}
        primaryButtonProps={{
          label: 'Unduh',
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
    </div>
  )
}

const RktCardScreen: React.FC<ComponentProps> = props => {
  const classes = useStyles()
  const data = props.db.ePlantation.rkt.getdetailRktStatus?.data
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      rktManage: useAccessValue(roleModules, Access.RKT_MANAGE),
    },
  }
  const detailRktId = props.router.query?.rktId as string
  // useEffect(() => {
  //   if (detailRktId) {
  //     props.dispatch.ePlantation.rkt.getdetailRkt({ id: detailRktId })
  //   }
  // }, [detailRktId])
  return (
    <Container maxWidth={false}>
      <Paper className={'mx-0 mt-10 mb-4 p-8'} elevation={0} sx={{ backgroundColor: '#f0f0f0', margin: 0 }}>
        <div className={'flex-col md:flex-row flex'}>
          <Typography variant={'h3'} component={'h2'}>
            {data?.subActivity?.name || '-'}
          </Typography>
          <div className={'flex-grow'} />
          <ExportButton {...props} />
          {access?.schedule?.rktManage && data?.lockRkt === false &&
            <>
              <Box mr={1} />
              <Button size="small" variant="outlined" className={classes.buttonChangeHeader}>
                {/* @ts-ignore */}
                <EditButtonHeader {...props} data={data} {...props} router={props.router} />
              </Button>
              <Box mr={1} />
              <DeleteButton {...props} />
            </>
          }
        </div>
        <Grid container spacing={0} mt={2}>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <OrganisasiNameIcon style={{
                  width: 40,
                  height: 40
                }} />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Organisasi"
                  secondary={data?.organization?.name || '-'}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <Division2Icon style={{
                  width: 40,
                  height: 40
                }} />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Divisi"
                  secondary={data?.division?.name || '-'}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flext-start">
              <ListItemAvatar className={classes.widthAvatar} >
                <TonaseCensusIcon style={{
                  width: 41,
                  height: 41,
                }}
                />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Volume Fisik Rencana"
                  secondary={sumBy(data?.rktActivities?.physicalVolume, 'physicalVolume') || 0}
                // secondary={rupiah.format(data?.physicalPlanVolume || 0)}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flext-start">
              <ListItemAvatar className={classes.widthAvatar} >
                <PembuaIcon style={{
                  width: 41,
                  height: 41
                }}
                />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Pembuat"
                  secondary={roleName(data?.user)}
                />
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </Container>
  )

}


const RktDetailScreen: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const { loading } = props.db.ePlantation.rkt.getdetailRktStatus
  const access = {
    schedule: {
      rktRead: useAccessValue(roleModules, Access.RKT_READ),
    },
  }
  useEffect(() => {
    if (access?.schedule?.rktRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.schedule?.rktRead])

  return (
    access?.schedule?.rktRead ?
      <Container maxWidth={false}>
        {
          loading ?
            <Box style={{ alignItems: 'center', display: 'flex', justifyContent: 'center' }}>
              <CircularIndeterminate />
            </Box>
            :
            <Fragment>
              <RktCardScreen {...props} />
              <TabbedDetail {...props} />
            </Fragment>
        }
      </Container>
      :
      <></>
  )
}

export default RktDetailScreen
