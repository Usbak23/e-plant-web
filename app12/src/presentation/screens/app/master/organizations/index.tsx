import { ComponentProps } from '@app/model/ComponentProps'
import { OrganizationPagingParams, OrganizationType } from '@app/model/Organization'
import { HTTPErrorType } from '@app/model/ResponseType'
import TableCard from '@app/presentation/components/table-card'
import TableCardRow from '@app/presentation/components/table-card-row'
import ConfirmationDialog from '@components/confirmation-dialog'
import LoadingButton from '@mui/lab/LoadingButton';
import Link from '@components/link'
import Table from '@components/table'
import { createQueryTable, TableState, useRefreshTable } from '@domain/utils/hooks/material-table'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import MenuItem from '@mui/material/MenuItem'
import routes from '@presentation/Routes'
import OrganizationTableContext, { OrganizationTableContextType } from '@presentation/screens/app/master/organizations/context'
import CreateOrEditOrganizationDialog
  from '@presentation/screens/app/master/organizations/_components/create-or-edit-dialog'
import React, { ChangeEvent, MouseEvent, useContext, useEffect } from 'react'
import { getOrganizationPaging } from '@domain/redux/e-plantation/organization/actions'
import SearchBox, { AdvancedSearch } from '@components/search-box'
import CheckIcon from '@mui/icons-material/Check'
import PopoverIconButton from '@components/popover-icon-button'
import Typography from '@mui/material/Typography'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const CreateOrganizationButton: React.FC<ComponentProps> = props => {
  const openCloseState = React.useState(false)
  //@ts-ignore
  const refreshTable = useRefreshTable(OrganizationTableContext)
  const [open, setOpenDialog] = openCloseState
  return (
    <>
      <Button onClick={() => setOpenDialog(true)} className={'whitespace-nowrap px-14'}>
        Tambah Organisasi
      </Button>
      {open === true &&
        <CreateOrEditOrganizationDialog
          {...props}
          openCloseState={openCloseState}
          callback={refreshTable}
        />
      }
    </>
  )
}

const ExportOrganizationsCsvButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const { data, loading, error } = props.db.ePlantation.organization.exportCsvStatus
  const dataListOrganization = props.db.ePlantation.organization.organizationsPaging.data
  const [openError, setError] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const handleClick = async () => {
    try {
      await props.dispatch.ePlantation.organization.exportOrganizationsCsv({}).unwrap()
      setOpen(false)
    } catch (e) {
      setOpen(false)
      setError(true)
    }
  }
  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.organization.clearStateExportOrganizationsCsv()
    }
  }, [])
  return (
    <>
      <LoadingButton loading={loading}
        onClick={() => setOpen(true)}
        className={'whitespace-nowrap px-10'}
        variant={'contained'}
        disabled={dataListOrganization?.docs?.length === 0}
      >Export .csv</LoadingButton>
      
      <ConfirmationDialog
        open={open}
        title={'Anda yakin akan mengekspor data Organisasi?'}
        message={'Data Organisasi akan diekspor dalam format.csv'}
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

const SearchOrganization: React.FC<ComponentProps> = props => {
  const context = useContext<OrganizationTableContextType>(OrganizationTableContext)
  const refreshTable = useRefreshTable(OrganizationTableContext)
  const [activeLabel, setActiveLabel] = React.useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    { label: 'Nama Organisasi', value: null },
    { label: 'Kota/Kabupaten', value: null }
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        name: (activeLabel === 'Nama Organisasi') || (activeLabel === '') ? event.target.value : '',
        district: activeLabel === 'Kota/Kabupaten' ? event.target.value : '',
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
    const nameValue = advancedSearches.find((advanced) => advanced.label === 'Nama Organisasi')?.value!;
    const districtValue = advancedSearches.find((advanced) => advanced.label === 'Kota/Kabupaten')?.value!;
    
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        name: nameValue,
        district: districtValue,
      }
    })
  }, [
    advancedSearches.find((advanced) => advanced.label === 'Nama Organisasi')?.value,
    advancedSearches.find((advanced) => advanced.label === 'Kota/Kabupaten')?.value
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

const SortingButton: React.FC<ComponentProps> = props => {
  const context = useContext<OrganizationTableContextType>(OrganizationTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{ color: 'inherit' }}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({ anchorEl, setAnchorEl, handleClose }) => {
        const handleClickItem = (sort: OrganizationPagingParams['sort']) => {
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
                <Typography sx={{ color: 'inherit' }}>Nama Organisasi A-Z</Typography>
                {selected === 'name:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('name:desc')}
                sx={{
                  backgroundColor: selected === 'name:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'name:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Nama Organisasi Z-A</Typography>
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

const DeleteOrganizationButton: React.FC<ComponentProps & {
  data: OrganizationType,
  openCloseError: [boolean, (data: boolean) => void],
  openCloseSuccess: [boolean, (data: boolean) => void],
}> = ({ dispatch, data, ...props }) => {
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = props.openCloseError

  const handleClose = () => {
    setOpenDialog(false)
    dispatch.ePlantation.organization.clearStateDeleteOrganization()
  }
  const handleDelete = async () => {
    try {
      await dispatch.ePlantation.organization.deleteOrganization({ id: data?.id! }).unwrap()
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
        title={'Anda yakin ingin menghapus Organisasi?'}
        message={'Menghapus organisasi akan menghapus data di dalamnya dan tidak dapat dikembalikan.'}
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

const OrganizationsToolbar: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      organizationManage: useAccessValue(roleModules, Access.ORGANIZATION_MANAGE),
    },
  }
  const isSuperAdmin = props?.db?.user?.currentUser?.data?.role?.isSuperAdmin

  return (
    <Box className={'my-4 flex flex-col md:flex-row items-start md:items-center'}>
      <Typography variant={'h1'}>Organisasi</Typography>
      <Box mr={15} />
      <SearchOrganization {...props} />
      <Box mr={1} />
      <SortingButton {...props} />
      <Box mr={1} />
      <ExportOrganizationsCsvButton {...props} />
      {access?.master?.organizationManage && isSuperAdmin &&
        <>
          <Box mr={1} />
          <CreateOrganizationButton {...props} />
        </>
      }
    </Box>
  )
}

const OrganizationTable: React.FC<ComponentProps> = ({ router, ...props }) => {
  const statusNetwork = networkStatus()

  let roleModules
  const context = useContext<OrganizationTableContextType>(OrganizationTableContext)
  const refreshTable = useRefreshTable(OrganizationTableContext)
  const localRoleModules = localStorage.getItem('roleModules')
  const query = createQueryTable<OrganizationType, OrganizationPagingParams>({
    page: context.state.params?.page || 0,
    limit: context.state.params?.limit || 10,
    name: context.state.params?.name,
    district: context.state.params?.district,
    sort: context.state.params?.sort || `createdAt:${'desc'}`,
  }, getOrganizationPaging)
  const error = props.db.ePlantation.organization.deleteStatus?.error as HTTPErrorType
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  const [openEdit, setOpenEdit] = React.useState(false)
  const [selectedEditRow, setSelectedEditRow] = React.useState<OrganizationType | null>(null)
  const listOrgUser = props?.db?.ePlantation?.organization?.organizationsList?.data
  const isSuperAdmin = props?.db?.user?.currentUser?.data?.role?.isSuperAdmin
  function filterManage(organizationId: string) {
    const data = listOrgUser?.find(r => r?.id === organizationId)?.id
    if (data) {
      return true
    }
    return false
  }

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
  function getAccess(id: string) {
    if (isSuperAdmin) {
      //id sagprodorstg || id sagdev
      if ((id === 'bce5c5b8-c685-4a9a-ac80-7bb5af31a31d') || (id === 'ef70442e-a865-4266-97b5-375187d73acc')) {
        return false
      } else {
        return true
      }
    } else {
      return false
    }
  }
  async function getListOrg() {
    await props?.dispatch?.ePlantation?.organization?.getOrganizationList({}).unwrap()
  }
  useEffect(() => {
    getListOrg()
  }, [])
  return (
    <>
      <Table
        Context={OrganizationTableContext}
        data={query}
        columns={[
          {
            render(row: OrganizationType) {
              return (
                <TableCard>
                  <TableCardRow col={access?.master?.organizationManage === false ? 4 : 3}>
                    <Typography variant={'subtitle2'}>Nama Organisasi</Typography>
                    <Link href={routes.organizations + `/${row.id}`} className={'font-semibold no-underline'} color={'#F0B10D'}>{row?.name || '-'}</Link>
                  </TableCardRow>
                  <TableCardRow col={3}>
                    <Typography variant={'subtitle2'}>Kota/Kabupaten</Typography>
                    <Typography className={'font-semibold'}>{row?.district?.name || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>Jumlah Divisi</Typography>
                    <Typography className={'font-semibold'}>{row?.divisions?.length || 0}</Typography>
                  </TableCardRow>
                  <TableCardRow col={1.5}>
                    <Typography variant={'subtitle2'}>Luas Organisasi</Typography>
                    <Typography className={'font-semibold'}>{row?.organizationArea || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={1.5}>
                    <Typography variant={'subtitle2'}>Jumlah Karyawan</Typography>
                    <Typography className={'font-semibold'}>{row?.totalUser || '-'}</Typography>
                  </TableCardRow>
                  {/* {access?.master?.organizationManage && filterManage(row?.id) && isSuperAdmin ? */}
                  {getAccess(row?.id) ?
                    <TableCardRow col={1}>
                      <div className={'flex'}>
                        <div className={'flex-grow'} />
                        <IconButton
                          onClick={() => {
                            setOpenEdit(true)
                            setSelectedEditRow(row)
                          }}
                        >
                          <CreateOutlinedIcon />
                        </IconButton>
                        <DeleteOrganizationButton
                          {...props}
                          router={router}
                          data={row}
                          openCloseError={openCloseDeleteError}
                          openCloseSuccess={openCloseDeleteSuccess}
                        />
                      </div>
                    </TableCardRow>
                    :
                    <TableCardRow col={1} />
                  }
                </TableCard>
              )
            }
          }
        ]}
      />
      {(access?.master?.organizationManage || isSuperAdmin) && (openEdit === true) &&
        <CreateOrEditOrganizationDialog
          {...props}
          router={router}
          openCloseState={[openEdit, setOpenEdit]}
          isEdit={true}
          initEditValue={selectedEditRow!}
          callback={() => {
            refreshTable()
            setSelectedEditRow(null)
          }}
        />
      }
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          disableOuterClick
          variant={error?.severity || 'error'}
          open={openCloseDeleteError[0]}
          title={'Periksa internet atau server anda'}
          message={error?.errorDetail?.message || ''}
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
        :
        <ConfirmationDialog
          disableOuterClick
          variant={error?.severity}
          open={openCloseDeleteError[0]}
          title={error?.errorDetail?.title || error?.message || 'Error'}
          message={error?.errorDetail?.message || ''}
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
        title={'Organisasi berhasil dihapus!'}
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

const OrganizationsScreen: React.FC<ComponentProps> = props => {
  const [state, updateContext] = React.useState<TableState<OrganizationType, Partial<OrganizationPagingParams>>>({ refreshKey: 0 })
  let localRoleModules
  let roleModules

  /**
 * Perform clean up after using context
 */
  useEffect(() => {
    props?.dispatch?.ePlantation?.organization?.getOrganizationList({})
    localRoleModules = localStorage.getItem('roleModules')
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])

  if (localRoleModules) {
    roleModules = JSON.parse(localRoleModules)
  } else {
    roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  }
  const access = {
    master: {
      organizationRead: useAccessValue(roleModules, Access.ORGANIZATION_READ),
    },
  }
  useEffect(() => {
    if (access?.master?.organizationRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.master?.organizationRead])


  return (
    access?.master?.organizationRead ?
      <Container maxWidth={false}>
        <OrganizationTableContext.Provider value={{ state, updateContext }}>
          <OrganizationsToolbar {...props} />
          <OrganizationTable {...props} />
        </OrganizationTableContext.Provider>
      </Container>
      :
      <></>
  )
}

export default OrganizationsScreen

