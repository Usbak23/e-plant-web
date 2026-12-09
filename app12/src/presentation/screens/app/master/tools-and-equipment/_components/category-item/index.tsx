import { ComponentProps } from '@app/model/ComponentProps'
import React, { ChangeEvent, MouseEvent, useEffect } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import SearchBox, { AdvancedSearch } from '@components/search-box'
import { useContext } from 'react'
import PopoverIconButton from '@app/presentation/components/popover-icon-button'
import ListItemIcon from '@mui/material/ListItemIcon'
import MenuItem from '@mui/material/MenuItem'
import CheckIcon from '@mui/icons-material/Check'
import Button from '@mui/material/Button'
import { createQueryTable, TableState, useRefreshTable } from '@domain/utils/hooks/material-table'
import CategoryItemTableContext, { CategoryItemTableContextType } from './context'
import { CategoryItemPagingParams, CategoryItemType } from '@app/model/CategoryItem'
import Container from '@mui/material/Container'
import CreateOrEditCategoryItemDialog from './_components/create-or-edit-category-item'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import { getCategoryItemPaging } from '@domain/redux/e-plantation/category-item/actions'
import Table from '@components/table'
import TableCardRow from '@app/presentation/components/table-card-row'
import TableCard from '@app/presentation/components/table-card'
import makeStyles from '@mui/styles/makeStyles'
import routes from '@presentation/Routes'
import Link from '@components/link'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import IconButton from '@mui/material/IconButton'
import { Theme } from '@mui/material/styles'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import DownloadIcon from '@mui/icons-material/Download'
import UploadIcon from '@mui/icons-material/Upload'
import CircularProgress from '@mui/material/CircularProgress'

const useStyles = makeStyles((theme: Theme) => ({
  fontHeader: {
    p: theme.typography.subtitle2
  },
  subContent: {
    color: '24272B',
    fontSize: 14,
    fontWeight: 600
  },
  iconInCard: {
    fill: 'transparent !important'
  }
}))

const SearchCategoryItem: React.FC<ComponentProps> = props => {
  const context = useContext<CategoryItemTableContextType>(CategoryItemTableContext)
  const refreshTable = useRefreshTable(CategoryItemTableContext)
  const [activeLabel, setActiveLabel] = React.useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    { label: 'Nama Item Kategori', value: null },
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        name: (activeLabel === 'Nama Item Kategori') || (activeLabel === '') ? event.target.value : '',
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
        name: advancedSearches.find((advanced) => advanced.label === 'Nama Item Kategori')?.value!,
      }
    })
  }, [advancedSearches.find((advanced) => advanced.label === 'Nama Item Kategori')?.value])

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
            if (advanced.label === 'Nama Item Kategori') {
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

// sorting component
const SortingButton: React.FC<ComponentProps> = props => {
  const context = useContext<CategoryItemTableContextType>(CategoryItemTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{ color: 'inherit' }}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({ anchorEl, setAnchorEl, handleClose }) => {
        const handleClickItem = (sort: CategoryItemPagingParams['sort']) => {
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
                <Typography sx={{ color: 'inherit' }}>Nama Item Kategori A-Z</Typography>
                {selected === 'name:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('name:desc')}
                sx={{
                  backgroundColor: selected === 'name:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'name:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Nama Item Kategori Z-A</Typography>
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

// Button Create Category Item
const CreateCostButton: React.FC<ComponentProps> = props => {
  const openCloseState = React.useState(false)
  const [open, setOpenDialog] = openCloseState
  const refreshTable = useRefreshTable(CategoryItemTableContext)
  return (
    <>
      <Button onClick={() => setOpenDialog(true)} className={'whitespace-nowrap px-12'}>
        Tambah Item Kategori
      </Button>
      <CreateOrEditCategoryItemDialog
        {...props}
        openCloseState={openCloseState}
        callback={refreshTable}
      />
    </>
  )
}

const SubActivitiesToolbar: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const refreshTable = useRefreshTable(CategoryItemTableContext)
  const access = {
    master: {
      toolAndEquipmentManage: useAccessValue(roleModules, Access.TOOL_AND_EQUIPMENT_MANAGE),
    },
  }
  const isSuperAdmin = props?.db?.user?.currentUser?.data?.isSuperAdmin
  
  return (
    <Box className={'my-10 flex flex-col md:flex-row items-start md:items-center'}>
      <Box mr={20} />
      <SearchCategoryItem {...props} />
      <Box mr={1} />
      <SortingButton {...props} />
      {access?.master?.toolAndEquipmentManage &&
        <>
          <Box mr={1} />
          <CreateCostButton {...props} />
        </>
      }
      {isSuperAdmin && (
        <>
          <Box mr={1} />
          <Button
            variant="contained"
            onClick={() => props.dispatch.ePlantation.categoryItem.downloadTemplateCategoryItem()}
            disabled={props.db.ePlantation.categoryItem.downloadTemplateStatus.loading}
            startIcon={props.db.ePlantation.categoryItem.downloadTemplateStatus.loading ? <CircularProgress size={16} /> : <DownloadIcon />}
            className="whitespace-nowrap"
            sx={{ '& .MuiButton-startIcon': { marginRight: '4px' } }}
          >
            {props.db.ePlantation.categoryItem.downloadTemplateStatus.loading ? 'Downloading...' : 'Template'}
          </Button>
          <Box mr={1} />
          <Button
            variant="contained"
            component="label"
            disabled={props.db.ePlantation.categoryItem.importStatus.loading}
            startIcon={props.db.ePlantation.categoryItem.importStatus.loading ? <CircularProgress size={16} /> : <UploadIcon />}
            className="whitespace-nowrap"
            sx={{ '& .MuiButton-startIcon': { marginRight: '4px' } }}
          >
            {props.db.ePlantation.categoryItem.importStatus.loading ? 'Importing...' : 'Import'}
            <input
              type="file"
              accept=".xlsx,.xls"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) {
                  props.dispatch.ePlantation.categoryItem.importCategoryItem({ file })
                    .unwrap()
                    .then(() => {
                      refreshTable()
                      props.dispatch.ePlantation.categoryItem.clearStateImportCategoryItem()
                    })
                    .catch(() => {})
                }
                e.target.value = ''
              }}
            />
          </Button>
        </>
      )}
    </Box>
  )
}

// DeleteCategoryItemButton
const DeleteCategoryItemButton: React.FC<ComponentProps &
{
  data: CategoryItemType,
  openCloseError: [boolean, (data: boolean) => void],
  openCloseSuccess: [boolean, (data: boolean) => void],
}> = ({ dispatch, data, ...props }) => {
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    dispatch.ePlantation.categoryItem.clearStateDeleteCategoryItem()
  }
  const handleDelete = async () => {
    try {
      await dispatch.ePlantation.categoryItem.deleteCategoryItem({ id: data?.id! }).unwrap()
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
        title={`Anda yakin ingin menghapus Item Kategori?`}
        message={`Menghapus Item Kategori akan menghapus data di dalamnya dan tidak dapat dikembalikan.`}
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

// component Table 
const CategoryItemTable: React.FC<ComponentProps> = ({ router, ...props }) => {
  const statusNetwork = networkStatus()

  const context = useContext<CategoryItemTableContextType>(CategoryItemTableContext)
  const refreshTable = useRefreshTable(CategoryItemTableContext)
  const [openEdit, setOpenEdit] = React.useState(false)
  const [selectedRow, selectRow] = React.useState<CategoryItemType | null>(null)
  const query = createQueryTable<CategoryItemType, CategoryItemPagingParams>({
    page: context.state.params?.page || 0,
    limit: context.state.params?.limit || 10,
    sort: context.state.params?.sort || `createdAt:${'desc'}`,
    name: context.state.params?.name,
  }, getCategoryItemPaging)
  const classes = useStyles()
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  const error = props.db.ePlantation.categoryItem.deleteStatus.error

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      toolAndEquipmentManage: useAccessValue(roleModules, Access.TOOL_AND_EQUIPMENT_MANAGE),
    },
  }
  return (
    <>
      <Table
        Context={CategoryItemTableContext}
        data={query}
        columns={[
          {
            render(row: CategoryItemType) {
              return (
                <TableCard>
                  <TableCardRow col={3}>
                    <Typography variant={'subtitle2'}>Nama Item Kategori</Typography>
                    <Link href={routes.categoryItem + `/${row.id}`} className={'font-semibold no-underline'} color={'#F0B10D'}>{row?.name || '-'}</Link>
                  </TableCardRow>
                  <TableCardRow col={5}>
                    <Typography variant={'subtitle2'}>Deskripsi</Typography>
                    <Typography className={classes.subContent}>{row?.description || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={3}>
                    <Typography variant={'subtitle2'}>Jumlah Master Item</Typography>
                    <Typography className={classes.subContent}>{row?.totalMasterItem || 0}</Typography>
                  </TableCardRow>
                  {access?.master?.toolAndEquipmentManage &&
                    <TableCardRow col={1}>
                      <div className={'flex'}>
                        <div className={'flex-grow'} />
                        <IconButton
                          onClick={() => {
                            selectRow(row)
                            setOpenEdit(true)
                          }}
                        >
                          <CreateOutlinedIcon />
                        </IconButton>
                        <DeleteCategoryItemButton {...props} router={router} data={row} openCloseError={openCloseDeleteError} openCloseSuccess={openCloseDeleteSuccess} />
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
        <CreateOrEditCategoryItemDialog
          {...props}
          router={router}
          openCloseState={[openEdit, setOpenEdit]}
          isEdit={true}
          initEditValue={selectedRow!}
          callback={() => {
            setOpenEdit(false)
            selectRow(null)
            refreshTable()
          }}
        />
      }
      {
        statusNetwork === 'Offline' || error?.code === "409" ?
          <ConfirmationDialog
            disableOuterClick
            variant={'error'}
            open={openCloseDeleteError[0]}
            title={statusNetwork === 'Offline' ? 'Periksa internet atau server anda' : 'Anda tidak dapat menghapus Item Kategori!'}
            message={statusNetwork === 'Offline' ? 'Periksa internet atau server anda' : 'Item Kategori mempunyai Master Item di dalamnya, hapus seluruh Master Item untuk melanjutkan.'}
            onClickOuterDialog={() => openCloseDeleteError[1](true)}
            primaryButtonProps={{
              label: 'Ok',
              onClick: () => openCloseDeleteError[1](false)
            }}
          /> :
          <ConfirmationDialog
            disableOuterClick
            variant={error?.severity}
            open={openCloseDeleteError[0]}
            title={error?.message || 'Error'}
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

      }
      {/* <ConfirmationDialog
        disableOuterClick
        variant={error?.message === 'Kategori item mempunyai Master item di dalamnya,' ? 'error' : error?.severity}
        open={openCloseDeleteError[0]}
        title={error?.message === 'Kategori item mempunyai Master item di dalamnya,' ? 'Anda tidak dapat menghapus Item Kategori!' : (error?.errorDetail?.title || 'Error')}
        message={error?.message === 'Kategori item mempunyai Master item di dalamnya,' ? 'Item Kategori mempunyai master item di dalamnya, hapus seluruh Master Item untuk melanjutkan' : (error?.errorDetail?.message || error?.message)}
        onClickOuterDialog={() => openCloseDeleteError[1](true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => openCloseDeleteError[1](false)
        }}
      /> */}
      <ConfirmationDialog
        disableOuterClick
        variant={'success'}
        open={openCloseDeleteSuccess[0]}
        title={'Item Kategori berhasil dihapus!'}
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

const CategoryItem: React.FC<ComponentProps> = props => {
  const [state, updateContext] = React.useState<TableState<CategoryItemType, Partial<CategoryItemPagingParams>>>({ refreshKey: 0 })

  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])

  return (
    <CategoryItemTableContext.Provider value={{ state, updateContext }}>
      <Container maxWidth={false}>
        <SubActivitiesToolbar {...props} />
        <CategoryItemTable {...props} />
      </Container>
    </CategoryItemTableContext.Provider>
  )
}

export default CategoryItem
