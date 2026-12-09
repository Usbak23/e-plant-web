import { ComponentProps } from '@app/model/ComponentProps'
import { HTTPErrorType, RESTAPIResponse } from '@app/model/ResponseType'
import TableCard from '@app/presentation/components/table-card'
import TableCardRow from '@app/presentation/components/table-card-row'
import ConfirmationDialog from '@components/confirmation-dialog'
import { LoadingButton } from '@mui/lab'
import Link from '@components/link'
import Table from '@components/table'
import { createQueryTable, TableState, useRefreshTable } from '@domain/utils/hooks/material-table'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import Popover from '@mui/material/Popover'
import routes from '@presentation/Routes'
import RawMaterialTableContext, { RawMaterialTableContextType } from '@presentation/screens/app/master/raw-materials/context'
import React, { ChangeEvent, MouseEvent, useContext, useEffect, useState } from 'react'
import SearchBox, { AdvancedSearch } from '@components/search-box'
import CheckIcon from '@mui/icons-material/Check'
import PopoverIconButton from '@components/popover-icon-button'
import { RawMaterialPagingParams, RawMaterialType } from '@app/model/RawMaterial'
import { getRawMaterialPaging } from '@domain/redux/e-plantation/raw-material/actions'
import CreateOrEditRawMaterialDialog
  from '@presentation/screens/app/master/raw-materials/_components/create-or-edit-dialog'
import MoreVertIcon from '@mui/icons-material/MoreVert';
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import Typography from '@mui/material/Typography';
import Button from '@components/button'
import Container from '@mui/material/Container'
import IconButton from '@mui/material/IconButton'
import Box from '@mui/material/Box'
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import { AxiosResponse } from 'axios'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const CreateRawMaterialButton: React.FC<ComponentProps> = props => {
  const openCloseState = React.useState(false)
  const refreshTable = useRefreshTable(RawMaterialTableContext)
  const [open, setOpenDialog] = openCloseState
  return (
    <>
      <Button onClick={() => setOpenDialog(true)} className={'whitespace-nowrap px-10'}>
        Tambah Material
      </Button>
      <CreateOrEditRawMaterialDialog
        {...props}
        variant={'create-material'}
        openCloseState={openCloseState}
        callback={() => {
          refreshTable()
        }}
      />
    </>
  )
}

const ExportRawMaterialCsvButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const [open, setOpen] = React.useState(false)
  const { data, loading, error } = props.db.ePlantation.rawMaterial.exportStatus
  const [openError, setError] = React.useState(false)
  const context = useContext(RawMaterialTableContext)
  const createError: HTTPErrorType = props.db.ePlantation.rawMaterial.createStatus?.error
  const editError: HTTPErrorType = props.db.ePlantation.rawMaterial.updateStatus?.error

  const handleClick = async () => {
    try {
      await props.dispatch.ePlantation.rawMaterial.exportRawMaterialCsv({
        organization: context.state.params?.organization,
        name: context.state.params?.name,
        code: context.state.params?.code,
        location: context.state.params?.location,
      }).unwrap()
      props.dispatch.ePlantation.rawMaterial.clearStateExportRawMaterialCsv()
      setOpen(false)
    } catch (e) {
      setError(true)
    }
  }
  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.rawMaterial.clearStateExportRawMaterialCsv()
    }
  }, [])
  return (
    <>
      <LoadingButton
        loading={loading}
        onClick={() => setOpen(true)}
        className={'whitespace-nowrap px-7'}
        variant={'contained'}>Export .csv</LoadingButton>
      <ConfirmationDialog
        open={open}
        title={'Anda yakin akan mengekspor data Material ?'}
        message={'Data Material akan diekspor dalam format .csv'}
        onClickOuterDialog={() => setOpen(true)}
        variant={'warning'}
        primaryButtonProps={{
          label: 'Export',
          onClick: handleClick,
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: () => {
            setOpen(false)
            props.dispatch.ePlantation.rawMaterial.clearStateExportRawMaterialCsv()
          }
        }}
      />
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          open={openError}
          title={error?.message || 'Error'}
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

const SearchRawMaterial: React.FC<ComponentProps> = props => {
  const context = useContext<RawMaterialTableContextType>(RawMaterialTableContext)
  const refreshTable = useRefreshTable(RawMaterialTableContext)
  const [activeLabel, setActiveLabel] = React.useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    { label: 'Nama Material', value: null },
    { label: 'Nama Organisasi', value: null },
    { label: 'Kode', value: null },
    { label: 'Lokasi', value: null }
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        name: (activeLabel === 'Nama Material') || (activeLabel === '') ? event.target.value : '',
        organizationName: activeLabel === 'Nama Organisasi' ? event.target.value : '',
        code: activeLabel === 'Kode' ? event.target.value : '',
        location: activeLabel === 'Lokasi' ? event.target.value : '',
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
        name: advancedSearches.find((advanced) => advanced.label === 'Nama Material')?.value!,
        organizationName: advancedSearches.find((advanced) => advanced.label === 'Nama Organisasi')?.value!,
        code: advancedSearches.find((advanced) => advanced.label === 'Kode')?.value!,
        location: advancedSearches.find((advanced) => advanced.label === 'Lokasi')?.value!,
      }
    })
  }, [
    advancedSearches.find((advanced) => advanced.label === 'Nama Material')?.value,
    advancedSearches.find((advanced) => advanced.label === 'Nama Organisasi')?.value,
    advancedSearches.find((advanced) => advanced.label === 'Kode')?.value,
    advancedSearches.find((advanced) => advanced.label === 'Lokasi')?.value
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
            if (advanced.label === 'Nama Material') {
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
      }} />
  )
}

const SortingButton: React.FC<ComponentProps> = props => {
  const context = useContext<RawMaterialTableContextType>(RawMaterialTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{ color: 'inherit' }}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({ anchorEl, setAnchorEl, handleClose }) => {
        const handleClickItem = (sort: RawMaterialPagingParams['sort']) => {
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
                onClick={() => handleClickItem('isLessThanStock:desc')}
                sx={{
                  backgroundColor: selected === 'isLessThanStock:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'isLessThanStock:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Stock Minimum</Typography>
                {selected === 'isLessThanStock:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('name:asc')}
                sx={{
                  backgroundColor: selected === 'name:asc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'name:asc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Nama Material A-Z</Typography>
                {selected === 'name:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('name:desc')}
                sx={{
                  backgroundColor: selected === 'name:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'name:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Nama Material Z-A</Typography>
                {selected === 'name:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('createdAt:desc')}
                sx={{
                  backgroundColor: selected === 'createdAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'createdAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Terakhir Dibuat </Typography>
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

interface DropdownOptionsProps extends ComponentProps {
  data: RawMaterialType
  selectRow: (row: RawMaterialType | null) => void
  openDialogDelete: (open: boolean) => void
  openDialogEdit: (open: boolean) => void
  openDialogAdd: (open: boolean) => void
}
const DropdownOptions: React.FC<DropdownOptionsProps> = ({ dispatch, data, ...props }) => {
  const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(null);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
    props.selectRow(data)
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);
  const id = open ? data.id : undefined;
  return (
    <>
      <IconButton
        sx={{
          borderRadius: '4px',
          backgroundColor: data?.isLessThanStock ? '#f1b5c2' : '#f4f4f4',
        }}
        aria-describedby={id}
        onClick={handleClick}
      >
        <MoreVertIcon style={{ color: data?.isLessThanStock ? '#fff' : '#0f0f0f' }} />
      </IconButton>
      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <MenuList className={'p-2'}>
          <MenuItem onClick={async () => {
            try {
              const res: AxiosResponse<RESTAPIResponse<RawMaterialType>> = await dispatch.ePlantation.rawMaterial.getRawMaterialDetail({ id: data.id }).unwrap()
              props.selectRow(res.data?.response!)
              props.openDialogEdit(true)
            } catch (e) { }
          }}>
            <ListItemIcon>
              <CreateOutlinedIcon fontSize={'small'} />
            </ListItemIcon>
            <Typography variant={'inherit'}>Ubah</Typography>
          </MenuItem>
          <MenuItem onClick={() => props.openDialogDelete(true)}>
            <ListItemIcon>
              <DeleteOutlineOutlinedIcon fontSize={'small'} />
            </ListItemIcon>
            <Typography variant={'inherit'}>Hapus</Typography>
          </MenuItem>
          <MenuItem onClick={async () => {
            const res: AxiosResponse<RESTAPIResponse<RawMaterialType>> = await dispatch.ePlantation.rawMaterial.getRawMaterialDetail({ id: data.id }).unwrap()
            props.selectRow(res.data?.response!)
            props.openDialogAdd(true)
          }}>
            <ListItemIcon>
              <AddOutlinedIcon fontSize={'small'} />
            </ListItemIcon>
            <Typography variant={'inherit'}>Tambah Stok</Typography>
          </MenuItem>
        </MenuList>
      </Popover>
    </>
  )
}

const RawMaterialToolbar: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      materialManage: useAccessValue(roleModules, Access.MATERIAL_MANAGE),
    },
  }
  return (
    <Box className={'my-4 flex flex-col md:flex-row items-start md:items-center'}>
      <Typography variant={'h1'} className={'whitespace-nowrap'}>Material</Typography>
      <Box mr={30} />
      <SearchRawMaterial {...props} />
      <Box mr={1} />
      <SortingButton {...props} />
      <Box mr={1} />
      <Box>

        <ExportRawMaterialCsvButton {...props} />
      </Box>
      {access?.master?.materialManage &&
        <>
          <Box mr={1} />
          <Box>

            <CreateRawMaterialButton {...props} />
          </Box>
        </>
      }
    </Box>
  )
}

const RawMaterialTable: React.FC<ComponentProps> = ({ router, ...props }) => {
  const statusNetwork = networkStatus()

  const context = useContext<RawMaterialTableContextType>(RawMaterialTableContext)
  const [selectedRow, selectRow] = useState<RawMaterialType | null>(null)
  const [edit, openDialogEdit] = useState(false)
  const [del, openDialogDelete] = useState(false)
  const [add, openDialogAdd] = useState(false)
  const refreshTable = useRefreshTable(RawMaterialTableContext)
  const query = createQueryTable<RawMaterialType, RawMaterialPagingParams>({
    page: context.state.params?.page || 0,
    limit: context.state.params?.limit || 10,
    sort: context.state.params?.sort || "isLessThanStock:desc" || `createdAt:${'desc'}`,
    name: context.state.params?.name,
    organizationName: context.state.params?.organizationName,
    code: context.state.params?.code,
    location: context.state.params?.location,
  }, getRawMaterialPaging)

  const error = props.db.ePlantation.rawMaterial.deleteStatus?.error as HTTPErrorType
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  const cardHeader = () => {
    props.dispatch.ePlantation.rawMaterial.getRawMaterialDetail({ id: router.query?.id as string })
  }

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      materialManage: useAccessValue(roleModules, Access.MATERIAL_MANAGE),
    },
  }
  return (
    <>
      <Table
        Context={RawMaterialTableContext}
        data={query}
        columns={[
          {
            render(row: RawMaterialType) {
              return (
                <TableCard
                  style={{
                    backgroundColor: row?.isLessThanStock ? '#f4dee3' : '#fff',
                  }}
                >
                  {row?.isLessThanStock &&
                    (
                      <TableCardRow col={12} className={'mb-2'}>
                        <Typography
                          variant={'subtitle2'}
                          color={'#E95675'}
                        >Material telah mencapai stock minimum. Tambah material sekarang!</Typography>
                      </TableCardRow>
                    )
                  }
                  <TableCardRow col={1.75}>
                    <Typography variant={'subtitle2'}>Nama Material</Typography>
                    <Link href={routes.rawMaterials + `/${row.id}`} className={'font-semibold no-underline'} color={'#F0B10D'}>{row?.name || '-'}</Link>
                  </TableCardRow>
                  <TableCardRow col={1.75}>
                    <Typography variant={'subtitle2'}>Kategori Material</Typography>
                    <Typography className={'font-semibold'}>{row?.type || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={1.75}>
                    <Typography variant={'subtitle2'}>Organisasi</Typography>
                    <Typography className={'font-semibold'}>{row?.organization?.name || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={1.5}>
                    <Typography variant={'subtitle2'}>Kode</Typography>
                    <Typography className={'font-semibold'}>{row?.code || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={1.25}>
                    <Typography variant={'subtitle2'}>Jumlah</Typography>
                    <Typography className={'font-semibold'}>{row?.qty || 0}</Typography>
                  </TableCardRow>
                  <TableCardRow col={1}>
                    <Typography variant={'subtitle2'}>Satuan</Typography>
                    <Typography className={'font-semibold'}>{row?.uom?.name || 0}</Typography>
                  </TableCardRow>
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>Lokasi</Typography>
                    <Typography className={'font-semibold'}>{row?.location || 0}</Typography>
                  </TableCardRow>
                  {access?.master?.materialManage &&
                    <TableCardRow col={1}>
                      <div className={'flex'}>
                        <div className={'flex-grow'} />
                        <DropdownOptions
                          {...props}
                          router={router}
                          data={row}
                          selectRow={selectRow}
                          openDialogEdit={openDialogEdit}
                          openDialogAdd={openDialogAdd}
                          openDialogDelete={openDialogDelete}
                        />
                      </div>
                    </TableCardRow>
                  }
                </TableCard>
              )
            }
          }
        ]}
      />
      {access?.master?.materialManage &&
        <>
          <CreateOrEditRawMaterialDialog
            variant={'add-stock'}
            openCloseState={[add, openDialogAdd]}
            router={router}
            callback={() => {
              refreshTable()
              selectRow(null)
            }}
            initEditValue={selectedRow!}
            {...props}
          />
          <CreateOrEditRawMaterialDialog
            variant={'edit-material'}
            openCloseState={[edit, openDialogEdit]}
            router={router}
            callback={() => {
              refreshTable()
              selectRow(null)
              cardHeader()
            }}
            initEditValue={selectedRow!}
            {...props}
          />
        </>
      }
      <ConfirmationDialog
        disableOuterClick
        open={del}
        title={'Anda yakin ingin menghapus Material?'}
        message={'Menghapus Material akan menghapus data di dalamnya dan tidak dapat dikembalikan.'}
        variant={'error'}
        onClickOuterDialog={() => openDialogDelete(true)}
        primaryButtonProps={{
          label: 'Hapus',
          onClick: async () => {
            try {
              await props.dispatch.ePlantation.rawMaterial.deleteRawMaterial({ id: selectedRow?.id! }).unwrap()
              openDialogDelete(false)
              openCloseDeleteSuccess[1](true)
            } catch (e) {
              openDialogDelete(false)
              openCloseDeleteError[1](true)
            }
          }
        }}
        secondaryButtonProps={{
          label: 'Batal',
          variant: 'outlined',
          onClick(): void | Promise<void> {
            openDialogDelete(false)
          }
        }}
      />
      {
        statusNetwork === 'Offline' || error?.code === "409" ?
          (
            <ConfirmationDialog
              disableOuterClick
              variant={error?.severity}
              open={openCloseDeleteError[0]}
              title={error?.errorDetail?.title || statusNetwork === 'Offline' ? 'Periksa internet atau server anda' : 'Terjadi Kesalahan'}
              message={error?.message || ''}
              onClickOuterDialog={() => openCloseDeleteError[1](true)}
              primaryButtonProps={{
                label: 'Ok',
                onClick: () => {
                  openCloseDeleteError[1](false)
                  selectRow(null)
                  if (error?.code === 403 || error?.message === "you're not allowed to access") {
                    router?.replace("/404")
                  }
                }
              }}
            />
          )
          :
          (
            <ConfirmationDialog
              disableOuterClick
              variant={error?.severity}
              open={openCloseDeleteError[0]}
              title={error?.errorDetail?.title || 'error'}
              message={error?.errorDetail?.message || error?.message || 'Terjadi Kesalahan'}
              onClickOuterDialog={() => openCloseDeleteError[1](true)}
              primaryButtonProps={{
                label: 'Ok',
                onClick: () => {
                  openCloseDeleteError[1](false)
                  selectRow(null)
                  if (error?.code === 403 || error?.message === "you're not allowed to access") {
                    router?.replace("/404")
                  }
                }
              }}
            />
          )
      }
      <ConfirmationDialog
        disableOuterClick
        variant={'success'}
        open={openCloseDeleteSuccess[0]}
        title={'Material berhasil dihapus!'}
        onClickOuterDialog={() => openCloseDeleteSuccess[1](true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => {
            refreshTable()
            openCloseDeleteSuccess[1](false)
            selectRow(null)
          }
        }}
      />
    </>
  )
}

const RawMaterialsScreen: React.FC<ComponentProps> = props => {
  const [state, updateContext] = React.useState<TableState<RawMaterialType, Partial<RawMaterialPagingParams>>>({ refreshKey: 0 })

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      materialRead: useAccessValue(roleModules, Access.MATERIAL_READ),
    },
  }
  useEffect(() => {
    if (access?.master?.materialRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.master?.materialRead])

  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])

  return (
    access?.master?.materialRead ?
      <RawMaterialTableContext.Provider value={{ state, updateContext }}>
        <Container maxWidth={false}>
          <RawMaterialToolbar {...props} />
          <RawMaterialTable {...props} />
        </Container>
      </RawMaterialTableContext.Provider>
      :
      <></>
  )
}

export default RawMaterialsScreen

