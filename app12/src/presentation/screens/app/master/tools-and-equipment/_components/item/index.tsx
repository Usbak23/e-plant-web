import React, {useEffect, useContext, ChangeEvent, MouseEvent} from "react";
import {ComponentProps} from "@app/model/ComponentProps";
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container'
import {HTTPErrorType, RESTAPIResponse} from '@app/model/ResponseType';
import ConfirmationDialog from '@components/confirmation-dialog'
import PopoverIconButton from '@app/presentation/components/popover-icon-button'
import ListItemIcon from '@mui/material/ListItemIcon'
import MenuItem from '@mui/material/MenuItem'
import Box from '@mui/material/Box'
import CheckIcon from '@mui/icons-material/Check'
import LoadingButton from '@mui/lab/LoadingButton'
import ItemTableContext, {ItemTableContextType} from '@presentation/screens/app/master/tools-and-equipment/_components/item/context'
import {createQueryTable, TableState, useRefreshTable} from '@domain/utils/hooks/material-table'
import TableCard from "@app/presentation/components/table-card";
import TableCardRow from "@app/presentation/components/table-card-row";
import Table from '@components/table'
import IconButton from '@mui/material/IconButton'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import SearchBox, {AdvancedSearch} from '@components/search-box'
import {ItemPagingParams, ItemType} from "@app/model/Item";
import {getItemPaging} from '@domain/redux/e-plantation/item/actions'
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import CreateOrEditItemDialogDialog from "./_components/create-or-edit-Item";
import {AxiosResponse} from 'axios'
import SelectBox from "@app/presentation/components/select-box";
import {useCategoryOptions} from "@domain/redux/e-plantation/category-item/hook";
import Access from "@domain/utils/accesses";
import {useAccessValue} from "@domain/utils/hooks/access";
import makeStyles from '@mui/styles/makeStyles'
import {Theme} from '@mui/material/styles'
import Grid from "@mui/material/Grid"
import {useTypeItemOptions} from "@domain/redux/e-plantation/item/hook";
import Link from '@components/link'
import routes from '@app/presentation/Routes';
import {NetworkStatus as networkStatus} from '@app/presentation/utils/helper'
import CloudDownloadIcon from '@mui/icons-material/CloudDownload'
import CloudUploadIcon from '@mui/icons-material/CloudUpload'
import {styled} from '@mui/material/styles'

const useStyles = makeStyles((theme: Theme) => ({
  widthAvatar: {
    minWidth: 53,
  },
  td: {borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center"},
  th: {borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center"},
  customDisable: {
    "& .MuiInputBase-input.Mui-disabled": {
      "-webkit-text-fill-color": "rgba(0, 0, 0, 0.38)",
      color: '#515151',
      background: "#E5E5E5",
      borderRadius: 'inherit',
      variant: 'outlined'
    },
    "&  .MuiFormLabel-root.Mui-disabled": {
      color: "#24272B"
    },
    "& .MuiSvgIcon-root": {
      display: "none !important"
    }
  },
  btnSbmt: {
    [theme.breakpoints.up('md')]: {
      position: 'relative',
      marginTop: '20px',
      px: 8
    },
    [theme.breakpoints.down('md')]: {
      marginTop: 0,
      px: 8
    }
  }
}))

const SearchItem: React.FC<ComponentProps> = props => {
  const context = React.useContext<ItemTableContextType>(ItemTableContext)
  const refreshTable = useRefreshTable(ItemTableContext)
  const [activeLabel, setActiveLabel] = React.useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    {label: 'Nama Item', value: null},
    {label: 'Item Kategori', value: null},
    {label: 'Organisasi', value: null},
    {label: 'No.Seri', value: null}
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        name: (activeLabel === 'Nama Item') || (activeLabel === '') ? event.target.value : '',
        categoryItemName: activeLabel === 'Item Kategori' ? event.target.value : '',
        organization: activeLabel === 'Organisasi' ? event.target.value : '',
        serialNumber: activeLabel === 'No.Seri' ? event.target.value : '',
      }
    })
  }
  const handleSearch = (event: MouseEvent<HTMLButtonElement>) => {
    refreshTable()
  }

  React.useEffect(() => {
    setAdvancedSearches((prevs) => prevs.map((prev) => {
      if (prev.label === activeLabel) {
        return {...prev, value: ''}
      }
      return prev
    }))
  }, [activeLabel])

  React.useEffect(() => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        name: advancedSearches.find((advanced) => advanced.label === 'Nama Item')?.value!,
        categoryItemName: advancedSearches.find((advanced) => advanced.label === 'Item Kategori')?.value!,
        organization: advancedSearches.find((advanced) => advanced.label === 'Organisasi')?.value!,
        serialNumber: advancedSearches.find((advanced) => advanced.label === 'No.Seri')?.value!,
      }
    })
  }, [
    advancedSearches.find((advanced) => advanced.label === 'Nama Item')?.value,
    advancedSearches.find((advanced) => advanced.label === 'Item Kategori')?.value,
    advancedSearches.find((advanced) => advanced.label === 'Organisasi')?.value,
    advancedSearches.find((advanced) => advanced.label === 'No.Seri')?.value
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
            if (advanced.label === 'Nama Item') {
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

const DeleteItemButton: React.FC<ComponentProps & {
  data: ItemType
  openCloseError: [boolean, (data: boolean) => void]
  openCloseSuccess: [boolean, (data: boolean) => void]
}> = props => {
  const [open, setOpenDialog] = React.useState(false)
  const [_, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    props.dispatch.ePlantation.item.clearStateDeleteItem()
  }

  const handleDelete = async () => {
    try {
      await props.dispatch.ePlantation.item.deleteItem({id: props.data.id}).unwrap()
      props.openCloseSuccess[1](true)
    } catch (e) {
      setDialogError(true)
    }
  }

  return (
    <div>
      <IconButton
        onClick={() => setOpenDialog(true)}
      >
        <DeleteOutlineOutlinedIcon />
      </IconButton>
      <ConfirmationDialog
        disableOuterClick
        variant={'error'}
        open={open}
        title={`Anda yakin ingin menghapus Item?`}
        message={`Menghapus Item akan menghapus data di dalamnya dan tidak dapat dikembalikan.`}
        onClickOuterDialog={handleClose}
        primaryButtonProps={{
          label: 'Hapus',
          onClick: handleDelete,
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: handleClose
        }}
      />
    </div>
  )
}

const ItemsTable: React.FC<ComponentProps & {itemMaster?: string, itemCategory?: string}> = ({router, ...props}) => {
  const statusNetwork = networkStatus()

  const context = React.useContext<ItemTableContextType>(ItemTableContext)
  const refreshTable = useRefreshTable(ItemTableContext)
  const [selectedRow, selectRow] = React.useState<ItemType | null>(null)
  const [dialogEdit, setDialogEdit] = React.useState(false)
  const query = createQueryTable<ItemType, ItemPagingParams>({
    page: context.state.params?.page || 0,
    limit: context.state.params?.limit || 10,
    sort: context.state.params?.sort || `items_createdAt:${'desc'}`,
    name: context.state.params?.name,
    categoryItemName: context.state.params?.categoryItemName,
    organization: context.state.params?.organization,
    serialNumber: context.state.params?.serialNumber,
    itemMaster: props.itemMaster,
    typeItem: context?.state?.params?.typeItem
  }, getItemPaging)
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  const error = props.db.ePlantation.item.deleteStatus.error as HTTPErrorType
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      toolAndEquipmentManage: useAccessValue(roleModules, Access.TOOL_AND_EQUIPMENT_MANAGE),
    },
  }
  return (
    <>
      <Table
        Context={ItemTableContext}
        data={query}
        columns={[
          {
            render(row: ItemType) {
              const newTypeItem = row?.typeItem
              return (
                <TableCard
                  style={{display: 'flex', justifyContent: 'space-between'}}
                >
                  {
                    !props?.itemMaster && (
                      <React.Fragment>
                        <TableCardRow col={11}>
                          <TableCard style={{padding: 0}}>
                            <TableCardRow col={3} className={"pb-4"}>
                              <Typography variant={'subtitle2'}>Nama Item</Typography>
                              <Typography className={'font-semibold'}>{row?.name || '-'}</Typography>

                              {/* {
                                newTypeItem === 'Kendaraan' ?
                                  <Link href={routes.item + `/${row?.id}`} className={'font-semibold no-underline'} color={'#F0B10D'}>{row?.name || '-'}</Link>
                                  :
                                  <Typography className={'font-semibold'}>{row?.name || '-'}</Typography>
                              } */}
                            </TableCardRow>
                            <TableCardRow col={3} className={"pb-4"}>
                              <Typography variant={'subtitle2'}>Item Kategori</Typography>
                              <Typography className={'font-semibold'}>{row.itemMaster?.categoryItem?.name || '-'}</Typography>
                            </TableCardRow>
                            <TableCardRow col={3} className={"pb-4"}>
                              <Typography variant={'subtitle2'}>Master Item</Typography>
                              <Typography className={'font-semibold'}>{row.itemMaster?.name || '-'}</Typography>
                            </TableCardRow>
                            <TableCardRow col={3}>
                              <Typography variant={'subtitle2'}>Organisasi</Typography>
                              <Typography className={'font-semibold'}>{row.organization?.name || '-'}</Typography>
                            </TableCardRow>
                            <TableCardRow col={3} className={"pb-4"}>
                              <Typography variant={'subtitle2'}>No.Seri</Typography>
                              <Typography className={'font-semibold'}>{row.serialNumber || '-'}</Typography>
                            </TableCardRow>
                            <TableCardRow col={3} className={"pb-4"}>
                              <Typography variant={'subtitle2'}>Model</Typography>
                              <Typography className={'font-semibold'}>{row.model || '-'}</Typography>
                            </TableCardRow>
                            <TableCardRow col={3} className={"pb-4"}>
                              <Typography variant={'subtitle2'}>Tahun Pembelian</Typography>
                              <Typography className={'font-semibold'}>{row.yearOfPurchase || '-'}</Typography>
                            </TableCardRow>
                            <TableCardRow col={3} className={"pb-4"}>
                              <Typography variant={'subtitle2'}>Penanggung Jawab</Typography>
                              <Typography className={'font-semibold'}>{row.personResponsible?.name || '-'}</Typography>
                            </TableCardRow>
                          </TableCard>
                        </TableCardRow>
                        {access?.master?.toolAndEquipmentManage &&
                          <TableCardRow col={1} style={{display: "flex", margin: 'auto'}}>
                            <div className={'flex'}>
                              <div className={'flex-grow'} />
                              <IconButton onClick={async () => {
                                const res: AxiosResponse<RESTAPIResponse<ItemType>> = await props.dispatch.ePlantation.item.getItemDetail({id: row.id}).unwrap()
                                const item = res.data.response
                                selectRow(item)
                                setDialogEdit(true)
                              }}>
                                <CreateOutlinedIcon />
                              </IconButton>
                              <DeleteItemButton {...props} data={row} router={router} openCloseError={openCloseDeleteError} openCloseSuccess={openCloseDeleteSuccess} />
                            </div>
                          </TableCardRow>
                        }
                      </React.Fragment>
                    )
                  }
                  {
                    props.itemMaster && (
                      <React.Fragment>
                        <TableCardRow col={1.5}>
                          <Typography variant={'subtitle2'}>Nama Item</Typography>
                          <Typography className={'font-semibold'}>{row?.name || '-'}</Typography>

                          {/* {
                            newTypeItem === 'Kendaraan' ?
                              <Link href={routes.item + `/${row?.id}`} className={'font-semibold no-underline'} color={'#F0B10D'}>{row?.name || '-'}</Link>
                              :
                              <Typography className={'font-semibold'}>{row?.name || '-'}</Typography>
                          } */}
                        </TableCardRow>
                        <TableCardRow col={1.5}>
                          <Typography variant={'subtitle2'}>Organisasi</Typography>
                          <Typography className={'font-semibold'}>{row?.organization?.name || '-'}</Typography>
                        </TableCardRow>
                        <TableCardRow col={1.5}>
                          <Typography variant={'subtitle2'}>No.Seri</Typography>
                          <Typography className={'font-semibold'}>{row?.serialNumber || '-'}</Typography>
                        </TableCardRow>
                        <TableCardRow col={2}>
                          <Typography variant={'subtitle2'}>Model</Typography>
                          <Typography className={'font-semibold'}>{row?.model || '-'}</Typography>
                        </TableCardRow>
                        <TableCardRow col={2}>
                          <Typography variant={'subtitle2'}>Tahun Pembelian</Typography>
                          <Typography className={'font-semibold'}>{row?.yearOfPurchase || '-'}</Typography>
                        </TableCardRow>
                        <TableCardRow col={2}>
                          <Typography variant={'subtitle2'}>Penanggung Jawab</Typography>
                          <Typography className={'font-semibold'}>{row?.personResponsible?.name || '-'}</Typography>
                        </TableCardRow>
                        {access?.master?.toolAndEquipmentManage &&
                          <TableCardRow col={'auto'}>
                            <div className={'flex'}>
                              <div className={'flex-grow'} />
                              <IconButton onClick={async () => {
                                const res: AxiosResponse<RESTAPIResponse<ItemType>> = await props.dispatch.ePlantation.item.getItemDetail({id: row.id}).unwrap()
                                const item = res.data.response
                                selectRow(item)
                                setDialogEdit(true)
                              }}>
                                <CreateOutlinedIcon />
                              </IconButton>
                              <DeleteItemButton {...props} data={row} router={router} openCloseError={openCloseDeleteError} openCloseSuccess={openCloseDeleteSuccess} />
                            </div>
                          </TableCardRow>
                        }
                      </React.Fragment>
                    )
                  }
                </TableCard>
              )
            }
          }
        ]}
      />
      {access?.master?.toolAndEquipmentManage && (dialogEdit === true) &&
        <CreateOrEditItemDialogDialog
          {...props}
          router={router}
          openCloseState={[dialogEdit, setDialogEdit]}
          isEdit={true}
          initEditValue={selectedRow!}
          callback={() => {
            setDialogEdit(false)
            selectRow(null)
            refreshTable()
          }}
        />
      }
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          disableOuterClick
          variant={error?.severity || 'error'}
          open={openCloseDeleteError[0]}
          title={'Periksa internet atau server anda'}
          message={error?.errorDetail?.message || error?.message}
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
          variant={error?.severity || 'error'}
          open={openCloseDeleteError[0]}
          title={error?.errorDetail?.title || 'Error'}
          message={error?.errorDetail?.message || error?.message}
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
        title={'Item berhasil dihapus!'}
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

const CreateItemButton: React.FC<ComponentProps & {itemMaster?: string, organization?: string}> = props => {
  const openCloseState = React.useState(false)
  const [open, setOpenDialog] = openCloseState
  const refreshTable = useRefreshTable(ItemTableContext)
  return (
    <>
      <Button onClick={() => setOpenDialog(true)} className={'whitespace-nowrap px-8'}>Tambah Item</Button>
      {
        open === true &&
        <CreateOrEditItemDialogDialog
          {...props}
          openCloseState={openCloseState}
          callback={refreshTable}
          initEditValue={{
            itemMaster: {
              id: props.itemMaster!
            },
            organization: props.organization
          } as ItemType}
        />
      }
    </>
  )
}

const SortingButton: React.FC<ComponentProps> = props => {
  const context = useContext<ItemTableContextType>(ItemTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{color: 'inherit'}}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({anchorEl, setAnchorEl, handleClose}) => {
        const handleClickItem = (sort: ItemPagingParams['sort']) => {
          context.updateContext({
            ...context.state,
            refreshKey: context.state.refreshKey + 1,
            params: {
              ...context.state?.params,
              sort: sort
            }
          })
          handleClose()
        }
        return (
          <div>
            <div className={'text-center mb-2'}>
              <Typography className={'font-bold'}>
                Urutkan
              </Typography>
            </div>
            <div>
              <MenuItem
                onClick={() => handleClickItem('items_name:asc')}
                sx={{
                  backgroundColor: selected === 'items_name:asc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'items_name:asc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>Item Kategori A-Z</Typography>
                {selected === 'items_name:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('items_name:desc')}
                sx={{
                  backgroundColor: selected === 'items_name:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'items_name:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>Item Kategori Z-A</Typography>
                {selected === 'items_name:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('items_createdAt:desc')}
                sx={{
                  backgroundColor: selected === 'items_createdAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'items_createdAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>Terakhir Dibuat</Typography>
                {selected === 'items_createdAt:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('items_updatedAt:desc')}
                sx={{
                  backgroundColor: selected === 'items_updatedAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'items_updatedAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>Terakhir Diubah</Typography>
                {selected === 'items_updatedAt:desc' ? CheckList : null}
              </MenuItem>
            </div>
          </div>
        )
      }}
    </PopoverIconButton>
  )
}

const ExportItemCsvButton: React.FC<ComponentProps> = props => {
  const {loading, error} = props.db.ePlantation.item.exportCsvStatus
  const [openError, setError] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const handleClick = async () => {
    try {
      await props.dispatch.ePlantation.item.exportItemCsv({}).unwrap()
      setOpen(false)
    } catch (e) {
      setOpen(false)
      setError(true)
    }
  }
  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.item.clearStateExportItemCsv()
    }
  }, [])
  return (
    <>
      <LoadingButton
        loading={loading}
        onClick={() => setOpen(true)}
        className={'whitespace-nowrap px-10'}
        variant={'contained'}>Export .csv</LoadingButton>
      <ConfirmationDialog
        open={open}
        title={'Anda yakin akan mengekspor data Item?'}
        message={'Data Item akan diekspor dalam format.csv'}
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
      <ConfirmationDialog
        open={openError}
        title={error?.message || 'Error'}
        variant={error?.severity}
        onClickOuterDialog={() => setError(false)}
      />
    </>
  )
}

const VisuallyHiddenInput = styled('input')({
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: 1,
  overflow: 'hidden',
  position: 'absolute',
  bottom: 0,
  left: 0,
  whiteSpace: 'nowrap',
  width: 1,
})

const DownloadTemplateButton: React.FC<ComponentProps> = props => {
  const {loading} = props.db.ePlantation.item.downloadTemplateStatus || {}
  const isSuperAdmin = props.db.user.currentUser.data?.isSuperAdmin
  
  const handleDownload = async () => {
    try {
      await props.dispatch.ePlantation.item.downloadTemplateItem().unwrap()
    } catch (e) {
      console.error('Download failed:', e)
      alert('Template download gagal. Pastikan server berjalan dan endpoint tersedia.')
    }
  }

  if (!isSuperAdmin) return null

  return (
    <LoadingButton
      loading={loading}
      onClick={handleDownload}
      startIcon={<CloudDownloadIcon />}
      variant="contained"
      className={'whitespace-nowrap px-8'}
      sx={{ mr: 1 }}
    >
      Template
    </LoadingButton>
  )
}

const ImportButton: React.FC<ComponentProps> = props => {
  const {loading} = props.db.ePlantation.item.importStatus || {}
  const [importMessage, setImportMessage] = React.useState('')
  const [openSuccess, setOpenSuccess] = React.useState(false)
  const [openError, setOpenError] = React.useState(false)
  const refreshTable = useRefreshTable(ItemTableContext)
  const isSuperAdmin = props.db.user.currentUser.data?.isSuperAdmin

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      const result = await props.dispatch.ePlantation.item.importItem(file).unwrap()
      
      // Handle different response structures
      if (result.data?.response?.summary) {
        // Success with summary
        const summary = result.data.response.summary
        setImportMessage(`Import berhasil! ${summary.successCount} data berhasil diimpor, ${summary.errorCount} data gagal.`)
        setOpenSuccess(true)
      } else if (result.data?.imported !== undefined) {
        // Success with imported count
        setImportMessage(`Import berhasil! ${result.data.imported} data berhasil diimpor.`)
        setOpenSuccess(true)
      } else {
        // Success but no detailed info
        setImportMessage('Import berhasil!')
        setOpenSuccess(true)
      }
      refreshTable()
    } catch (e: any) {
      console.error('Import failed:', e)
      let errorMsg = 'Import gagal'
      
      if (e.response?.data?.errors) {
        // Handle validation errors
        const errors = e.response.data.errors.slice(0, 3) // Show first 3 errors
        errorMsg = `Import gagal:\n${errors.join('\n')}`
        if (e.response.data.errors.length > 3) {
          errorMsg += `\n... dan ${e.response.data.errors.length - 3} error lainnya`
        }
      } else if (e.response?.data?.message) {
        errorMsg = e.response.data.message
      } else if (e.message) {
        errorMsg = e.message
      }
      
      setImportMessage(errorMsg)
      setOpenError(true)
    }
    event.target.value = ''
  }

  if (!isSuperAdmin) return null

  return (
    <>
      <LoadingButton
        component="label"
        loading={loading}
        startIcon={<CloudUploadIcon />}
        variant="contained"
        className={'whitespace-nowrap px-8'}
        sx={{ mr: 1 }}
      >
        Import
        <VisuallyHiddenInput
          type="file"
          accept=".xlsx,.xls"
          onChange={handleFileChange}
        />
      </LoadingButton>
      <ConfirmationDialog
        open={openSuccess}
        title="Import Berhasil"
        message={importMessage}
        variant="success"
        onClickOuterDialog={() => setOpenSuccess(false)}
        primaryButtonProps={{
          label: 'OK',
          onClick: () => setOpenSuccess(false)
        }}
      />
      <ConfirmationDialog
        open={openError}
        title="Import Gagal"
        message={importMessage}
        variant="error"
        onClickOuterDialog={() => setOpenError(false)}
        primaryButtonProps={{
          label: 'OK',
          onClick: () => setOpenError(false)
        }}
      />
    </>
  )
}

// Filter TypeItem
const FilterTypeItem: React.FC<ComponentProps> = props => {
  const [stateTypeItem, setStateTypeItem] = React.useState<string | undefined | null>(null)
  const [typeItem, selectTypeItem] = React.useState<string | undefined | null>(null)
  const optionTypeItems = useTypeItemOptions()
  const classes = useStyles()
  const context = React.useContext<ItemTableContextType>(ItemTableContext)
  const submitTypeItem = (e: any) => {
    e.preventDefault()
    context.updateContext({
      ...context.state,
      refreshKey: context.state.refreshKey + 1,
      params: {
        typeItem: stateTypeItem,
        sort: context.state.params?.sort,
        name: context.state.params?.name,
        categoryItemName: context.state.params?.categoryItemName,
        organization: context.state.params?.organization,
        serialNumber: context.state.params?.serialNumber,
      }
    })
  }
  return (
    <Grid container spacing={1}>
      <Grid item xs={4} md={3}>
        <SelectBox
          sx={{height: '35px'}}
          id={'typeItem'}
          name={'typeItem'}
          onChange={(e) => {
            const v = e.target.value as string
            setStateTypeItem(v)
            selectTypeItem(v)
          }}
          value={typeItem}
          label={'Tipe Item'}
          placeholder={'Pilih Tipe Item'}
          options={optionTypeItems}
        />
      </Grid>
      <Grid item xs={3} md={2}>
        <Button style={{width: '100%'}} type={'button'} className={classes.btnSbmt}
          onClick={submitTypeItem}>
          Pilih Tipe Item
        </Button>
      </Grid>
      <Grid item xs={5} md={7} />
    </Grid>
  )
}


// Component Item Toolbar
const ItemToolbar: React.FC<ComponentProps & {title?: string, itemMaster?: string, organization?: string, isDetailItem?: Boolean}> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      toolAndEquipmentManage: useAccessValue(roleModules, Access.TOOL_AND_EQUIPMENT_MANAGE),
    },
  }
  return (
    <React.Fragment>
      <>
        {
          props.isDetailItem ? undefined :
            <Box className="mt-10 mb-2 flex flex-col md:flex-row items-start md:items-center">
              <FilterTypeItem {...props} />
            </Box>
        }
      </>
      <Box className={'mt-3 mb-10 flex flex-col md:flex-row items-start md:items-center'}>
        {
          props.isDetailItem ?
            <>
              <Typography variant={props.title ? 'h3' : 'h1'} component={'h2'} className={'whitespace-nowrap'}>{props.title || ''}</Typography>
              <Box mr={20} />
            </>
            :
            undefined
        }
        <SearchItem {...props} />
        <Box mr={1} />
        <SortingButton {...props} />
        {
          props.isDetailItem ? undefined :
            <>
              <Box mr={1} />
              <DownloadTemplateButton {...props} />
              <ImportButton {...props} />
              <ExportItemCsvButton {...props} />
            </>
        }
        <Box mr={1} />
        {access?.master?.toolAndEquipmentManage &&
          <CreateItemButton {...props} itemMaster={props.itemMaster} organization={props.organization} />
        }
        {
          props.isDetailItem ? undefined :
            <>
              <Box ml={20} />
            </>
        }
      </Box>
    </React.Fragment>
  )
}

interface ItemScreenProps extends ComponentProps {
  title?: string
  itemMaster?: string
  itemCategory?: string
  isDetailItem?: Boolean
}

const Item: React.FC<ItemScreenProps> = props => {
  const [state, updateContext] = React.useState<TableState<ItemType, Partial<ItemPagingParams>>>({refreshKey: 0})

  useEffect(() => {
    return () => {
      updateContext({refreshKey: 0})
    }
  }, [])

  return (
    <Container maxWidth={false}>
      <ItemTableContext.Provider value={{state, updateContext}}>
        <ItemToolbar {...props} title={props.title || ''} itemMaster={props.itemMaster} isDetailItem={props.isDetailItem} />
        <ItemsTable {...props} itemMaster={props.itemMaster} itemCategory={props.itemCategory} />
      </ItemTableContext.Provider>
    </Container>
  )
}

export default Item
