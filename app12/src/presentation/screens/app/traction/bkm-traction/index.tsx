import React, { ChangeEvent, MouseEvent, useContext, useEffect, useState, Fragment } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import ConfirmationDialog from '@components/confirmation-dialog'
import SearchBox, { AdvancedSearch } from '@components/search-box'
import EmptyStateModule from '@app/presentation/components/empty-state'
import {
  TableState, useRefreshTable,
} from '@domain/utils/hooks/material-table'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import { LoadingButton } from '@mui/lab'
import TablePagination from '@mui/material/TablePagination'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import { BlockType } from '@app/model/Block'
import { DivisionType } from '@app/model/Division'
import { Theme } from "@mui/material/styles";
import makeStyles from "@mui/styles/makeStyles";
import { getDateTimeWithMonths } from '@app/presentation/utils/data'
import Paper from '@mui/material/Paper'
import TableContainer from '@mui/material/TableContainer'
import Table from '@mui/material/Table'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import TableBody from '@mui/material/TableBody'
import ItemCheckupTableContext, { ItemCheckupTableContextType } from './context'
import { ItemCheckupPagingParams, ItemCheckupParams, ItemCheckupType } from '@app/model/ItemCheckup'
import PopoverIconButton from '@components/popover-icon-button'
import ListItemIcon from '@mui/material/ListItemIcon'
import MenuItem from '@mui/material/MenuItem'
import CheckIcon from '@mui/icons-material/Check'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import CreateOrEditItemCheckupDialog from './_components/create-or-edit-Itemcheckup'
import CircularIndeterminate from '@app/presentation/components/loading/loading'
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined'
import CircularProgress from '@mui/material/CircularProgress'
import FilterOrgDivItemCategoryMasterItemDialog from './_components/filter-org-div-item-category-masterItem-dialog'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import routes from '@presentation/Routes'
import { useAccessValue } from '@domain/utils/hooks/access'
import Access from '@domain/utils/accesses'

const useStyles = makeStyles((theme: Theme) => ({
  td: { borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },
  th: { borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },

  emptyWrapper: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    flexFlow: "column",
    height: "70vh",
  },
  subContent: {
    color: '#F0B10D',
    fontSize: 14,
    fontWeight: 600,
    textDecoration: 'none'
  },
}))

interface BKMTractionScreenProps extends ComponentProps {
  organizationId?: string
  division?: DivisionType['id']
  block?: BlockType['id']
  title?: string
}

const SearchITemCheckup: React.FC<ComponentProps> = (props) => {
  const context = useContext<ItemCheckupTableContextType>(ItemCheckupTableContext)
  const refreshTable = useRefreshTable(ItemCheckupTableContext)
  const [activeLabel, setActiveLabel] = React.useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    { label: 'Kode Kegiatan', value: null },
    { label: 'Nama Kegiatan', value: null },
    { label: 'Nama Organisasi', value: null },
    { label: 'Nama Divisi', value: null }
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        subActivityAccountNumber: (activeLabel === 'Kode Kegiatan') || (activeLabel === '') ? event.target.value : '',
        subActivityName: activeLabel === 'Nama Kegiatan' ? event.target.value : '',
        organizationName: activeLabel === 'Nama Organisasi' ? event?.target?.value : '',
        divisionName: activeLabel === 'Nama Divisi' ? event?.target?.value : ''
      },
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
        subActivityAccountNumber: advancedSearches.find((advanced) => advanced.label === 'Kode Kegiatan')?.value!,
        subActivityName: advancedSearches.find((advanced) => advanced.label === 'Nama Kegiatan')?.value!,
        organizationName: advancedSearches?.find((advanced) => advanced?.label === 'Nama Organisasi')?.value!,
        divisionName: advancedSearches?.find((advance) => advance?.label === 'Nama Divisi')?.value!
      }
    })
  }, [advancedSearches])


  return <SearchBox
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
          if (advanced.label === 'Kode Kegiatan') {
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
}

const SortingButton: React.FC<ComponentProps> = props => {
  const context = useContext<ItemCheckupTableContextType>(ItemCheckupTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{ color: 'inherit' }}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({ anchorEl, setAnchorEl, handleClose }) => {
        const handleClickItem = (sort: ItemCheckupPagingParams['sort']) => {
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
        const handleClickAway = () => {
          context?.updateContext({
            ...context?.state,
            refreshKey: context?.state?.refreshKey + 1,
            params: {
              ...context?.state?.params,
              sort: null
            }
          })
        }
        return (
          <div>
            <div className={'text-center mb-2 '}>
              <Typography className={'font-bold'}>Urutkan</Typography>
            </div>
            <div>
              <MenuItem
                onClick={() => handleClickItem('user_name:asc')}
                sx={{
                  backgroundColor: selected === 'user_name:asc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'user_name:asc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Nama Penanggung Jawab A-Z</Typography>
                {selected === 'user_name:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('user_name:desc')}
                sx={{
                  backgroundColor: selected === 'user_name:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'user_name:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Nama Penanggung Jawab Z-A</Typography>
                {selected === 'user_name:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('itemCheckups_createdAt:desc')}
                sx={{
                  backgroundColor: selected === 'itemCheckups_createdAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'itemCheckups_createdAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Terakhir Dibuat</Typography>
                {selected === 'itemCheckups_createdAt:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('itemCheckups_updatedAt:desc')}
                sx={{
                  backgroundColor: selected === 'itemCheckups_updatedAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'itemCheckups_updatedAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Terakhir Diubah</Typography>
                {selected === 'itemCheckups_updatedAt:desc' ? CheckList : null}
              </MenuItem>
            </div>
          </div>
        )
      }}
    </PopoverIconButton>
  )
}

const ExportItemCheckupCSVButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()
  const context = useContext<ItemCheckupTableContextType>(ItemCheckupTableContext)
  // const {data, loading, error} = props.db.ePlantation.BKM Traksi.exportCsvStatus
  // const {data, loading, error} = props.db?.ePlantation?.itemCheckup?.

  const payloadParams: ItemCheckupParams = {
    organizationName: context.state.params?.organizationName,
    divisionName: context?.state?.params?.divisionName,
    organizations: context?.state?.params?.organizations?.toString(),
    divisions: context.state?.params?.divisions?.toString(),
    categoryItems: context?.state?.params?.categoryItems?.toString(),
    masterItems: context?.state?.params?.masterItems?.toString(),
    items: context?.state?.params?.items?.toString(),
    sort: context?.state?.params?.sort,
  }

  const [openError, setError] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const handleClick = async () => {
    try {
      await props.dispatch.ePlantation?.item?.checkUp?.exportCheckupCsv({ ...payloadParams })
      setOpen(false)
    } catch (e) {
      setOpen(false)
      setError(true)
    }
  }
  useEffect(() => {
    return () => {
      // props.dispatch.ePlantation.BKM Traksi?.clearStateExportCsv()
    }
  }, [])
  return (
    <>
      <LoadingButton
        variant="contained"
        onClick={() => setOpen(true)}
        className={'whitespace-nowrap px-10'}>Export .csv</LoadingButton>
      <ConfirmationDialog
        open={open}
        title={'Anda yakin akan mengekspor data Item Checkup?'}
        message={'Data Item Checkup akan diekspor dalam format.csv'}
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

    </>
  )
}

const CreateItemCheckupButton: React.FC<BKMTractionScreenProps> = props => {
  const context = useContext<ItemCheckupTableContextType>(ItemCheckupTableContext)
  const openCloseState = React.useState(false)
  const refreshTable = useRefreshTable(ItemCheckupTableContext)
  const [open, setOpenDialog] = openCloseState
  const { data } = props?.db?.ePlantation?.item?.itemDetail
  async function getDataTable() {
    try {
      await props?.dispatch?.ePlantation?.item?.checkUp?.getItemCheckupPaging({
        page: context?.state?.params?.page || 0,
        limit: context?.state?.params?.limit || 10,
        sort: context?.state?.params?.sort || `user_name:asc`,
        subActivityAccountNumber: context?.state?.params?.subActivityAccountNumber,
        subActivityName: context?.state?.params?.subActivityName,
        organizationName: context?.state?.params?.organizationName,
        divisionName: context?.state?.params?.divisionName,
        organizations: context?.state?.params?.organizations?.toString(),
        divisions: context?.state?.params?.divisions?.toString(),
        categoryItems: context?.state?.params?.categoryItems?.toString(),
        masterItems: context?.state?.params?.masterItems?.toString(),
        items: context?.state?.params?.items?.toString(),
      })
    } catch (e) {
    }
  }

  return (
    <>
      <Button
        onClick={() => setOpenDialog(true)}
        className={'whitespace-nowrap px-10'}
      >
        Tambah Aktivitas
      </Button>
      <CreateOrEditItemCheckupDialog
        {...props}
        key={open.toString()}
        bbmBase={data?.bbmBase}
        openCloseState={openCloseState}
        callback={() => {
          refreshTable()
          getDataTable()
        }}
        isEdit={false}
      />
    </>
  )
}


const FilterBKMTraction: React.FC<ComponentProps & { organizations?: string[] }> = props => {
  const openCloseStateFilter = useState(false)
  const [openFilterDialog, setOpenFilterDialog] = openCloseStateFilter
  return (
    <Fragment>
      <Button onClick={() => setOpenFilterDialog(true)} className={'whitespace-nowrap px-8'}>Filter</Button>
      {
        <FilterOrgDivItemCategoryMasterItemDialog {...props} openCloseState={openCloseStateFilter} />
      }
    </Fragment>
  )
}

const BKMTractionToolbar: React.FC<BKMTractionScreenProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const hasManageAccess = useAccessValue(roleModules, Access.BKM_TRACTION_MANAGE)
  return (
    <Box>
      <Box className={'my-4 flex flex-col md:flex-row items-start md:items-center'}>
        <div style={{ flex: 8 }}>
          <Typography variant={'h1'}>BKM Traksi</Typography>
        </div>
      </Box>
      <Box
        className={'my-4 flex flex-col md:flex-row items-start md:items-center'}
      >
        <SearchITemCheckup {...props} />
        <Box mr={1} />
        <SortingButton {...props} />
        <Box mr={1} />
        <FilterBKMTraction {...props} />
        <Box mr={1} />
        <ExportItemCheckupCSVButton {...props} />
        {hasManageAccess &&
          <>
            <Box mr={1} />
            <CreateItemCheckupButton {...props} />
          </>
        }
      </Box>
    </Box>
  )
}

const ItemCheckupTable: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()
  const [curPage, setCurPage] = React.useState(0)
  const refreshTable = useRefreshTable(ItemCheckupTableContext)
  const context = useContext<ItemCheckupTableContextType>(ItemCheckupTableContext)
  const classes = useStyles()
  const [selectRow, setSelectRow] = useState()
  const [selectDeleteRow, setSelectDeleteRow] = useState()
  const [selectedEditRow, setSelectedEditRow] = React.useState<ItemCheckupType | null>(null)
  const [openEdit, setOpenEdit] = useState(false)
  const [selectedDeleteRow, setSelectedDeleteRow] = React.useState<any>()
  const [dialogInfoAfterDelete, setDialogInfoAfterDelete] = React.useState<{ type: 'success' | 'info' | 'error' | 'idle', message: string }>({
    type: 'idle',
    message: ''
  })
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const hasManageAccess = useAccessValue(roleModules, Access.BKM_TRACTION_MANAGE)

  const isValidJsonString = (message: any) => {
    try {
      JSON.parse(message)
      return true
    } catch (e) {
      return false
    }
  }

  const [stateErrorGetData, setStateErrorGetData] = useState()
  async function getDataTable() {
    try {
      await props?.dispatch?.ePlantation?.item?.checkUp?.getItemCheckupPaging({
        page: context?.state?.params?.page || 0,
        limit: context?.state?.params?.limit || 10,
        sort: context?.state?.params?.sort || `user_name:asc`,
        subActivityAccountNumber: context?.state?.params?.subActivityAccountNumber,
        subActivityName: context?.state?.params?.subActivityName,
        organizationName: context?.state?.params?.organizationName,
        divisionName: context?.state?.params?.divisionName,
        organizations: context?.state?.params?.organizations?.toString(),
        divisions: context?.state?.params?.divisions?.toString(),
        categoryItems: context?.state?.params?.categoryItems?.toString(),
        masterItems: context?.state?.params?.masterItems?.toString(),
        items: context?.state?.params?.items?.toString(),
      })
    } catch (e) {
      // setStateErrorGetData(e)
    }
  }

  const { data, loading, error } = props?.db?.ePlantation?.itemCheckup?.itemCheckupPaging
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      getDataTable()
    }, 1000)
    return () => clearTimeout(delayDebounceFn)
  }, [context?.state?.params?.page,
  context?.state?.params?.limit,
  context?.state?.params?.sort,
  context?.state?.params?.subActivityAccountNumber,
  context?.state?.params?.organizationName,
  context?.state?.params?.divisionName,
  context?.state?.params?.subActivityName,
  context?.state?.params?.organizations?.toString(),
  context?.state?.params?.divisions?.toString(),
  context?.state?.params?.categoryItems?.toString(),
  context?.state?.params?.masterItems?.toString(),
  context?.state?.params?.items?.toString()])

  useEffect(() => {
    if (selectedEditRow?.id && !openEdit) {
      setOpenEdit(true)
    }
  }, [selectedEditRow])

  return (
    <>
      {
        data?.docs && data?.docs?.length > 0 ?
          <>
            <TableContainer component={Paper} className="my-5">
              <Table sx={{ minWidth: 650 }} size="small" aria-label="simple table" style={{ position: "relative" }}>
                <TableHead>
                  <TableRow sx={{ background: "#E5E5E5", }}>
                    <TableCell className={classes.th} rowSpan={2}>
                      Penangung Jawab
                    </TableCell>
                    <TableCell className={classes.th} rowSpan={2}>
                      Tanggal
                    </TableCell>
                    <TableCell className={classes.th} rowSpan={2}>
                      Waktu
                    </TableCell>
                    <TableCell className={classes.th} rowSpan={2}>
                      Kode Sub Aktivitas
                    </TableCell>
                    <TableCell className={classes.th} rowSpan={2}>
                      Nama Kegiatan
                    </TableCell>
                    <TableCell className={classes.th} rowSpan={2}>
                      Organisasi
                    </TableCell>
                    <TableCell className={classes.th} rowSpan={2}>
                      Divisi
                    </TableCell>
                    <TableCell className={classes.th} rowSpan={6}>
                      Aksi
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {
                    data?.docs?.map((row: ItemCheckupType, index: number) => {
                      // console.log(row?.id, '<<<dadas')
                      return (
                        <TableRow
                          key={row?.id + `--${index}`}
                          sx={{ borderWidth: 0.5, borderColor: "#E5E5E5" }}
                        >
                          <TableCell className={classes.td} component="th" scope="row">
                            {row?.user?.name || '-'}
                          </TableCell>
                          <TableCell className={classes.td}>
                            {getDateTimeWithMonths(row?.date)}
                          </TableCell>
                          <TableCell className={classes.td}>
                            {row?.time || '-'}
                          </TableCell>
                          <TableCell className={classes.td}>
                            {row?.subActivity?.accountNumber || '-'}
                          </TableCell>
                          <TableCell className={classes.td}>
                            {row?.subActivity?.name || '-'}
                          </TableCell>
                          <TableCell className={classes.td}>
                            {row?.item?.organization?.name || '-'}
                          </TableCell>
                          <TableCell className={classes.td}>
                            {row?.division?.name || '-'}
                          </TableCell>
                          <TableCell className={classes.td} >
                            <div className='flex'>
                              <div style={{ flex: 1 }}>
                                <IconButton onClick={() => {
                                  // console.log(row?.id, '<<id')
                                  props.router.push(routes.bkmTraction + `/${row.id!}`)
                                }}>
                                  <VisibilityOutlined />
                                </IconButton>
                              </div>
                              {
                                hasManageAccess && (
                                  <>
                                    <div style={{ flex: 1 }}>
                                      <IconButton onClick={async () => {
                                        try {
                                          const r = await props?.dispatch?.ePlantation?.item?.checkUp?.getItemCheckupDetail({ id: row?.id! })?.unwrap()
                                          setSelectedEditRow(r?.data?.response)
                                        } catch (error: any) {
                                          setDialogInfoAfterDelete(previousValue => {
                                            return {
                                              ...previousValue,
                                              type: 'error',
                                              message: error?.message || 'Gagal mengambil data!'
                                            }
                                          })
                                        }
                                      }}>
                                        <CreateOutlinedIcon />
                                      </IconButton>
                                    </div>
                                    <IconButton
                                      onClick={() => {
                                        setSelectedDeleteRow(row)
                                      }}
                                    >
                                      <DeleteOutlineOutlinedIcon />
                                    </IconButton>
                                  </>
                                )
                              }

                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })
                  }
                  {
                    loading === true && (
                      <TableRow style={{ position: 'absolute', top: '50%', left: '50%' }}>
                        <TableCell className='text-center' colSpan={12}>
                          <CircularProgress
                            sx={{ position: 'absolute' }}
                          />
                        </TableCell>
                      </TableRow>
                    )
                  }
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              sx={{ marginTop: -3 }}
              {...props}
              component="div"
              rowsPerPageOptions={[
                { value: 10, label: '10' },
                { value: 20, label: '20' },
                { value: 30, label: '30' }
              ]}
              rowsPerPage={context?.state?.params?.limit || 10}
              count={data?.totalDocs || 0}
              page={curPage}
              onPageChange={(e, page) => {
                context?.updateContext({
                  ...context?.state,
                  params: {
                    ...context?.state?.params,
                    page: (page) + 1,
                  }
                })
                setCurPage(page)
              }}
              onRowsPerPageChange={(e) => {
                const val = e?.target?.value as string
                context.updateContext({
                  ...context?.state,
                  params: {
                    ...context?.state?.params,
                    limit: parseInt(val) || 0,
                    page: 1
                  }
                })
                setCurPage(0)
              }}
            />
            {hasManageAccess && <ConfirmationDialog
              disableOuterClick
              open={selectedDeleteRow != undefined}
              title={'Anda yakin ingin menghapus BKM Traksi?'}
              message={'Menghapus BKM Traksi akan menghapus data di dalamnya dan tidak dapat dikembalikan.'}
              variant={'error'}
              onClickOuterDialog={() => {
                setSelectedDeleteRow(undefined)
              }}
              primaryButtonProps={{
                label: 'Hapus',
                onClick: async () => {
                  try {
                    await props.dispatch.ePlantation.item.checkUp.deleteItemCheckup({ id: selectedDeleteRow?.id }).unwrap()
                    setSelectedDeleteRow(undefined)
                    setDialogInfoAfterDelete(previousValue => {
                      return {
                        ...previousValue,
                        type: 'success',
                        message: 'BKM Traksi berhasil dihapus'
                      }
                    })
                  } catch (e: any) {
                    const isValidJson = isValidJsonString(e?.message)
                    setSelectedDeleteRow(undefined)
                    if (isValidJson) {
                      const parsed = JSON.parse(e?.message)
                      setDialogInfoAfterDelete(previousValue => {
                        return {
                          ...previousValue,
                          type: 'error',
                          message: parsed?.message || 'Gagal menghapus BKM Traksi'
                        }
                      })
                    } else {
                      setDialogInfoAfterDelete(previousValue => {
                        return {
                          ...previousValue,
                          type: 'error',
                          message: 'Gagal menghapus BKM Traksi'
                        }
                      })
                    }

                  }
                }
              }}
              secondaryButtonProps={{
                label: 'Batal',
                variant: 'outlined',
                onClick(): void | Promise<void> {
                  setSelectedDeleteRow(undefined)
                }
              }}
            />}

            <ConfirmationDialog
              disableOuterClick
              variant={dialogInfoAfterDelete.type == 'error' ? 'error' : dialogInfoAfterDelete.type == 'idle' ? 'info' : 'success'}
              title={dialogInfoAfterDelete?.message}
              open={dialogInfoAfterDelete.type != 'idle'}
              onClickOuterDialog={() => {
                setSelectedDeleteRow(undefined)
                refreshTable()
                getDataTable()
                setDialogInfoAfterDelete(prev => {
                  return {
                    ...prev,
                    type: 'idle',
                    message: ''
                  }
                })
              }}
              primaryButtonProps={{
                label: 'Ok',
                onClick: () => {
                  setSelectedDeleteRow(undefined)
                  refreshTable()
                  getDataTable()
                  setDialogInfoAfterDelete(prev => {
                    return {
                      ...prev,
                      type: 'idle',
                      message: ''
                    }
                  })
                }
              }}
            />

            {!!selectedEditRow?.id && hasManageAccess && <CreateOrEditItemCheckupDialog
              {...props}
              key={selectedEditRow?.id}
              openCloseState={[openEdit, setOpenEdit]}
              isEdit={true}
              isDetail={true}
              initEditValue={selectedEditRow!}
              callback={() => {
                refreshTable()
                getDataTable()
              }}
            />}


          </>
          :
          <>
            {
              loading
                ?
                <Box style={{ alignItems: "center", display: "flex", justifyContent: "center" }}>
                  <CircularIndeterminate />
                </Box>
                :
                <EmptyStateModule orgName='BKM Traksi' moduleName='BKM Traksi' {...props} />
            }
          </>
      }
    </>
  )
}

const BKMTractionScreen: React.FC<BKMTractionScreenProps> = props => {
  const [state, updateContext] = React.useState<
    TableState<ItemCheckupType, Partial<ItemCheckupPagingParams>>
  >({ refreshKey: 0 })

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const hasReadAccess = useAccessValue(roleModules, Access.BKM_TRACTION_READ)

  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])

  useEffect(() => {
    if (roleModules) {
      if (!hasReadAccess) {
        props?.router?.replace("/404")
      }
    }

  }, [hasReadAccess, roleModules])



  return (
    <Container maxWidth={false}>
      <ItemCheckupTableContext.Provider value={{ state, updateContext }}>
        <BKMTractionToolbar {...props} />
        <ItemCheckupTable {...props} />
      </ItemCheckupTableContext.Provider>
    </Container>
  )

}

export default BKMTractionScreen

