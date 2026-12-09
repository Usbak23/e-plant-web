import { ComponentProps } from "@app/model/ComponentProps";
import React, { useEffect, useContext, ChangeEvent, MouseEvent, useCallback } from "react";
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import makeStyles from '@mui/styles/makeStyles'
import Container from '@mui/material/Container'
import ConfirmationDialog from '@components/confirmation-dialog'
import PopoverIconButton from '@app/presentation/components/popover-icon-button'
import ListItemIcon from '@mui/material/ListItemIcon'
import MenuItem from '@mui/material/MenuItem'
import routes from '@app/presentation/Routes';
import Box from '@mui/material/Box'
import MasterItemTableContext, { MasterItemTableContextType } from '@presentation/screens/app/master/tools-and-equipment/_components/master-item/context'
import { createQueryTable, TableState, useRefreshTable } from '@domain/utils/hooks/material-table'
import { MasterItemPagingParams, MasterItemType } from "@app/model/MasterItem";
import { getMasterItemPaging } from "@domain/redux/e-plantation/master-item/actions";
import TableCard from "@app/presentation/components/table-card";
import TableCardRow from "@app/presentation/components/table-card-row";
import Table from '@components/table'
import Link from '@components/link'
import IconButton from '@mui/material/IconButton'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import CreateOrEditMasterItemDialog from '@app/presentation/screens/app/master/tools-and-equipment/_components/master-item/_components/create-or-edit-master-item'
import CheckIcon from '@mui/icons-material/Check'
import SearchBox, { AdvancedSearch } from '@components/search-box'
import LoadingButton from '@mui/lab/LoadingButton'
import { HTTPErrorType } from '@app/model/ResponseType'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import { Theme } from '@mui/material/styles'
import Access from "@domain/utils/accesses";
import { useAccessValue } from "@domain/utils/hooks/access";
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import GetAppIcon from '@mui/icons-material/GetApp'
import PublishIcon from '@mui/icons-material/Publish'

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
  cardHeader: {
    background: "rgba(196, 196, 196, 0.12)"
  },
  fontHeader: {
    p: theme.typography.subtitle2
  },
  subContent: {
    color: '#F0B10D',
    fontSize: 14,
    fontWeight: 600,
    textDecoration: 'none'
  },
  subContent2: {
    color: '24272B',
    fontSize: 14,
    fontWeight: 600
  },
  iconInCard: {
    fill: 'transparent !important'
  },
  widthAvatar: {
    minWidth: 53,
  }
}))

// sorting component
const SortingButton: React.FC<ComponentProps> = props => {
  const context = useContext<MasterItemTableContextType>(MasterItemTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{ color: 'inherit' }}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({ anchorEl, setAnchorEl, handleClose }) => {
        const handleClickItem = (sort: MasterItemPagingParams['sort']) => {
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
                onClick={() => handleClickItem('name:asc')}
                sx={{
                  backgroundColor: selected === 'name:asc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'name:asc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Master Item Kategori A-Z</Typography>
                {selected === 'name:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('name:desc')}
                sx={{
                  backgroundColor: selected === 'name:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'name:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Master Item Kategori Z-A</Typography>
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

const ExportOrganizationsCsvButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const { data, loading, error } = props.db.ePlantation.masterItem.exportCsvStatus
  const [openError, setError] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const handleClick = async () => {
    try {
      await props.dispatch.ePlantation.masterItem.exportMasterItemCsv({}).unwrap()
      setOpen(false)
    } catch (e) {
      setOpen(false)
      setError(true)
    }
  }
  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.masterItem.clearStateExportMasterItemCsv()
    }
  }, [])
  return (
    <>
      <LoadingButton
        loading={loading}
        onClick={() => setOpen(true)}
        className={'whitespace-nowrap px-10'}
        variant={'contained'}
      >Export .csv</LoadingButton>
      <ConfirmationDialog
        open={open}
        title={'Anda yakin akan mengekspor data Master Item?'}
        message={'Data Master Item akan diekspor dalam format.csv'}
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
          variant={error?.severity}
          onClickOuterDialog={() => setError(false)}
        />
        :
        <ConfirmationDialog
          open={openError}
          title={error?.message || 'Error'}
          variant={error?.severity}
          onClickOuterDialog={() => setError(false)}
        />
      }
    </>
  )
}

const DownloadTemplateButton: React.FC<ComponentProps> = props => {
  const { loading } = props.db.ePlantation.masterItem.downloadTemplateStatus
  const [error, setError] = React.useState<string | null>(null)

  const handleDownload = async () => {
    try {
      await props.dispatch.ePlantation.masterItem.downloadTemplateMasterItem()
    } catch (e: any) {
      setError(e?.message || 'Gagal mengunduh template')
    }
  }

  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.masterItem.clearStateDownloadTemplateMasterItem()
    }
  }, [])

  return (
    <>
      <Button
        onClick={handleDownload}
        disabled={loading}
        startIcon={<GetAppIcon />}
        sx={{ mr: 1, minWidth: 'auto', px: 2 }}
      >
        Template
      </Button>
      <ConfirmationDialog
        open={!!error}
        title={'Error'}
        message={error || ''}
        variant={'error'}
        onClickOuterDialog={() => setError(null)}
        primaryButtonProps={{
          label: 'OK',
          onClick: () => setError(null)
        }}
      />
    </>
  )
}

const ImportButton: React.FC<ComponentProps> = props => {
  const { loading } = props.db.ePlantation.masterItem.importStatus
  const [file, setFile] = React.useState<File | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [success, setSuccess] = React.useState<string | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const refreshTable = useRefreshTable(MasterItemTableContext)

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
    }
  }

  const handleImport = async () => {
    if (!file) return
    
    try {
      const result = await props.dispatch.ePlantation.masterItem.importMasterItem({ file })
      const imported = result.payload?.data?.data?.imported || 0
      setSuccess(`Berhasil mengimpor ${imported} Master Item`)
      setFile(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      refreshTable()
    } catch (e: any) {
      setError(e?.message || 'Gagal mengimpor data')
    }
  }

  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.masterItem.clearStateImportMasterItem()
    }
  }, [])

  return (
    <>
      <input
        type="file"
        accept=".xlsx,.xls"
        onChange={handleFileSelect}
        style={{ display: 'none' }}
        ref={fileInputRef}
      />
      <Button
        onClick={() => fileInputRef.current?.click()}
        disabled={loading}
        startIcon={<PublishIcon />}
        sx={{ mr: 1, minWidth: 'auto', px: 2 }}
      >
        Import
      </Button>
      
      <ConfirmationDialog
        open={!!file}
        title={'Konfirmasi Import'}
        message={`Anda akan mengimpor file: ${file?.name}`}
        variant={'warning'}
        onClickOuterDialog={() => setFile(null)}
        primaryButtonProps={{
          label: 'Import',
          onClick: handleImport
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: () => {
            setFile(null)
            if (fileInputRef.current) {
              fileInputRef.current.value = ''
            }
          }
        }}
      />
      
      <ConfirmationDialog
        open={!!error}
        title={'Error Import'}
        message={error || ''}
        variant={'error'}
        onClickOuterDialog={() => setError(null)}
        primaryButtonProps={{
          label: 'OK',
          onClick: () => setError(null)
        }}
      />
      
      <ConfirmationDialog
        open={!!success}
        title={'Import Berhasil'}
        message={success || ''}
        variant={'success'}
        onClickOuterDialog={() => setSuccess(null)}
        primaryButtonProps={{
          label: 'OK',
          onClick: () => setSuccess(null)
        }}
      />
    </>
  )
}


const SearchMasterItem: React.FC<ComponentProps> = props => {
  const context = useContext<MasterItemTableContextType>(MasterItemTableContext)
  const refreshTable = useRefreshTable(MasterItemTableContext)
  const [activeLabel, setActiveLabel] = React.useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    { label: 'Nama Master Item', value: null },
    { label: 'Nama Item Kategori', value: null }
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        name: (activeLabel === 'Nama Master Item') || (activeLabel === '') ? event.target.value : '',
        categoryItemName: activeLabel === 'Nama Item Kategori' ? event.target.value : ''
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
        name: advancedSearches.find((advanced) => advanced.label === 'Nama Master Item')?.value!,
        categoryItemName: advancedSearches.find((advanced) => advanced.label === 'Nama Item Kategori')?.value!,
      }
    })
  }, [
    advancedSearches.find((advanced) => advanced.label === 'Nama Master Item')?.value,
    advancedSearches.find((advanced) => advanced.label === 'Nama Item Kategori')?.value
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
            if (advanced.label === 'Nama Master Item') {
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

const SearchMasterItemInDetailCategory: React.FC<ComponentProps> = props => {
  const context = useContext<MasterItemTableContextType>(MasterItemTableContext)
  const refreshTable = useRefreshTable(MasterItemTableContext)
  const [activeLabel, setActiveLabel] = React.useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    { label: 'Nama Master Item', value: null },
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        name: (activeLabel === 'Nama Master Item') || (activeLabel === '') ? event.target.value : '',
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
        name: advancedSearches.find((advanced) => advanced.label === 'Nama Master Item')?.value!,
      }
    })
  }, [advancedSearches.find((advanced) => advanced.label === 'Nama Master Item')?.value])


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
            if (advanced.label === 'Nama Master Item') {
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

const CreateMasterItemButton: React.FC<ComponentProps & { categoryItem?: string }> = props => {
  const openCloseState = React.useState(false)
  const [open, setOpenDialog] = openCloseState
  const refreshTable = useRefreshTable(MasterItemTableContext)

  return (
    <>
      <Button onClick={() => setOpenDialog(true)} className={'whitespace-nowrap px-14'}>
        Tambah Master Item
      </Button>
      <CreateOrEditMasterItemDialog
        openCloseState={openCloseState}
        initEditValue={{
          categoryItem: {
            id: props.categoryItem!
          }
        } as MasterItemType}
        {...props}
        isEdit={false}
        callback={() => {
          refreshTable()
          if (props.router.query?.id && props.router.query.id !== 'undefined') {
            props.dispatch.ePlantation.categoryItem.getCategoryItemDetail({ id: props.router.query?.id as string })
          }
        }}
      />
    </>
  )
}

// component Master Item 
const MasterItemToolbar: React.FC<ComponentProps & { title?: string, categoryItem?: string, isDetailMaterial?: Boolean }> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const isSuperAdmin = props?.db?.user?.currentUser?.data?.isSuperAdmin
  const access = {
    master: {
      toolAndEquipmentManage: useAccessValue(roleModules, Access.TOOL_AND_EQUIPMENT_MANAGE),
    },
  }
  return (
    <Box className={'my-10 flex flex-col md:flex-row items-start md:items-center'}>
      <Typography variant={props.title ? 'h3' : 'h1'} component={'h2'} className={'whitespace-nowrap'}>{props.title || ''}</Typography>
      <Box mr={20} />
      {
        props.isDetailMaterial ?
          <SearchMasterItemInDetailCategory {...props} />
          :
          <SearchMasterItem {...props} />

      }
      <Box mr={1} />
      <SortingButton {...props} />
      {
        props.isDetailMaterial ?
          undefined :
          <>
            <Box mr={1} />
            <ExportOrganizationsCsvButton {...props} />
            {isSuperAdmin && (
              <>
                <Box mr={1} />
                <DownloadTemplateButton {...props} />
                <ImportButton {...props} />
              </>
            )}
          </>
      }
      <Box mr={1} />
      {access?.master?.toolAndEquipmentManage &&
        <CreateMasterItemButton {...props} categoryItem={props.categoryItem} />
      }
    </Box>
  )
}

const DeleteMasterItemButton: React.FC<ComponentProps &
{
  data: MasterItemType,
  openCloseError: [boolean, (data: boolean) => void],
  openCloseSuccess: [boolean, (data: boolean) => void],
}> = ({ dispatch, data, ...props }) => {
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    dispatch.ePlantation.masterItem.clearStateDeleteMasterItem()
  }
  const handleDelete = async () => {
    try {
      await dispatch.ePlantation.masterItem.deleteMasterItem({ id: data?.id }).unwrap()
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
        title={`Anda yakin ingin menghapus Master Item?`}
        message={`Menghapus Master Item akan menghapus di dalamnya dan tidak dapat dikembalikan.`}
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


const MasterItemTable: React.FC<ComponentProps & { categoryItem?: string }> = ({ router, ...props }) => {
  const statusNetwork = networkStatus()

  const context = useContext<MasterItemTableContextType>(MasterItemTableContext)
  const [openEdit, setOpenEdit] = React.useState(false)
  const refreshTable = useRefreshTable(MasterItemTableContext)
  const [selectedRow, selectRow] = React.useState<MasterItemType | null>()
  const [dialogEdit, setDialogEdit] = React.useState(false)
  const [errorRes, setErrorRes] = React.useState(false)
  const query = createQueryTable<MasterItemType, MasterItemPagingParams>({
    page: context.state.params?.page || 0,
    limit: context.state.params?.limit || 10,
    name: context.state.params?.name,
    sort: context.state.params?.sort || `createdAt:${'desc'}`,
    categoryItemName: context.state.params?.categoryItemName,
    categoryItem: props.categoryItem
  }, getMasterItemPaging)
  const classes = useStyles()
  const error = props.db.ePlantation.masterItem.deleteStatus?.error as HTTPErrorType
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  const cardData = () => {
    if (router.query?.id && router.query.id !== 'undefined') {
      props.dispatch.ePlantation.categoryItem.getCategoryItemDetail({ id: router.query?.id as string })
    }
  }

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      toolAndEquipmentManage: useAccessValue(roleModules, Access.TOOL_AND_EQUIPMENT_MANAGE),
    },
  }

  return (
    <div className={``}>
      <Table
        Context={MasterItemTableContext}
        data={query}
        columns={[
          {
            render(row: MasterItemType) {
              return (
                <TableCard
                  style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <TableCardRow col={2.5}>
                    <p className={classes.fontHeader}>Nama Master Item</p>
                    <Link href={routes.masterItem + `/${row.id}`} className={classes.subContent}>
                      {row?.name}
                    </Link>
                  </TableCardRow>
                  <TableCardRow col={2.5}>
                    <p className={classes.fontHeader}>Item Kategori</p>
                    <span className={classes.subContent2}>{row?.categoryItem?.name || '-'}</span>
                  </TableCardRow>
                  <TableCardRow col={4}>
                    <p className={classes.fontHeader}>Deskripsi</p>
                    <span className={classes.subContent2}>{row?.description || '-'}</span>
                  </TableCardRow>
                  <TableCardRow col={2}>
                    <p className={classes.fontHeader}>Jumlah Item</p>
                    <span className={classes.subContent2}>{row?.totalItems || 0}</span>
                  </TableCardRow>
                  {access?.master?.toolAndEquipmentManage &&
                    <TableCardRow col={1}>
                      <div className={'flex'}>
                        <div className={'flex-grow'} />
                        <IconButton
                          onClick={async () => {
                            const id = row.id as string
                            if (id) {
                              let rowData
                              try {
                                const result = await props.dispatch.ePlantation.masterItem.getMasterItemDetail({ id }).unwrap()
                                rowData = result.data.response
                              } catch (e) {
                                setErrorRes(true)
                              }
                              if (rowData) {
                                selectRow(rowData)
                                setOpenEdit(true)
                              }
                            }
                          }}
                        >
                          <CreateOutlinedIcon />
                        </IconButton>
                        <DeleteMasterItemButton {...props} router={router} data={row} openCloseError={openCloseDeleteError} openCloseSuccess={openCloseDeleteSuccess} />
                      </div>
                    </TableCardRow>
                  }
                </TableCard>
              )
            }
          }
        ]}
      />
      {access?.master?.toolAndEquipmentManage &&
        <CreateOrEditMasterItemDialog
          {...props}
          router={router}
          openCloseState={[openEdit, setOpenEdit]}
          isEdit={true}
          initEditValue={selectedRow!}
          callback={() => {
            setOpenEdit(false)
            selectRow(null)
            refreshTable()
            cardData()
          }}
        />
      }
      {
        statusNetwork === 'Offline' || error?.code === "409" ?
          (
            < ConfirmationDialog
              disableOuterClick
              title={statusNetwork === 'Offline' ? 'Periksa internet atau server anda' : 'Anda tidak dapat menghapus Master Item!'}
              variant={'error'}
              open={openCloseDeleteError[0]}
              message={statusNetwork === 'Offline' ? 'Periksa internet atau server anda' : 'Master Item mempunyai item di dalamnya, hapus seluruh item untuk melanjutkan'}
              onClickOuterDialog={() => openCloseDeleteError[1](true)}
              primaryButtonProps={{
                label: 'Ok',
                onClick: () => openCloseDeleteError[1](false)
              }}
            />
          )
          :
          (
            < ConfirmationDialog
              disableOuterClick
              variant={error?.severity}
              open={openCloseDeleteError[0]}
              title={'Error'}
              message={error?.message || 'Terjadi kesalahan'}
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
          )
      }
      < ConfirmationDialog
        disableOuterClick
        variant={'success'}
        open={openCloseDeleteSuccess[0]}
        title={'Master Item berhasil dihapus!'}
        onClickOuterDialog={() => openCloseDeleteSuccess[1](true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => {
            refreshTable()
            openCloseDeleteSuccess[1](false)
            cardData()
          }
        }}
      />
    </div>
  )

}

interface MasterItemScreenProps extends ComponentProps {
  title?: string
  categoryItem?: string
  isDetailMaterial?: Boolean
}

const MasterItemScreen: React.FC<MasterItemScreenProps> = props => {

  const [state, updateContext] = React.useState<TableState<MasterItemType, Partial<MasterItemPagingParams>>>({ refreshKey: 0 })
  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])
  return (
    <MasterItemTableContext.Provider value={{ state, updateContext }}>
      <Container maxWidth={false}>
        <MasterItemToolbar {...props} title={props.title || ''} categoryItem={props.categoryItem} isDetailMaterial={props.isDetailMaterial} />
        <MasterItemTable {...props} categoryItem={props.categoryItem} />
      </Container>
    </MasterItemTableContext.Provider>
  )
}

export default MasterItemScreen
