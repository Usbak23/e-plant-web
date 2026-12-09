import { ComponentProps } from '@app/model/ComponentProps'
import React, { ChangeEvent, MouseEvent, useContext, useEffect } from 'react'
import { createQueryTable, TableState, useRefreshTable } from '@domain/utils/hooks/material-table'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import SearchBox, { AdvancedSearch } from '@components/search-box'
import CheckIcon from '@mui/icons-material/Check'
import PopoverIconButton from '@components/popover-icon-button'
import { LoadingButton } from '@mui/lab'
import ConfirmationDialog from '@components/confirmation-dialog'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import { HTTPErrorType } from '@app/model/ResponseType'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import Table from '@components/table'
import TableCard from '@components/table-card'
import TableCardRow from '@components/table-card-row'
import Link from '@components/link'
import routes from '@presentation/Routes'
import RoleTableContext, { RoleTableContextType } from '@presentation/screens/app/master/roles/context'
import { RolePagingParams, RoleType } from '@app/model/Role'
import { getRolePaging } from '@domain/redux/user/role/actions'
import CreateOrEditRoleDialog from '@presentation/screens/app/master/roles/_components/create-or-edit-dialog'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const CreateRoleButton: React.FC<ComponentProps> = props => {
  const openCloseState = React.useState(false)
  const refreshTable = useRefreshTable(RoleTableContext)
  const [open, setOpenDialog] = openCloseState
  return (
    <>
      <Button onClick={() => setOpenDialog(true)} className={'whitespace-nowrap px-12'}>
        Tambah Peran
      </Button>
      <CreateOrEditRoleDialog openCloseState={[open, setOpenDialog]} {...props} callback={refreshTable} />
    </>
  )
}

const ExportRolesCsvButton: React.FC<ComponentProps> = props => {
  const { data, loading, error } = props.db.user.role.exportCsvStatus
  const [openError, setError] = React.useState(false)
  const handleClick = async () => {
    try {
      await props.dispatch.user.role.exportRolesCsv({}).unwrap()
    } catch (e) {
      setError(true)
    }
  }
  useEffect(() => {
    return () => {
      props.dispatch.user.role.clearStateExportRolesCsv()
    }
  }, [])
  return (
    <>
      <LoadingButton loading={loading} disabled={loading} onClick={handleClick} className={'whitespace-nowrap px-7'}>Export .csv</LoadingButton>
      <ConfirmationDialog
        open={openError}
        title={error?.message || 'Error'}
        variant={error?.severity || 'error'}
        onClickOuterDialog={() => setError(false)}
      />
    </>
  )
}

const SortingButton: React.FC<ComponentProps> = props => {
  const context = useContext<RoleTableContextType>(RoleTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{ color: 'inherit' }}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({ anchorEl, setAnchorEl, handleClose }) => {
        const handleClickItem = (sort: RolePagingParams['sort']) => {
          context.updateContext({
            ...context.state,
            refreshKey: context.state.refreshKey + 1,
            params: {
              ...context.state?.params,
              sort: sort,
            }
          })
          handleClose()
        }
        return (
          <div>
            <div className={'text-center mb-2 '}>
              <Typography className={'font-bold'}>Urutkan</Typography>
            </div>
            <div>
              <MenuItem
                onClick={() => handleClickItem('name:asc')}
                sx={{
                  backgroundColor: selected === 'name:asc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'name:asc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Nama Peran A-Z</Typography>
                {selected === 'name:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('name:desc')}
                sx={{
                  backgroundColor: selected === 'name:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'name:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Nama Peran Z-A</Typography>
                {selected === 'name:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('createdAt:desc')}
                sx={{
                  backgroundColor: selected === 'createdAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'createdAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Terakhir Dibuat</Typography>
                {selected === 'createdAt:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('updatedAt:desc')}
                sx={{
                  backgroundColor: selected === 'updatedAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'updatedAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Terakhir Diubah</Typography>
                {selected === 'updatedAt:desc' ? CheckList : null}
              </MenuItem>
            </div>
          </div>
        )
      }}
    </PopoverIconButton>
  )
}

const SearchRoles: React.FC<ComponentProps> = props => {
  const context = useContext<RoleTableContextType>(RoleTableContext)
  const refreshTable = useRefreshTable(RoleTableContext)
  const [activeLabel, setActiveLabel] = React.useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    { label: 'Nama Peran', value: null },
    { label: 'Nama Organisasi', value: null },
    { label: 'Izin Akses', value: null }
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        name: (activeLabel === 'Nama Peran') || (activeLabel === '') ? event.target.value : '',
        organizationName: activeLabel === 'Nama Organisasi' ? event.target.value : '',
        moduleAccess: activeLabel === 'Izin Akses' ? event.target.value : '',
      }
    })
  }

  const handleSearch = (event: MouseEvent<HTMLButtonElement>) => {
    refreshTable()
  }

  React.useEffect(() => {
    setAdvancedSearches((prevs) => prevs.map((prev) => {
      if (prev.label === activeLabel) {
        return { ...prev, value: '' }
      }
      return prev
    }))
  }, [activeLabel])

  React.useEffect(() => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        name: advancedSearches.find((advanced) => advanced.label === 'Nama Peran')?.value!,
        organizationName: advancedSearches.find((advanced) => advanced.label === 'Nama Organisasi')?.value!,
        moduleAccess: advancedSearches.find((advanced) => advanced.label === 'Izin Akses')?.value!,
      }
    })
  }, [
    advancedSearches.find((advanced) => advanced.label === 'Nama Peran')?.value,
    advancedSearches.find((advanced) => advanced.label === 'Nama Organisasi')?.value,
    advancedSearches.find((advanced) => advanced.label === 'Izin Akses')?.value
  ])

  return (
    <SearchBox
      onInputChange={handleChange}
      onClickSearch={handleSearch}
      activeLabel={activeLabel}
      advancedSearches={advancedSearches}
      onHitEnter={(event) => {
        // @ts-ignore
        const value = event?.target?.value

        // default search
        if (activeLabel === '') {
          setAdvancedSearches((prevs) => prevs.map(advanced => {
            if (advanced.label === 'Nama Peran') {
              return {
                ...advanced,
                value,
              }
            }
            return advanced
          }))
        }

        // advanced search
        setAdvancedSearches((prevs) => prevs.map(advanced => {
          if (advanced.label === activeLabel) {
            return {
              ...advanced,
              value,
            }
          }
          return advanced
        }))
      }}
      onChangeLabel={(label) => setActiveLabel(label)}
      onClickDeleteChip={(current) => {
        setAdvancedSearches((searches) => searches.map((search) => {
          if (search.label === current.label) {
            return {
              ...search,
              value: null
            }
          }
          return search
        }))
        setActiveLabel('')
        setTimeout(refreshTable, 200)
      }}
    />
  )
}

const RoleToolbar: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      roleManage: useAccessValue(roleModules, Access.ROLE_MANAGE),
    },
  }

  const isSuperAdmin = props?.db?.user?.currentUser?.data?.role?.isSuperAdmin

  return (
    <Box className={'my-4 flex flex-col md:flex-row items-start md:items-center'}>
      <Typography variant={'h1'}>Peran</Typography>
      <Box mr={15} />
      <SearchRoles {...props} />
      <Box mr={1} />
      <SortingButton {...props} />
      {access?.master?.roleManage && isSuperAdmin &&
        <>
          <Box mr={1} />
          <CreateRoleButton {...props} />
        </>
      }
    </Box>
  )
}

const DeleteRoleButton: React.FC<ComponentProps & {
  data: RoleType,
  openCloseError: [boolean, (data: boolean) => void],
  openCloseSuccess: [boolean, (data: boolean) => void],
}> = ({ dispatch, data, ...props }) => {
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    dispatch.user.role.clearStateDeleteRole()
  }
  const handleDelete = async () => {
    try {
      await dispatch.user.role.deleteRole({ id: data.id }).unwrap()
      props.openCloseSuccess[1](true)
    } catch (e) {
      setDialogError(true)
    }
  }
  return (
    <div>
      <IconButton onClick={() => setOpenDialog(true)}>
        <DeleteOutlineOutlinedIcon />
      </IconButton>
      <ConfirmationDialog
        disableOuterClick
        variant={'error'}
        open={open}
        title={`Anda yakin ingin menghapus Peran?`}
        message={`Menghapus peran akan menghapus data di dalamnya dan tidak dapat dikembalikan.`}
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
    </div>
  )
}

const RolesTable: React.FC<ComponentProps> = ({ router, ...props }) => {
  const statusNetwork = networkStatus()

  const context = useContext<RoleTableContextType>(RoleTableContext)
  const refreshTable = useRefreshTable(RoleTableContext)
  const openCloseEditDialogState = React.useState(false)
  const [dialogEdit, setDialogEdit] = openCloseEditDialogState
  const [roleDetail, setRoleDetail] = React.useState<RoleType | null>(null)
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  const errorDetail = props.db.user.role.roleDetail?.error
  const loadingDetail = props.db.user.role.roleDetail?.loading
  const isSuperAdmin = props?.db?.user?.currentUser?.data?.role?.isSuperAdmin

  const query = createQueryTable<RoleType, RolePagingParams>({
    page: context.state.params?.page || 0,
    limit: context.state.params?.limit || 10,
    name: context.state.params?.name,
    sort: context.state.params?.sort || `createdAt:${'desc'}`,
    organization: context.state.params?.organization,
    organizationName: context.state.params?.organizationName,
    moduleAccess: context.state.params?.moduleAccess,
  }, getRolePaging)
  const error = props.db.user.role.deleteStatus?.error as HTTPErrorType

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      roleManage: useAccessValue(roleModules, Access.ROLE_MANAGE),
    },
  }
  function getAccess(id: string) {
    if (isSuperAdmin) {
      if ((id === '4589a83a-8b50-4c44-b2d6-43fc9f8624b9') || (id === '72bc1a05-f8df-4dba-bd36-3fcaf93169b4')) {
        return false
      } else if (access?.master?.roleManage) {
        return true
      }
    } else {
      return false
    }
  }

  React.useEffect(() => {
    return () => {
      setDialogEdit(false)
      setRoleDetail(null)
    }
  }, [])
  //72bc1a05-f8df-4dba-bd36-3fcaf93169b4
  return (
    <>
      <Table
        Context={RoleTableContext}
        data={query}
        columns={[
          {
            render(row: RoleType) {
              // console.log('Role data:', row);
              // console.log('Grade value:', row?.grade);
              return (
                <TableCard>
                  <TableCardRow col={3}>
                    <Typography variant={'subtitle2'}>Nama Peran</Typography>
                    <Link href={routes.roles + `/${row.id}`} className={'font-semibold no-underline'} color={'#F0B10D'}>{row?.name || '-'}</Link>
                  </TableCardRow>
                  <TableCardRow col={3}>
                    <Typography variant={'subtitle2'}>Nama Organisasi</Typography>
                    <Link href={routes.organizations + `/${row.organization?.id}`} className={'font-semibold no-underline'}>{row?.organization?.name || '-'}</Link>
                  </TableCardRow>
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>Grade</Typography>
                    <Typography>Grade {row?.grade || 'N/A'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={access?.master?.roleManage ? 3 : 4}>
                    <Typography variant={'subtitle2'}>Izin Akses</Typography>
                    <Typography>{row?.modules}</Typography>
                  </TableCardRow>
                  {getAccess(row?.id) &&
                    <TableCardRow col={1}>
                      <div className={'flex'}>
                        <div className={'flex-grow'} />
                        <IconButton onClick={async () => {
                          try {
                            const axr = await props.dispatch.user.role.getRoleDetail({ id: row.id }).unwrap()
                            const roleDetail = axr.data?.response
                            setRoleDetail(roleDetail)
                            setDialogEdit(true)
                          } catch (e) { }
                        }}>
                          <CreateOutlinedIcon />
                        </IconButton>
                        <DeleteRoleButton {...props} router={router} data={row} openCloseError={openCloseDeleteError} openCloseSuccess={openCloseDeleteSuccess} />
                      </div>
                    </TableCardRow>
                  }
                </TableCard>
              )
            }
          }
        ]}
      />
      {access?.master?.roleManage &&
        <CreateOrEditRoleDialog
          {...props}
          router={router}
          callback={() => {
            refreshTable()
          }}
          openCloseState={openCloseEditDialogState}
          initEditValue={roleDetail!}
          isEdit
        />
      }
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
              onClick: () => openCloseDeleteError[1](false)
            }}
          />
          :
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
                  router?.replace("/404")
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
          onClick: () => {
            refreshTable()
            openCloseDeleteSuccess[1](false)
          }
        }}
      />
    </>
  )
}

const RolesScreen: React.FC<ComponentProps> = props => {
  const [state, updateContext] = React.useState<TableState<RoleType, Partial<RolePagingParams>>>({ refreshKey: 0 })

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

  /**
   * Perform clean up after using context
   */
  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])
  return (
    access?.master?.roleRead ?
      <RoleTableContext.Provider value={{ state, updateContext }}>
        <Container maxWidth={false}>
          <RoleToolbar {...props} />
          <RolesTable {...props} />
        </Container>
      </RoleTableContext.Provider>
      :
      <></>
  )
}

export default RolesScreen