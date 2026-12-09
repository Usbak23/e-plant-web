import React, { useEffect } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@components/button'
import CreateOrEditRoleDialog from '@presentation/screens/app/master/roles/_components/create-or-edit-dialog'
import ConfirmationDialog from '@components/confirmation-dialog'
import Grid from '@mui/material/Grid'
import { HTTPErrorType } from '@app/model/ResponseType'
import routes from '@presentation/Routes'
import { AppsAddIcon, TheBuildingIcon } from '@components/icons'
import { IconButton } from '@mui/material'
import { RolePagingParams, RoleType } from '@app/model/Role'
import AccessList from '@presentation/screens/app/master/roles/role/AccessList'
import { TableState } from '@domain/utils/hooks/material-table'
import RoleTableContext, { RoleTableContextType } from '@presentation/screens/app/master/roles/context'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const DeleteButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  const query = props.router.query as { id: string }
  const error = props.db.user.role.deleteStatus?.error as HTTPErrorType
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = openCloseDeleteError
  const handleClose = () => {
    setOpenDialog(false)
    props.dispatch.user.role.clearStateDeleteRole()
  }
  const handleDelete = async () => {
    try {
      await props.dispatch.user.role.deleteRole({ id: query.id }).unwrap()
      openCloseDeleteSuccess[1](true)
      setOpenDialog(false)
    } catch (e) {
      setOpenDialog(false)
      openCloseDeleteError[1](true)
    }
  }
  return (
    <>
      <Button color={'error'} onClick={() => setOpenDialog(true)}>Hapus</Button>
      <ConfirmationDialog
        disableOuterClick
        open={open}
        title={`Anda yakin ingin menghapus Peran?`}
        message={`Menghapus peran akan menghapus data di dalamnya dan tidak dapat dikembalikan.`}
        variant={'error'}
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
      {
        statusNetwork === 'Offline' || error?.code === "409" ?
          <ConfirmationDialog
            disableOuterClick
            variant={'error'}
            open={openCloseDeleteError[0]}
            title={statusNetwork === 'Offline' ? 'Periksa internet atau server anda' : 'Anda tidak dapat menghapus Peran!'}
            message={statusNetwork === 'Offline' ? 'Periksa internet atau server anda' : 'Peran mempunyai Karyawan di dalamnya, hapus seluruh Karyawan untuk melanjutkan.'}
            onClickOuterDialog={() => openCloseDeleteError[1](true)}
            primaryButtonProps={{
              label: 'Ok',
              onClick: () => {
                openCloseDeleteError[1](false)
              }
            }}
          /> :
          <ConfirmationDialog
            disableOuterClick
            variant={error?.severity}
            open={openCloseDeleteError[0]}
            title={error?.message || 'Error'}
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
        open={openCloseDeleteSuccess[0]}
        title={'Peran berhasil dihapus!'}
        onClickOuterDialog={() => openCloseDeleteSuccess[1](true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: async () => {
            openCloseDeleteSuccess[1](false)
            await props.router.push(routes.roles)
          }
        }}
      />
    </>
  )
}

const Jumbotron: React.FC<ComponentProps> = props => {
  const [open, setOpen] = React.useState(false)
  const detail = props.db.user.role.roleDetail?.data as RoleType
  const query = props.router.query as { id: string }
  const isSuperAdmin = props?.db?.user?.currentUser?.data?.role?.isSuperAdmin

  const callback = () => {
    props.dispatch.user.role.getRoleDetail({ id: query.id })
  }
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      roleManage: useAccessValue(roleModules, Access.ROLE_MANAGE),
    },
  }

  return (
    <Box
      sx={{
        backgroundColor: '#f0f0f0',
        padding: 4,
        borderRadius: '15px',
        display: 'flex',
        flexDirection: 'column',
      }}
      className={'mb-6'}
    >
      <div className={'flex mb-4'}>
        <Typography variant={'h3'} component={'h2'}>{detail?.name}</Typography>
        <div className={'flex-grow'} />
        {access?.master?.roleManage && (isSuperAdmin
          // || detail?.name!=="IT HO"
        ) &&
          <div className={'flex'}>
            <Button variant={'outlined'} className={'mr-3'} onClick={() => setOpen(true)}>Ubah</Button>
            <DeleteButton {...props} />
          </div>
        }
      </div>
      <Grid container spacing={0}>
        <Grid item xs={12} md={3} className={'flex'}>
          <div className={'mr-4'}>
            <IconButton
              disableRipple
              style={{
                backgroundColor: '#72a5d8',
                color: '#fff',
                borderRadius: '8px',
              }}
            >
              <TheBuildingIcon />
            </IconButton>
          </div>
          <div>
            <Typography>Organisasi</Typography>
            <Typography variant={'subtitle2'} className={'italic'}>{detail?.organization?.name || '-'}</Typography>
          </div>
        </Grid>
        <Grid item xs={12} md={3} className={'flex'}>
          <div className={'mr-4'}>
            <IconButton
              disableRipple
              style={{
                backgroundColor: '#f4b085',
                color: '#fff',
                borderRadius: '8px',
              }}
            >
              <AppsAddIcon />
            </IconButton>
          </div>
          <div>
            <Typography>Kategori</Typography>
            <Typography variant={'subtitle2'} className={'italic'}>{(detail?.roleCategory)?.reduce(
              (prev, current) => prev ? prev + ', ' + current : current, ''
            )}</Typography>
          </div>
        </Grid>
      </Grid>
      {access?.master?.roleManage &&
        <CreateOrEditRoleDialog
          {...props}
          openCloseState={[open, setOpen]}
          initEditValue={detail!}
          callback={callback}
          isEdit
        />
      }
    </Box>
  )
}

const RoleScreen: React.FC<ComponentProps> = props => {
  const router = props.router
  const query = router.query as { id: string }

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      roleRead: useAccessValue(roleModules, Access.ROLE_READ),
    },
  }
  useEffect(() => {
    if (access?.master?.roleRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.master?.roleRead])

  useEffect(() => {
    if (query?.id) {
      props.dispatch.user.role.getRoleDetail({ id: query.id })
    }
  }, [query])
  return (
    <Container maxWidth={false}>
      <Jumbotron {...props} />
      <AccessList {...props} />
    </Container>
  )
}

export default RoleScreen