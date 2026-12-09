import React, { ChangeEvent, useContext, useState, useEffect, MouseEvent, Fragment } from 'react'
import { ComponentProps } from "@app/model/ComponentProps"
import Container from "@mui/material/Container"
import Paper from "@mui/material/Paper"
import Grid from "@mui/material/Grid"
import Button from "@mui/material/Button"
import Box from "@mui/material/Box"
import { Theme } from '@mui/material/styles'
import makeStyles from "@mui/styles/makeStyles";
import ListItemAvatar from "@mui/material/ListItemAvatar"
import ListItemText from "@mui/material/ListItemText"
import { OrganisasiNameIcon, DivisionAreaIcon, CalendarIcon, PersonIcon } from "@app/presentation/components/icons"
import _ from 'lodash'
import PMATableContext, { PMATableContextType } from "../contex"
import { getDateTimeArrayIndo } from "@app/presentation/utils/data"
import SearchBox, { AdvancedSearch } from '@components/search-box'
import { TableState, useRefreshTable } from '@domain/utils/hooks/material-table'
import ListItemIcon from '@mui/material/ListItemIcon'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import CheckIcon from '@mui/icons-material/Check'
import ConfirmationDialog from '@components/confirmation-dialog'
import PopoverIconButton from '@components/popover-icon-button'
import { PmaPagingParams, PmaType } from '@app/model/Pma'
import LoadingButton from '@mui/lab/LoadingButton'
import CreateOrEditPMADialog from '@presentation/screens/app/harvest/pma/_components/create-edit-pma-dialog'
import TableBody from '@mui/material/TableBody'
import TableHead from '@mui/material/TableHead'
import Table from '@mui/material/Table'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import { HTTPErrorType, RESTAPIResponse } from '@app/model/ResponseType';
import { TableContainer } from '@mui/material'
import IconButton from '@mui/material/IconButton'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import EmptyStateModule from '@app/presentation/components/empty-state'
import TablePagination from '@mui/material/TablePagination'
import { useEmployeeOptionsAutobox } from '@domain/redux/e-plantation/employee/hook'
import CircularProgress from '@mui/material/CircularProgress'
import { AxiosResponse } from 'axios'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const useStyles = makeStyles((theme: Theme) => ({
  widthAvatar: {
    minWidth: 53,
  },
  td: { borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },
  th: { borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },
}))

const CardPMAScreen: React.FC<ComponentProps> = props => {
  const classes = useStyles()
  const query = props.router.query as { divisionId: string, datePMA: string, foremanId: string }
  const detailDivision = props.db.ePlantation.division.divisionDetail.data
  const getDatePMA = getDateTimeArrayIndo(query?.datePMA)[1] || ''
  const foremanList = useEmployeeOptionsAutobox({ division: query?.divisionId })
  const foremanData = foremanList?.find(r => r?.id === query?.foremanId)

  return (
    <div className='grid'>
      <Paper className={'mx-0 my-10 p-8'} elevation={0} sx={{ backgroundColor: '#f0f0f0', margin: 0 }}>
        <Grid container spacing={0}>
          <Grid item xs={12} md={3}>
            <Box p={1} display={'flex'} alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <OrganisasiNameIcon
                  sx={{
                    fill: "#F4F4F4",
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Nama Organisasi"
                  // @ts-ignore
                  secondary={detailDivision?.organization?.name || '-'}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display={'flex'} alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <DivisionAreaIcon
                  sx={{
                    fill: "#F4F4F4",
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Divisi"
                  // @ts-ignore
                  secondary={detailDivision?.name || '-'}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display={'flex'} alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <CalendarIcon
                  sx={{
                    fill: "#F4F4F4",
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Tanggal"
                  // @ts-ignore
                  secondary={getDatePMA}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display={'flex'} alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <PersonIcon
                  sx={{
                    fill: "#F4F4F4",
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              <Box>
                <ListItemText
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Mandor Panen"
                  // @ts-ignore
                  secondary={foremanData?.label || '-'}
                />
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </div>
  )
}

const SearchPMA: React.FC<ComponentProps> = props => {
  const context = useContext<PMATableContextType>(PMATableContext)
  const refreshTable = useRefreshTable(PMATableContext)
  const [activeLabel, setActiveLabel] = useState('')
  const [advancedSearches, setAdvancedSearches] = useState<AdvancedSearch[]>([
    { label: 'Nama Karyawan', value: null },
    { label: 'NIP', value: null },
    { label: 'Nama Blok', value: null },
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        name: (activeLabel === 'Nama Karyawan') || (activeLabel === '') ? event.target.value : '',
        block: (activeLabel === 'Nama Blok') ? event.target.value : '',
        nip: (activeLabel === 'NIP') ? event.target.value : '',
      }
    })
  }

  const handleSearch = (event: MouseEvent<HTMLButtonElement>) => {
    refreshTable()
  }

  useEffect(() => {
    setAdvancedSearches((prevs) => prevs.map((prev) => {
      if (prev.label === activeLabel) {
        return { ...prev, value: '' }
      }
      return prev
    }))
  }, [activeLabel])

  useEffect(() => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        name: advancedSearches.find((advanced) => advanced.label === 'Nama Karyawan')?.value!,
        block: advancedSearches.find((advanced) => advanced.label === 'Nama Blok')?.value!,
        nip: advancedSearches.find((advanced) => advanced.label === 'NIP')?.value!,
      }
    })
  }, [advancedSearches])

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
            if (advanced.label === 'Nama Karyawan') {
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

const SortingPMA: React.FC<ComponentProps> = props => {
  const context = useContext<PMATableContextType>(PMATableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{ color: 'inherit' }}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({ anchorEl, setAnchorEl, handleClose }) => {
        const handleClickItem = (sort: PmaPagingParams['sort']) => {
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
                onClick={() => handleClickItem('user_nip:asc')}
                sx={{
                  backgroundColor: selected === 'user_nip:asc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'user_nip:asc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>NIP A-Z</Typography>
                {selected === 'user_nip:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('user_nip:desc')}
                sx={{
                  backgroundColor: selected === 'user_nip:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'user_nip:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>NIP Z-A</Typography>
                {selected === 'user_nip:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('pmaEmployees_createdAt:desc')}
                sx={{
                  backgroundColor: selected === 'pmaEmployees_createdAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'pmaEmployees_createdAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Terakhir Dibuat</Typography>
                {selected === 'pmaEmployees_createdAt:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('pmaEmployees_updatedAt:desc')}
                sx={{
                  backgroundColor: selected === 'pmaEmployees_updatedAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'pmaEmployees_updatedAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Terakhir Diubah</Typography>
                {selected === 'pmaEmployees_updatedAt:desc' ? CheckList : null}
              </MenuItem>
            </div>
          </div>
        )
      }}
    </PopoverIconButton>
  )
}

const ExportPMAXlsButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()
  const q = props?.router?.query as { divisionId: string, datePMA: string, foremanId: string }
  const { data, loading, error } = props.db.ePlantation.pma.exportCsvStatus
  const [openError, setError] = React.useState(false)
  const dataLength = props.db.ePlantation.pma.pmaPaging.data?.docs
  const [open, setOpen] = React.useState(false)
  const handleClick = async () => {
    try {
      await props.dispatch.ePlantation.pma.exportPmaCsv({ divisionId: q?.divisionId, date: q?.datePMA, foremanId: q?.foremanId }).unwrap()
      setOpen(false)
    } catch (e) {
      setOpen(false)
      setError(true)
    }
  }
  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.pma.clearStateExportPmaCsv()
    }
  }, [])
  return (
    <>
      <LoadingButton
        loading={loading}
        onClick={() => setOpen(true)}
        className={'whitespace-nowrap px-10'}
        variant={'contained'}
        disabled={dataLength?.length === 0}
      >
        Export.xls
      </LoadingButton>
      <ConfirmationDialog
        open={open}
        title={'Anda yakin akan mengekspor data PMA?'}
        message={'Data PMA akan diekspor dalam format.xls'}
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


const DeletePMA: React.FC<ComponentProps & {
  data: any,
  openCloseError: [boolean, (data: boolean) => void],
  openCloseSuccess: [boolean, (data: boolean) => void],
}> = ({ dispatch, data, ...props }) => {
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    dispatch.ePlantation.pma.clearStateDeletePma()
  }
  const handleDelete = async () => {
    try {
      await dispatch.ePlantation.pma.deletePma({ id: data?.id! }).unwrap()
      props.openCloseSuccess[1](true)
      setOpenDialog(false)
    } catch (e) {
      setOpenDialog(false)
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
        title={'Anda yakin ingin menghapus PMA?'}
        message={'Menghapus PMA akan menghapus data di dalamnya dan tidak dapat dikembalikan.'}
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

const CreatePMA: React.FC<ComponentProps> = props => {
  const openCloseState = React.useState(false)
  const [curPage, setCurPage] = React.useState(0)
  const [open, setOpenDialog] = openCloseState
  const q = props.router.query as { divisionId: string, datePMA: string, foremanId: string }
  async function getDataTable() {
    await props.dispatch.ePlantation.pma.getPmaPaging({
      divisionId: q?.divisionId,
      date: q?.datePMA,
      foremanId: q?.foremanId,
      limit: 10,
      page: curPage
    })
  }

  return (
    <>
      <Button onClick={() => setOpenDialog(true)} className={'whitespace-nowrap px-14'}>
        Tambah Karyawan
      </Button>
      {q?.divisionId &&
        <CreateOrEditPMADialog
          {...props}
          openCloseState={openCloseState}
          callback={() => {
            // refreshTable()
            getDataTable()
          }}
        />
      }
    </>
  )
}


const TablePMA: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const context = useContext<PMATableContextType>(PMATableContext)
  const classes = useStyles()
  const [curPage, setCurPage] = React.useState(0)
  const { data, loading } = props.db.ePlantation.pma.pmaPaging
  const [errorPaging, setErrorPaging] = React.useState(false)
  const q = props.router.query as { divisionId: string, datePMA: string, foremanId: string }
  const refreshTable = useRefreshTable(PMATableContext)
  const [stateError, setStateError] = useState(false)

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    harvest: {
      pmaManage: useAccessValue(roleModules, Access.PMA_MANAGE),
    },
  }
  async function getDataTable() {
    try {
      await props.dispatch.ePlantation.pma.getPmaPaging({
        foremanId: q?.foremanId,
        divisionId: q?.divisionId,
        date: q?.datePMA,
        page: context?.state?.params?.page || curPage,
        limit: context?.state?.params?.limit || 10,
        sort: context?.state?.params?.sort || `user_nip:asc`,
        name: context?.state?.params?.name,
        nip: context?.state?.params?.nip,
        block: context?.state?.params?.block
      }).unwrap()
    } catch (e) {
      setErrorPaging(true)
    }
  }
  const [openEdit, setOpenEdit] = React.useState(false)
  const [selectedEditRow, setSelectedEditRow] = React.useState<any>()
  const error = props.db.ePlantation.pma.deleteStatus?.error as HTTPErrorType
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (q?.divisionId && q?.datePMA) {
        getDataTable()
      }
    }, 1000);
    return () => clearTimeout(delayDebounceFn);
  }, [q?.divisionId, q?.datePMA, q?.foremanId, context?.state?.params?.sort, context?.state?.params?.page, context?.state?.params?.limit, context?.state?.params?.name, context?.state?.params?.nip, context?.state?.params?.block])
  return (
    data?.docs && data?.docs?.length > 0 ?
      <>
        <div style={{ display: 'grid', marginBottom: 20 }}>
          <TableContainer component={Paper}>
            <Table size="small" aria-label="simple table" style={{ position: "relative" }}>
              <TableHead>
                <TableRow sx={{ background: '#E5E5E5' }}>
                  <TableCell className={classes.th} rowSpan={2}>NIP</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Nama</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Blok</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Tahun Tanam</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Ancak</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Pokok Diperiksa</TableCell>
                  {['Buah/Janjang'].map((e) => (
                    <TableCell className={classes.th} align="center" colSpan={2} key={e}>{e}</TableCell>
                  ))}
                  {['Brondolan tidak Dikutip (Butir)'].map((e) => (
                    <TableCell className={classes.th} align="center" colSpan={2} key={e}>{e}</TableCell>
                  ))}
                  {['Pelepah (Pokok)'].map((e) => (
                    <TableCell className={classes.th} align="center" colSpan={2} key={e}>{e}</TableCell>
                  ))}
                  {['Persentase'].map((e) => (
                    <TableCell className={classes.th} align="center" colSpan={2} key={e}>{e}</TableCell>
                  ))}
                  {access?.harvest?.pmaManage &&
                    <TableCell className={classes.th} rowSpan={2}>Aksi</TableCell>
                  }
                </TableRow>
                <TableRow sx={{ background: '#E5E5E5' }}>
                  {
                    ['Buah/Janjang'].map((i) => (
                      <Fragment key={i}>
                        <TableCell className={classes.th}>{'Tidak Dipanen'}</TableCell>
                        <TableCell className={classes.th}>{'Matahari'}</TableCell>
                      </Fragment>
                    ))
                  }
                  {
                    ['Brondolan tidak Dikutip (Butir)'].map((i) => (
                      <Fragment key={i}>
                        <TableCell className={classes.th}>{'Di Piringan dan Pasar Pikul'}</TableCell>
                        <TableCell className={classes.th}>{'Di TPH'}</TableCell>
                      </Fragment>
                    ))
                  }
                  {
                    ['Pelepah (Pokok)'].map((i) => (
                      <Fragment key={i}>
                        <TableCell className={classes.th}>{'Sengkleh'}</TableCell>
                        <TableCell className={classes.th}>{'Di Piringan'}</TableCell>
                      </Fragment>
                    ))
                  }
                  {
                    ['Persentase'].map((i) => (
                      <Fragment key={i}>
                        <TableCell className={classes.th}>{'Buah tinggal per Pokok'}</TableCell>
                        <TableCell className={classes.th}>{'Brondolan per Pokok'}</TableCell>
                      </Fragment>
                    ))
                  }
                </TableRow>
              </TableHead>
              <TableBody>
                {
                  data?.docs && data?.docs?.map((row: any, i) => {
                    return (
                      <>
                        <TableRow
                          key={`${i}`}
                          sx={{ borderWidth: 0.5, borderColor: "#E5E5E5" }}
                        >
                          <TableCell className={classes.td} component="th" scope="row">{row?.user?.nip || '-'}</TableCell>
                          <TableCell className={classes.td} >{row?.user?.name || '-'}</TableCell>
                          <TableCell className={classes.td} >{row?.block?.code || '-'}</TableCell>
                          <TableCell className={classes.td} >{row?.plantingYear || '-'}</TableCell>
                          <TableCell className={classes.td} >{row?.ancak || 0}</TableCell>
                          <TableCell className={classes.td} >{row?.checkedTree || 0}</TableCell>
                          {
                            ['Buah/Janjang'].map(
                              (_, i) => {
                                return (
                                  <Fragment key={_}>
                                    <TableCell className={classes.td} >{row?.notHarvestFruit || 0}</TableCell>
                                    <TableCell className={classes.td} >{row?.sunFruit || 0}</TableCell>
                                  </Fragment>
                                )
                              })}
                          {
                            ['Brondolan tidak Dikutip (Butir)'].map(
                              (_, i) => {
                                return (
                                  <Fragment key={_}>
                                    <TableCell className={classes.td} >{row?.looseOnPlateAndPikul || 0}</TableCell>
                                    <TableCell className={classes.td} >{row?.looseOnTph || 0}</TableCell>
                                  </Fragment>
                                )
                              })}
                          {
                            ['Pelepah (Pokok)'].map(
                              (_, i) => {
                                return (
                                  <Fragment key={_}>
                                    <TableCell className={classes.td} >{row?.brokenMidrib || 0}</TableCell>
                                    <TableCell className={classes.td} >{row?.onPlateMidrib || 0}</TableCell>
                                  </Fragment>
                                )
                              })}
                          {
                            ['Persentase)'].map(
                              (_, i) => {
                                return (
                                  <Fragment key={_}>
                                    <TableCell className={classes.td} >{row?.remainingFruitTree || 0}</TableCell>
                                    <TableCell className={classes.td} >{row?.brondolanEachTree || 0}</TableCell>
                                  </Fragment>
                                )
                              })}

                          {access?.harvest?.pmaManage &&
                            <TableCell className={classes.td}>
                              <div className={'flex'}>
                                <div className={'flex-grow'} />
                                <IconButton
                                  onClick={async () => {
                                    try {
                                      const res: AxiosResponse<RESTAPIResponse<PmaType>> = await props.dispatch.ePlantation.pma.getPmaDetail({ id: row?.id }).unwrap()
                                      const detail = res.data.response
                                      setSelectedEditRow(detail)
                                      setOpenEdit(true)
                                    } catch (e) {
                                      setStateError(true)
                                    }

                                  }}
                                >
                                  <CreateOutlinedIcon />
                                </IconButton>
                                <DeletePMA
                                  {...props}
                                  router={props.router}
                                  data={row}
                                  openCloseError={openCloseDeleteError}
                                  openCloseSuccess={openCloseDeleteSuccess}
                                />
                              </div>
                            </TableCell>
                          }
                        </TableRow>
                      </>
                    )
                  })
                }
                {
                  loading === true && (
                    <TableRow style={{ position: "absolute", top: "50%", left: "50%" }}>
                      <TableCell className={'text-center'} colSpan={12} >
                        <CircularProgress sx={{
                          position: 'absolute',
                        }}
                        />
                      </TableCell>
                    </TableRow>
                  )
                }
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            {...props}
            component="div"
            rowsPerPageOptions={[
              { value: 10, label: "10" },
              { value: 20, label: "20" },
              { value: 30, label: "30" },
              // { value: 20, label: "20" },
            ]}
            rowsPerPage={context?.state?.params?.limit || 10}
            count={
              data?.totalDocs}
            page={curPage}
            onPageChange={(e, page) => {
              context.updateContext({
                ...context.state,
                params: {
                  ...context.state?.params,
                  page: (page) + 1,
                }
              })
              setCurPage(page)
            }}
            onRowsPerPageChange={(e) => {
              const val = e?.target?.value as string
              context.updateContext({
                ...context.state,
                params: {
                  ...context.state?.params,
                  limit: _.parseInt(val) || 0,
                  page: 1
                }
              })
              setCurPage(0)
            }}
          />
        </div>
        {access?.harvest?.pmaManage &&
          <CreateOrEditPMADialog
            {...props}
            router={props.router}
            openCloseState={[openEdit, setOpenEdit]}
            isEdit={true}
            // @ts-ignore
            initEditValue={selectedEditRow!}
            callback={() => {
              refreshTable()
              getDataTable()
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
                  props?.router?.replace("/404")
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
          title={'PMA berhasil dihapus!'}
          onClickOuterDialog={() => openCloseDeleteSuccess[1](true)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              getDataTable()
              openCloseDeleteSuccess[1](false)
            }
          }}
        />
      </>
      :
      <EmptyStateModule orgName='PMA' moduleName="" {...props} />
  )
}


const PMAToolbar: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    harvest: {
      pmaManage: useAccessValue(roleModules, Access.PMA_MANAGE),
    },
  }
  return (
    <>
      <Box
        className={'my-1 flex flex-col md:flex-row items-start md:items-center'}>
        <SearchPMA {...props} />
        <Box mr={1} />
        <SortingPMA {...props} />
        <Box mr={1} />
        <ExportPMAXlsButton {...props} />
        {access?.harvest?.pmaManage &&
          <>
            <Box mr={1} />
            <CreatePMA {...props} />
          </>
        }
      </Box>
    </>
  )
}

const ListPMAScreen: React.FC<ComponentProps> = props => {
  const [state, updateContext] = useState<TableState<PmaType, Partial<PmaPagingParams>>>({ refreshKey: 0 })

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    harvest: {
      pmaRead: useAccessValue(roleModules, Access.PMA_READ),
    },
  }
  useEffect(() => {
    if (access?.harvest?.pmaRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.harvest?.pmaRead])
  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])

  return (
    access?.harvest?.pmaRead ?
      <PMATableContext.Provider value={{ state, updateContext }}>
        <Container maxWidth={false}>
          <CardPMAScreen {...props} />
          <PMAToolbar {...props} />
          <TablePMA {...props} />
        </Container>
      </PMATableContext.Provider>
      :
      <></>
  )

}

export default ListPMAScreen