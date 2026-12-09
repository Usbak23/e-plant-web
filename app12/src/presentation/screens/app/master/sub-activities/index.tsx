import { ComponentProps } from '@app/model/ComponentProps'
import React, { ChangeEvent, MouseEvent, useEffect, Fragment, useState } from 'react'
import Table from '@components/table'
import SearchBox, { AdvancedSearch } from '@components/search-box'
import CheckIcon from '@mui/icons-material/Check'
import PopoverIconButton from '@app/presentation/components/popover-icon-button'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import makeStyles from '@mui/styles/makeStyles'
import SubActivityTableContext, { SubActivityTableContextType } from './context'
import { createQueryTable, TableState, useRefreshTable } from '@domain/utils/hooks/material-table'
import { useContext } from 'react'
import { SubActivityPagingParams, SubActivityType } from '@app/model/SubActivity'
import TableCardRow from '@app/presentation/components/table-card-row'
import TableCard from '@app/presentation/components/table-card'
import ListItemIcon from '@mui/material/ListItemIcon'
import MenuItem from '@mui/material/MenuItem'
import Container from '@mui/material/Container'
import LoadingButton from '@mui/lab/LoadingButton'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import Button from '@mui/material/Button'
import CreateOrEditSubActivityDialog from '../sub-activities/_components'
import { getSubActivityPaging } from '@domain/redux/e-plantation/sub-activity/actions'
import IconButton from '@mui/material/IconButton'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import FilterCategorySubCategoryDivDialog from './_components/filter-category-subCategory-dialog'

type Theme = any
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


const SearchSubActivity: React.FC<ComponentProps> = props => {
  const context = useContext<SubActivityTableContextType>(SubActivityTableContext)
  const refreshTable = useRefreshTable(SubActivityTableContext)
  const [activeLabel, setActiveLabel] = React.useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    { label: 'Nama Sub Aktivitas', value: null },
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        name: (activeLabel === 'Nama Sub Aktivitas') || (activeLabel === '') ? event.target.value : '',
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
        name: advancedSearches.find((advanced) => advanced.label === 'Nama Sub Aktivitas')?.value!,
      }
    })
  }, [advancedSearches.find((advanced) => advanced.label === 'Nama Sub Aktivitas')?.value])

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
            if (advanced.label === 'Nama Sub Aktivitas') {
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

const SortingButton: React.FC<ComponentProps> = props => {
  const context = useContext<SubActivityTableContextType>(SubActivityTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{ color: 'inherit' }}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({ anchorEl, setAnchorEl, handleClose }) => {
        const handleClickItem = (sort: SubActivityPagingParams['sort']) => {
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
                <Typography sx={{ color: 'inherit' }}>Sub Aktivitas A-Z</Typography>
                {selected === 'name:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('name:desc')}
                sx={{
                  backgroundColor: selected === 'name:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'name:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Sub Aktivitas Z-A</Typography>
                {selected === 'name:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('createdAt:desc')}
                sx={{
                  backgroundColor: selected === 'createdAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'createdAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                {/* name:asc, name:desc, createdAt:asc, createdAt:desc */}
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

const FilterSubactivity: React.FC<ComponentProps> = props => {
  const openCloseStateFilter = useState(false)
  const [openFilterDialog, setOpenFilterDialog] = openCloseStateFilter
  return (
    <Fragment>
      <Button onClick={() => setOpenFilterDialog(true)} className={'whitespace-nowrap px-8'}>Filter
      </Button>
      {
        <FilterCategorySubCategoryDivDialog {...props} openCloseState={openCloseStateFilter} />
      }
    </Fragment>
  )
}


const ExportConstCsvButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const { loading, error, data } = props.db.ePlantation.subActivity.exportCsvStatus
  const [openError, setError] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const handleClick = async () => {
    try {
      await props.dispatch.ePlantation.subActivity.exportSubActivitiesCsv({}).unwrap()
      setOpen(false)
    } catch (e) {
      setOpen(false)
      setError(true)
    }
  }

  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.subActivity.clearStateExportSubActivitiesCsv()
    }
  }, [])
  return (
    <>
      <LoadingButton
        loading={loading}
        onClick={() => setOpen(true)}
        className={'whitespace-nowrap px-7'}
        sx={{
          color: '#FFFF',
          backgroundColor: '#24272B',
          '&: hover': {
            backgroundColor: '#24272B',
            color: '#FFF'
          }
        }}
      >
        Export .csv
      </LoadingButton>
      <ConfirmationDialog
        open={open}
        title={'Anda yakin akan mengekspor data Sub Aktivitas?'}
        message={'Data Sub Aktivitas akan diekspor dalam format.csv'}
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

const DownloadTemplateButton: React.FC<ComponentProps> = props => {
  const { loading } = props.db.ePlantation.subActivity.downloadTemplateStatus || { loading: false }
  
  const handleClick = async () => {
    try {
      await props.dispatch.ePlantation.subActivity.downloadTemplateSubActivity({}).unwrap()
    } catch (e) {
      console.error('Download template failed:', e)
    }
  }

  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.subActivity.clearStateDownloadTemplateSubActivity()
    }
  }, [])

  return (
    <LoadingButton
      loading={loading}
      onClick={handleClick}
      className={'whitespace-nowrap px-7'}
      sx={{
        color: '#FFFF',
        backgroundColor: '#1976d2',
        '&: hover': {
          backgroundColor: '#1565c0',
          color: '#FFF'
        }
      }}
    >
      Template
    </LoadingButton>
  )
}

const ImportButton: React.FC<ComponentProps> = props => {
  const refreshTable = useRefreshTable(SubActivityTableContext)
  const { loading, error } = props.db.ePlantation.subActivity.importStatus || { loading: false, error: null }
  const [openError, setError] = React.useState(false)
  const [openSuccess, setSuccess] = React.useState(false)
  const [importResult, setImportResult] = React.useState<any>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      const result = await props.dispatch.ePlantation.subActivity.importSubActivity({ file }).unwrap()
      setImportResult(result)
      setSuccess(true)
      refreshTable()
    } catch (e) {
      setError(true)
    }
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.subActivity.clearStateImportSubActivity()
    }
  }, [])



  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls"
        style={{ display: 'none' }}
        onChange={handleFileSelect}
      />
      <LoadingButton
        loading={loading}
        onClick={() => fileInputRef.current?.click()}
        className={'whitespace-nowrap px-7'}
        sx={{
          color: '#FFFF',
          backgroundColor: '#2e7d32',
          '&: hover': {
            backgroundColor: '#1b5e20',
            color: '#FFF'
          }
        }}
      >
        Import Excel
      </LoadingButton>
      
      <ConfirmationDialog
        open={openSuccess}
        title={'Import Berhasil!'}
        message={importResult ? `Berhasil: ${importResult.successCount}, Gagal: ${importResult.errorCount} dari ${importResult.totalRows} data` : ''}
        variant={'success'}
        onClickOuterDialog={() => setSuccess(false)}
        primaryButtonProps={{
          label: 'OK',
          onClick: () => setSuccess(false)
        }}
      />
      
      <ConfirmationDialog
        open={openError}
        title={'Import Gagal'}
        message={error?.message || 'Terjadi kesalahan saat import data'}
        variant={'error'}
        onClickOuterDialog={() => setError(false)}
        primaryButtonProps={{
          label: 'OK',
          onClick: () => setError(false)
        }}
      />
    </>
  )
}

const CreateCostButton: React.FC<ComponentProps> = props => {
  const openCloseState = React.useState(false)
  const refreshTable = useRefreshTable(SubActivityTableContext)
  const [open, setOpenDialog] = openCloseState
  return (
    <>
      <Button onClick={() => setOpenDialog(true)} className={'whitespace-nowrap px-11'}>
        Tambah Sub Aktivitas
      </Button>
      <CreateOrEditSubActivityDialog
        {...props}
        openCloseState={openCloseState}
        callback={refreshTable}
      />
    </>
  )
}

const SubActivitiesToolbar: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const isSuperAdmin = props?.db?.user?.currentUser?.data?.role?.isSuperAdmin
  const access = {
    master: {
      subActivityManage: useAccessValue(roleModules, Access.SUBACTIVITY_MANAGE),
    },
  }
  return (
    <Box className={'my-4 flex flex-col md:flex-row items-start md:items-center'}>
      <Typography variant={'h1'} className={'whitespace-nowrap'}>Sub Aktivitas</Typography>
      <Box mr={15} />
      <SearchSubActivity {...props} />
      <Box mr={1} />
      <SortingButton {...props} />
      <Box mr={1} />
      <FilterSubactivity {...props} />
      <Box mr={1} />
      <ExportConstCsvButton {...props} />
      {isSuperAdmin && (
        <>
          <Box mr={1} />
          <DownloadTemplateButton {...props} />
          <Box mr={1} />
          <ImportButton {...props} />
        </>
      )}
      {access?.master?.subActivityManage &&
        <>
          <Box mr={1} />
          <CreateCostButton {...props} />
        </>
      }
    </Box>
  )
}

const DeleteSubActivityButton: React.FC<ComponentProps &
{
  data: SubActivityType,
  openCloseError: [boolean, (data: boolean) => void],
  openCloseSuccess: [boolean, (data: boolean) => void],
}> = ({ dispatch, data, ...props }) => {
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    dispatch.ePlantation.subActivity.clearStateDeleteSubActivity()
  }
  const handleDelete = async () => {
    try {
      await dispatch.ePlantation.subActivity.deleteSubActivity({ id: data?.id }).unwrap()
      props.openCloseSuccess[1](true)
      setOpenDialog(false)
    } catch (e) {
      setDialogError(true)
      setOpenDialog(false)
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
        title={`Anda yakin ingin menghapus Sub Aktivitas?`}
        message={`Menghapus Sub Aktivitas akan menghapus data di dalamnya dan tidak dapat dikembalikan.`}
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

const SubActivityTable: React.FC<ComponentProps> = ({ router, ...props }) => {
  const statusNetwork = networkStatus()
  const context = useContext<SubActivityTableContextType>(SubActivityTableContext)
  const refreshTable = useRefreshTable(SubActivityTableContext)
  const [openEdit, setOpenEdit] = React.useState(false)
  const [selectedEditRow, setSelectedEditRow] = React.useState<SubActivityType | null>(null)

  useEffect(() => { 
    refreshTable()
  }, [context?.state?.params?.category?.toString(), context?.state?.params?.subCategory?.toString()])

  const query = createQueryTable<SubActivityType, SubActivityPagingParams>({
    page: context.state.params?.page || 0,
    limit: context.state.params?.limit || 10,
    sort: context.state.params?.sort || `createdAt:${'desc'}`,
    name: context.state.params?.name,
    category: context?.state?.params?.category?.toString() || '',
    subCategory: context?.state?.params?.subCategory?.toString() || ''
  }, getSubActivityPaging)
  const classes = useStyles()
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  const error = props.db.ePlantation.cost.deleteStatus?.error

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      subActivityManage: useAccessValue(roleModules, Access.SUBACTIVITY_MANAGE),
    },
  }
  return (
    <>
      <Table
        Context={SubActivityTableContext}
        data={query}
        columns={[
          {
            render(row: SubActivityType) {
              return (
                <TableCard>
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>Nomor</Typography>
                    <Typography className={classes.subContent}>{row?.accountNumber || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={3}>
                    <Typography variant={'subtitle2'}>Nama Sub Aktivitas</Typography>
                    <Typography className={classes.subContent}>{row?.name || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={4}>
                    <Typography variant={'subtitle2'}>Deskripsi</Typography>
                    <Typography className={classes.subContent}>{row?.description || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>Kategori</Typography>
                    <Typography className={classes.subContent}>{row?.category || '-'}</Typography>
                  </TableCardRow>
                  {access?.master?.subActivityManage &&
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
                        <DeleteSubActivityButton {...props} router={router} data={row} openCloseError={openCloseDeleteError} openCloseSuccess={openCloseDeleteSuccess} />
                      </div>
                    </TableCardRow>
                  }
                </TableCard>
              )
            }
          }
        ]}
      />
      {access?.master?.subActivityManage &&
        <CreateOrEditSubActivityDialog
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
          message={error?.errorDetail?.message || '-'}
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
          message={error?.errorDetail?.message || '-'}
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
        title={'Sub Aktivitas berhasil dihapus!'}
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

const SubActivitiesScreen: React.FC<ComponentProps> = props => {
  const [state, updateContext] = React.useState<TableState<SubActivityType, Partial<SubActivityPagingParams>>>({ refreshKey: 0 })

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      subActivityRead: useAccessValue(roleModules, Access.SUBACTIVITY_READ),
    },
  }
  useEffect(() => {
    if (access?.master?.subActivityRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.master?.subActivityRead])

  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])
  return (
    access?.master?.subActivityRead ?
      <SubActivityTableContext.Provider value={{ state, updateContext }}>
        <Container maxWidth={false}>
          <SubActivitiesToolbar {...props} />
          <SubActivityTable {...props} />
        </Container>
      </SubActivityTableContext.Provider>
      :
      <></>
  )
}

export default SubActivitiesScreen