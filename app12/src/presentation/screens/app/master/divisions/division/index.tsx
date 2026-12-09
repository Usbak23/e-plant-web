import { ComponentProps } from '@app/model/ComponentProps'
import { useSelector } from 'react-redux'
import React, { useEffect } from 'react'
import { RootState } from '@domain/redux/store'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Grid from '@mui/material/Grid'
import ListItemAvatar from '@mui/material/ListItemAvatar'
import ListItemText from '@mui/material/ListItemText'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { makeStyles } from '@mui/styles'
import {
  CalendarIcon,
  JumlahBlockIcon,
  OrganisasiNameIcon,
  PersonIcon,
  SPHIcon,
  TotalPokokIcon,
  AreaPurpleIcon
} from '@app/presentation/components/icons'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import { DivisionType } from '@app/model/Division'
import routes from '@presentation/Routes'
import { TableState } from '@domain/utils/hooks/material-table'
import { HTTPErrorType } from '@app/model/ResponseType'
import BlockTableContext from '@app/presentation/screens/app/master/blocks/context'
import {
  BlockPagingParams,
  BlockType
} from '@app/model/Block'
import CreateOrEditDivisionDialog from '../_components/create-or-edit-dialog'
import BlocksScreen from '@presentation/screens/app/master/blocks'
import { Theme } from '@mui/material/styles'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const useStyles = makeStyles((theme: Theme) => ({
  buttonChangeHeader: {
    border: `1px solid #C4C4C4`,
    color: "#00000"
  },
  buttonDeleteHeader: {
    background: '#E95675',
    color: '#FFF',
    border: 'none'
  },
  widthAvatar: {
    minWidth: 50,
  }
}))

const DeleteDivision: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()
  const [open, setOpenDialog] = React.useState(false)
  const [success, setDialogSuccess] = React.useState(false)
  const [errorDelete, setDialogError] = React.useState(false)
  const divisionId = props.router.query?.id as string
  const error = props.db.ePlantation.division.deleteStatus.error as HTTPErrorType
  const handleClose = () => {
    setOpenDialog(false)
    props.dispatch.ePlantation.division.clearStateDeleteDivision()
  }
  const handleDelete = async () => {
    try {
      await props.dispatch.ePlantation.division?.deleteDivision({ id: divisionId }).unwrap()
      setDialogSuccess(true)
      setOpenDialog(false)
    } catch (e) {
      setOpenDialog(false)
      setDialogError(true)
    }
  }
  return (
    <div>
      <div onClick={() => setOpenDialog(true)}>
        Hapus
      </div>
      <ConfirmationDialog
        disableOuterClick
        variant={'error'}
        open={open}
        title={`Anda yakin ingin menghapus Divisi?`}
        message={`Menghapus divisi akan menghapus data di dalamnya dan tidak dapat dikembalikan.`}
        onClickOuterDialog={handleClose}
        primaryButtonProps={{
          label: 'Hapus',
          onClick: handleDelete
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: handleClose
        }}
      />
      <ConfirmationDialog
        disableOuterClick
        variant={'success'}
        open={success}
        title={'Divisi berhasil dihapus!'}
        onClickOuterDialog={() => setDialogSuccess(true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick(): void | Promise<void> {
            setDialogSuccess(false)
            props.router.push(routes.divisions)
          }
        }}
      />
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          disableOuterClick
          open={errorDelete}
          title={'Periksa internet atau server anda'}
          message={error?.errorDetail?.message || ""}
          variant={error?.severity || 'error'}
          onClickOuterDialog={() => setDialogError(true)}
          primaryButtonProps={{
            label: 'Ok',
            onClick(): void | Promise<void> {
              setDialogError(false)
              if (error?.code === 403 || error?.message === "you're not allowed to access") {
                props?.router?.replace("/404")
              }
            }
          }}
        />
        :
        <ConfirmationDialog
          disableOuterClick
          open={errorDelete}
          title={error?.errorDetail?.title || error?.message || 'Error'}
          message={error?.errorDetail?.message || ""}
          variant={error?.severity || 'error'}
          onClickOuterDialog={() => setDialogError(true)}
          primaryButtonProps={{
            label: 'Ok',
            onClick(): void | Promise<void> {
              setDialogError(false)
              if (error?.code === 403 || error?.message === "you're not allowed to access") {
                props?.router?.replace("/404")
              }
            }
          }}
        />
      }
    </div>
  )
}

const EditDivisionButtonHeader: React.FC<ComponentProps & { data: DivisionType }> = props => {
  const openCloseState = React.useState(false)
  const { data, error, loading } = props.db.ePlantation.division.divisionDetail
  const [open, setOpenDialog] = openCloseState
  return (
    <div>
      <div onClick={() => setOpenDialog(true)}>
        Ubah
      </div>
      <CreateOrEditDivisionDialog
        {...props}
        openCloseState={openCloseState}
        isEdit={true}
        organization={data?.organization?.id}
        isDetail={true}
        initEditValue={props.data}
        callback={() => {
          props.dispatch.ePlantation.division?.getDivisionDetail({ id: props.router.query?.id as string })
        }}
      />
    </div>
  )
}

const DivisionsCardScreen: React.FC<ComponentProps & { division?: string }> = props => {
  const divisionId = props.router.query?.id as string
  const classes = useStyles()
  const divisionDetail = useSelector((state: RootState) => state.ePlantation?.division?.divisionDetail?.data)
  const divisionPlantingYears = (divisionDetail?.plantingYear !== undefined && divisionDetail?.plantingYear?.length > 0) ? divisionDetail?.plantingYear?.map(e => e?.split(' '))?.join(', ') : '-'
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      divisionManage: useAccessValue(roleModules, Access.DIVISION_MANAGE),
    },
  }
  const listDivUser = props?.db?.ePlantation?.division?.divisionsList?.data
  function filterScopeDivision(divisioId: string) {
    const dataId = listDivUser?.find((r) => r?.id === divisioId)?.id
    if (dataId !== undefined || dataId !== '') {
      return true
    } else {
      return false
    }
  }
  return (
    <>
      {/* <Paper className={'mx-0 my-10 p-8'} elevation={0} sx={{ backgroundColor: '#f0f0f0', margin: 0 }}>
        <div className={'flex-col md:flex-row flex'}>
          <Typography variant={'h3'} component={'h2'}>{divisionDetail?.name || '-'}</Typography>
          <div className={'flex-grow'} />
          {
            access?.master?.divisionManage! && filterScopeDivision(divisionId) &&
            <>
              <Button size="small" variant="outlined" className={classes.buttonChangeHeader}>
                <EditDivisionButtonHeader data={props.db.ePlantation?.division?.divisionDetail?.data}  {...props} router={props.router} />
              </Button>
              <Button size="small" variant="outlined" sx={{ mx: 2 }} className={classes.buttonDeleteHeader}>
                <DeleteDivision {...props} />
              </Button>
            </>
          }
        </div>
        <Grid container spacing={0} mt={2}>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <OrganisasiNameIcon style={{
                  fill: "#F4F4F4",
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
                  primary="Nama Organisasi"
                  secondary={divisionDetail?.organization?.name || '-'}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <PersonIcon style={{
                  fill: '#F4F4F4',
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
                  primary="Asisten Divisi"
                  secondary={divisionDetail?.assistantDivision?.name || '-'}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <JumlahBlockIcon style={{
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
                  primary="Jumlah Blok"
                  secondary={`${divisionDetail?.blocks} buah` || `${0} buah`}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <TotalPokokIcon style={{
                  width: 40,
                  height: 40
                }} />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: "italic"
                  }}
                  primary="Jumlah Pokok"
                  secondary={divisionDetail?.totalTree}
                />
              </Box>
            </Box>
          </Grid>
        </Grid>
        <Grid container spacing={0} mt={2}>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <SPHIcon style={{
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
                  primary="SPH"
                  secondary={divisionDetail?.sph || 0}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <AreaPurpleIcon
                  style={{
                    fill: "#F4F4F4",
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Luas Divisi (Ha)"
                  secondary={divisionDetail?.area === undefined ? `-` : `${divisionDetail?.area} Ha`}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <AreaPurpleIcon
                  style={{
                    fill: "#F4F4F4",
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Luas Terpakai (Ha)"
                  secondary={divisionDetail?.usedArea === undefined ? `-` : `${divisionDetail?.usedArea} Ha`}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <AreaPurpleIcon
                  style={{
                    fill: "#F4F4F4",
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Luas Tidak Terpakai (Ha)"
                  secondary={divisionDetail?.unusedArea === undefined ? `-` : `${divisionDetail?.unusedArea} Ha`}
                />
              </Box>
            </Box>
          </Grid>
        </Grid>
        <Grid container spacing={0} mt={2}>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <CalendarIcon style={{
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
                  primary="Tahun tanam"
                  secondary={divisionPlantingYears || '-'}
                />
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Paper> */}
      <div
        className={'p-4 md:p-8 rounded my-10'}
        style={{
          backgroundColor: '#F0F0F0'
        }}
      >
        <div className={'flex'}>
          <Typography variant={'h3'} component={'h2'} className={'flex-grow'}>{divisionDetail?.name || '-'}</Typography>
          <div>
            {
              access?.master?.divisionManage! && filterScopeDivision(divisionId) &&
              <>
                <Button size="small" variant="outlined" className={classes.buttonChangeHeader}>
                  <EditDivisionButtonHeader data={props.db.ePlantation?.division?.divisionDetail?.data}  {...props} router={props.router} />
                </Button>
                <Button size="small" variant="outlined" sx={{ mx: 2 }} className={classes.buttonDeleteHeader}>
                  <DeleteDivision {...props} />
                </Button>
              </>
            }
          </div>
        </div>
        <Grid container spacing={3} className={'mt-1'}>
          <Grid item xs={12} md={3} className={'flex'}>
            <ListItemAvatar>
              <OrganisasiNameIcon style={{
                width: 40,
                height: 40
              }} />
            </ListItemAvatar>
            <div>
              <Typography variant={'subtitle1'} fontWeight={'bold'}>Nama Organisasi</Typography>
              <Typography variant='subtitle2' fontStyle={'italic'}>{divisionDetail?.organization?.name || '-'}</Typography>
            </div>
          </Grid>
          <Grid item xs={12} md={3} className={'flex'}>
            <ListItemAvatar>
            <PersonIcon style={{
                  width: 40,
                  height: 40
                }} />
            </ListItemAvatar>
            <div>
              <Typography variant={'subtitle1'} fontWeight={'bold'}>Asisten Divisi</Typography>
              <Typography variant='subtitle2' fontStyle={'italic'}>{divisionDetail?.assistantDivision?.name || '-'}</Typography>
            </div>
          </Grid>
          <Grid item xs={12} md={3} className={'flex'}>
            <ListItemAvatar>
            <JumlahBlockIcon style={{
                  width: 40,
                  height: 40
                }} />
            </ListItemAvatar>
            <div>
              <Typography variant={'subtitle1'} fontWeight={'bold'}>Jumlah Blok</Typography>
              <Typography variant='subtitle2' fontStyle={'italic'}>{`${divisionDetail?.blocks} buah` || `${0} buah`}</Typography>
            </div>
          </Grid>
          <Grid item xs={12} md={3} className={'flex'}>
            <ListItemAvatar>
            <TotalPokokIcon style={{
                  width: 40,
                  height: 40
                }} />
            </ListItemAvatar>
            <div>
              <Typography variant={'subtitle1'} fontWeight={'bold'}>Jumlah Pokok</Typography>
              <Typography variant='subtitle2' fontStyle={'italic'}>{divisionDetail?.totalTree || 0}</Typography>
            </div>
          </Grid>
          <Grid item xs={12} md={3} className={'flex'}>
            <ListItemAvatar>
            <SPHIcon style={{
                  width: 40,
                  height: 40
                }} />
            </ListItemAvatar>
            <div>
              <Typography variant={'subtitle1'} fontWeight={'bold'}>SPH</Typography>
              <Typography variant='subtitle2' fontStyle={'italic'}>{divisionDetail?.sph || 0}</Typography>
            </div>
          </Grid>
          <Grid item xs={12} md={3} className={'flex'}>
            <ListItemAvatar>
            <AreaPurpleIcon
                  style={{
                    width: 40,
                    height: 40
                  }}
                />
            </ListItemAvatar>
            <div>
              <Typography variant={'subtitle1'} fontWeight={'bold'}>Luas Divisi (Ha)</Typography>
              <Typography variant='subtitle2' fontStyle={'italic'}>{!divisionDetail?.area ? `-` : `${divisionDetail?.area} Ha`}</Typography>
            </div>
          </Grid>
          <Grid item xs={12} md={3} className={'flex'}>
            <ListItemAvatar>
            <AreaPurpleIcon
                  style={{
                    width: 40,
                    height: 40
                  }}
                />
            </ListItemAvatar>
            <div>
              <Typography variant={'subtitle1'} fontWeight={'bold'}>Luas Terpakai (Ha)</Typography>
              <Typography variant='subtitle2' fontStyle={'italic'}>{(!divisionDetail?.usedArea || divisionDetail?.usedArea === null) ? `-` : `${divisionDetail?.usedArea} Ha`}</Typography>
            </div>
          </Grid>
          <Grid item xs={12} md={3} className={'flex'}>
            <ListItemAvatar>
            <AreaPurpleIcon
                  style={{
                    width: 40,
                    height: 40
                  }}
                />
            </ListItemAvatar>
            <div>
              <Typography variant={'subtitle1'} fontWeight={'bold'}>Luas Tidak Terpakai (Ha)</Typography>
              <Typography variant='subtitle2' fontStyle={'italic'}>{(!divisionDetail?.unusedArea || divisionDetail?.unusedArea === null) ? `-` : `${divisionDetail?.unusedArea} Ha`}</Typography>
            </div>
          </Grid>
          <Grid item xs={12} md={3} className={'flex'}>
            <ListItemAvatar>
            <CalendarIcon style={{
                  width: 40,
                  height: 40
                }} />
            </ListItemAvatar>
            <div>
              <Typography variant={'subtitle1'} fontWeight={'bold'}>Tahun Tanam</Typography>
              <Typography variant='subtitle2' fontStyle={'italic'}>{divisionPlantingYears || '-'}</Typography>
            </div>
          </Grid>
        </Grid>
      </div>
    </>
  )
}

const DivisionScreen: React.FC<ComponentProps> = props => {
  const [state, updateContext] = React.useState<TableState<BlockType, Partial<BlockPagingParams>>>({ refreshKey: 0 })
  const q = props.router.query as { id: string }
  const organization = props.db.ePlantation.division.divisionDetail.data?.organization?.id
  const [selectedEmployee, setSelectedEmployee] = React.useState<any>(null)
  const clearStateEmployee = () => {
    setSelectedEmployee(null)
  }

  const listDivUser = props?.db?.ePlantation?.division?.divisionsList?.data

  function filterScopeDivision(divisioId: string) {
    const dataId = listDivUser?.find((r) => r?.id === divisioId)?.id
    if (dataId !== undefined || dataId !== '') {
      return true
    } else {
      return false
    }
  }
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      divisionRead: useAccessValue(roleModules, Access.DIVISION_READ),
      blockRead: useAccessValue(roleModules, Access.BLOCK_READ),
    },
  }
  useEffect(() => {
    if ((access?.master?.divisionRead === false) && (access?.master?.blockRead === false)) {
      props?.router?.replace("/404")
    }
  }, [access?.master?.divisionRead, access?.master?.blockRead])

  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])

  useEffect(() => {
    props?.dispatch?.ePlantation?.division?.getDivisionList({})
  }, [])

  return (
    access?.master?.divisionRead ?
      <Container maxWidth={false}>
        <BlockTableContext.Provider value={{ state, updateContext }}>
          {
            listDivUser &&
            <DivisionsCardScreen {...props} />
          }
        </BlockTableContext.Provider>
        {access?.master?.blockRead && q.id && filterScopeDivision(q.id)
          ? <BlocksScreen {...props} title={'Blok Terkait'} division={q.id} organization={organization} isDetailDiv={true} />
          : <></>
        }
      </Container>
      :
      <></>
  )
}

export default DivisionScreen