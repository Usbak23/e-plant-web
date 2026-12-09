import {ComponentProps} from "@app/model/ComponentProps";
import {useSelector} from "react-redux";
import React, {useEffect, useState} from "react";
import {RootState} from "@domain/redux/store";
import Grid from "@mui/material/Grid";
import Container from "@mui/material/Container"
import ListItemText from "@mui/material/ListItemText"
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import ListItemAvatar from '@mui/material/ListItemAvatar'
import Typography from '@mui/material/Typography'
import Paper from '@mui/material/Paper'
import makeStyles from "@mui/styles/makeStyles";
import {
  CallMissedIcon,
  PersonIcon,
  PinkUserIcon,
  OrganisasiNameIcon,
  GreenDivisionIcon,
  AreaPurpleIcon
} from "@app/presentation/components/icons";
import {OrganizationType} from "@app/model/Organization";
import ConfirmationDialog from "@app/presentation/components/confirmation-dialog";
import CreateOrEditOrganizationDialog
  from '@presentation/screens/app/master/organizations/_components/create-or-edit-dialog'
import DivisionTableContext from "@presentation/screens/app/master/divisions/context";
import {DivisionPagingParams, DivisionType} from "@app/model/Division";
import routes from '@presentation/Routes'
import {TableState} from '@domain/utils/hooks/material-table'
import DivisionScreen from '@presentation/screens/app/master/divisions'
import {Theme} from '@mui/material/styles'
import Access from "@domain/utils/accesses";
import {useAccessValue} from "@domain/utils/hooks/access";
import {useRefreshTable} from '@domain/utils/hooks/material-table'
import {NetworkStatus as networkStatus} from '@app/presentation/utils/helper'
import {styled} from '@mui/material/styles';
import Tooltip, {tooltipClasses, TooltipProps} from "@mui/material/Tooltip";

const useStyles = makeStyles((theme: Theme) => ({
  buttonChangeHeader: {
    border: `1px solid #C4C4C4`,
    color: "#00000"
  },
  widthAvatar: {
    minWidth: 53,
  }
}))

const BootstrapTooltip = styled(({className, ...props}: TooltipProps) => (
  <Tooltip {...props} arrow classes={{popper: className}} />
))(({theme}) => ({
  [`& .${tooltipClasses.arrow}`]: {
    color: theme.palette.common.black,
  },
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: theme.palette.common.black,
  },
}));

const EditOrganizationButton: React.FC<ComponentProps & {data: OrganizationType}> = props => {
  const openCloseState = React.useState(false)
  const refreshTable = useRefreshTable(DivisionTableContext)
  const [open, setOpenDialog] = openCloseState
  return (
    <div>
      <div onClick={() => setOpenDialog(true)}>
        Ubah
      </div>
      {open === true &&
        <CreateOrEditOrganizationDialog
          {...props}
          openCloseState={openCloseState}
          isEdit={true}
          isDetail={true}
          initEditValue={props.data}
          callback={() => {
            refreshTable()
            props.dispatch.ePlantation.organization?.getOrganizationDetail({id: props.router.query.id as string})
          }}
        />
      }
    </div>
  )
}

const DeleteOrganizationButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()
  const [stateDelOpen, setStateDelOpen] = useState(false)
  const error = props.db.ePlantation.organization.deleteStatus?.error
  const openCloseDeleteError = useState(false)
  const openCloseDeleteSuccess = useState(false)
  const db = props.db
  const detail: OrganizationType = db.ePlantation.organization.organizationDetail.data
  return (
    <>
      <Button size="small" variant={'contained'} color={'error'} onClick={() => setStateDelOpen(true)}>
        Hapus
      </Button>
      <ConfirmationDialog
        disableOuterClick
        open={stateDelOpen}
        title={'Anda yakin ingin menghapus Organisasi?'}
        message={'Menghapus organisasi akan menghapus data di dalamnya dan tidak dapat dikembalikan.'}
        variant={'error'}
        onClickOuterDialog={() => setStateDelOpen(true)}
        primaryButtonProps={{
          label: 'Hapus',
          onClick: async () => {
            try {
              await props.dispatch.ePlantation.organization.deleteOrganization({id: detail?.id!}).unwrap()
              setStateDelOpen(false)
              openCloseDeleteSuccess[1](true)
            } catch (e) {
              setStateDelOpen(false)
              openCloseDeleteError[1](true)
            }
          }
        }}
        secondaryButtonProps={{
          label: 'Batal',
          variant: 'outlined',
          onClick(): void | Promise<void> {
            setStateDelOpen(false)
          }
        }}
      />
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          disableOuterClick
          open={openCloseDeleteError[0]}
          title={'Periksa internet atau server anda'}
          message={error?.errorDetail?.message || ""}
          variant={error?.severity || 'error'}
          onClickOuterDialog={() => openCloseDeleteError[1](true)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              openCloseDeleteError[1](false)
              if (error?.code === 403 || error?.message === "you're not allowed to access") {
                props?.router?.replace("/404")
              }
            }
          }}
        />
        :
        <ConfirmationDialog
          disableOuterClick
          open={openCloseDeleteError[0]}
          title={error?.errorDetail?.title || error?.message || 'Error'}
          message={error?.errorDetail?.message || ""}
          variant={error?.severity || 'error'}
          onClickOuterDialog={() => openCloseDeleteError[1](true)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              openCloseDeleteError[1](false)
              if (error?.code === 403 || error?.message === "you're not allowed to access") {
                props?.router?.replace("/404")
              }
            }
          }}
        />
      }
      <ConfirmationDialog
        disableOuterClick
        variant={'success'}
        title={'Organisasi berhasil dihapus!'}
        open={openCloseDeleteSuccess[0]}
        onClickOuterDialog={() => openCloseDeleteSuccess[1](true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => {
            openCloseDeleteSuccess[1](false)
            props.router.push(routes.organizations)
          }
        }}
      />
    </>
  )
}

const OrganizationScreen: React.FC<ComponentProps> = props => {
  const classes = useStyles()
  const q = props.router.query as {id: string}
  const organizationDetail = useSelector((state: RootState) => state.ePlantation.organization.organizationDetail.data)
  const totalEmployee = `Karyawan Umum: ${(organizationDetail?.totalUser?.userNonDivision)} \nKaryawan Divisi: ${(organizationDetail?.totalUser?.userDivision)}`
  const listOrgUser = props?.db?.ePlantation?.organization?.organizationsList?.data
  const isSuperAdmin = props?.db?.user?.currentUser?.data?.role?.isSuperAdmin

  function filterManage(organizationId: string) {
    const data = listOrgUser?.find(r => r?.id === organizationId)?.id
    if (data) {
      return true
    }
    return false
  }

  const orgId = organizationDetail?.id || q?.id
  const localRoleModules = localStorage.getItem('roleModules')
  let roleModules
  if (localRoleModules) {
    roleModules = JSON.parse(localRoleModules)
  } else {
    roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  }
  const access = {
    master: {
      organizationManage: useAccessValue(roleModules, Access.ORGANIZATION_MANAGE),
    },
  }

  return (
    <>
      <Paper className={'mx-0 my-10 p-8'} elevation={0} sx={{backgroundColor: '#f0f0f0', margin: 0}}>
        <div className={'flex-col md:flex-row flex'}>
          <Typography variant={'h3'} component={'h2'}>{organizationDetail?.name || '-'}</Typography>
          <div className={'flex-grow'} />
          {/* {access?.master?.organizationManage && filterManage(orgId) && isSuperAdmin ? */}
          {isSuperAdmin ?
            <>
              <Button size="small" variant="outlined" className={classes.buttonChangeHeader}>
                <EditOrganizationButton
                  data={props.db.ePlantation.organization?.organizationDetail?.data}
                  {...props}
                  router={props.router}
                />
              </Button>
              <Box mr={1} />
              <DeleteOrganizationButton {...props} />
            </>
            :
            <></>
          }
        </div>
        <Grid container spacing={0} mt={2}>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <OrganisasiNameIcon
                  style={{
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <div>
                <Typography variant="subtitle1" fontWeight={'bold'}>Alamat Organisasi</Typography>
                <Typography variant="subtitle2" fontStyle={'italic'}>{organizationDetail?.address || '-'}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <CallMissedIcon
                  style={{
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <div>
                <Typography variant="subtitle1" fontWeight={'bold'}>Nomor Telepon</Typography>
                <Typography variant="subtitle2" fontStyle={'italic'}>{organizationDetail?.phone || '-'}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <PersonIcon
                  style={{
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <div>
                <Typography variant="subtitle1" fontWeight={'bold'}>Manajer Estate</Typography>
                <Typography variant="subtitle2" fontStyle={'italic'}>{organizationDetail?.manajerEstate === null ? '-' : organizationDetail?.manajerEstate?.name}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <PinkUserIcon
                  style={{
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <div>
                <Typography variant="subtitle1" fontWeight={'bold'}>Jumlah Karyawan</Typography>
                <BootstrapTooltip
                  title={<span style={{whiteSpace: 'pre-line'}}>{totalEmployee}</span>}
                  placement="right-start" arrow>
                  <Typography variant='subtitle2' fontStyle={'italic'}>{organizationDetail?.totalUser?.allUser}</Typography>
                </BootstrapTooltip>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <GreenDivisionIcon
                  style={{
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <div>
                <Typography variant='subtitle1' fontWeight={'bold'}>Jumlah Divisi</Typography>
                <Typography variant="subtitle2" fontStyle={'italic'}>{organizationDetail?.divisions === undefined ? ` buah` : `${organizationDetail?.divisions} buah`}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <AreaPurpleIcon
                  style={{
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <div>
                <Typography variant="subtitle1" fontWeight={'bold'}>Luas Organisasi</Typography>
                <Typography variant="subtitle2" fontStyle="italic">{organizationDetail?.organizationArea === undefined ? `-` : `${organizationDetail?.organizationArea} Ha`}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <AreaPurpleIcon
                  style={{
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <div>
                <Typography variant='subtitle1' fontWeight={'bold'}>Luas Terpakai</Typography>
                <Typography variant="subtitle2" fontStyle={'italic'}>{(organizationDetail?.usedArea === undefined || organizationDetail?.usedArea === null) ? `-` : `${organizationDetail?.usedArea} Ha`}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <AreaPurpleIcon
                  style={{
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <div>
                <Typography variant='subtitle1' fontWeight={'bold'}>Luas Tidak Terpakai</Typography>
                <Typography variant='subtitle2' fontStyle={'italic'}>{(organizationDetail?.unusedArea === undefined || organizationDetail?.unusedArea === null) ? `-` : `${organizationDetail?.unusedArea} Ha`}</Typography>
              </div>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </>
  )
}

const OrganizationDivisionScreen: React.FC<ComponentProps> = props => {
  const [state, updateContext] = React.useState<TableState<DivisionType, Partial<DivisionPagingParams>>>({refreshKey: 0})
  const q = props.router.query as {id: string}
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      organizationRead: useAccessValue(roleModules, Access.ORGANIZATION_READ),
      divisionRead: useAccessValue(roleModules, Access.DIVISION_READ),
    },
  }
  useEffect(() => {
    if ((access?.master?.organizationRead === false) && (access?.master?.divisionRead === false)) {
      props?.router?.replace("/404")
    }
  }, [access?.master?.organizationRead, access?.master?.divisionRead === false])

  useEffect(() => {
    props?.dispatch?.ePlantation?.organization?.getOrganizationList({})
    return () => {
      updateContext({refreshKey: 0})
    }
  }, [])
  return (
    access?.master?.organizationRead ?
      <Container maxWidth={false}>
        <DivisionTableContext.Provider value={{state, updateContext}}>
          <OrganizationScreen {...props} />
        </DivisionTableContext.Provider>
        {(access?.master?.divisionRead && q.id) &&
          < DivisionScreen {...props} title={'Divisi Terkait'} organization={q?.id} isDetailOrg={true} />
        }
      </Container>
      :
      <></>
  )
}

export default OrganizationDivisionScreen