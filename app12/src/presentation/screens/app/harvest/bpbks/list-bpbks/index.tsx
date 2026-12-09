import React, { ChangeEvent, useContext, useState, useEffect, MouseEvent, Fragment } from 'react'
import { ComponentProps } from "@app/model/ComponentProps"
import * as Config from '@root/Config'
import Container from "@mui/material/Container"
import Paper from "@mui/material/Paper"
import Grid from "@mui/material/Grid"
import Button from "@mui/material/Button"
import Box from "@mui/material/Box"
import { Theme } from '@mui/material/styles'
import makeStyles from "@mui/styles/makeStyles";
import ListItemAvatar from "@mui/material/ListItemAvatar"
import ListItemText from "@mui/material/ListItemText"
import { OrganisasiNameIcon, DivisionAreaIcon, CalendarIcon, PersonIcon, JumlahJanjangIcon } from "@app/presentation/components/icons"
import _ from 'lodash'
import BPBKSTableContext, { BPBKSTableContextType } from "../contex"
import { months } from "@app/presentation/utils/data"
import SearchBox, { AdvancedSearch } from '@components/search-box'
import { TableState, useRefreshTable } from '@domain/utils/hooks/material-table'
import ListItemIcon from '@mui/material/ListItemIcon'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import CheckIcon from '@mui/icons-material/Check'
import ConfirmationDialog from '@components/confirmation-dialog'
import PopoverIconButton from '@components/popover-icon-button'
import { BPBKSPagingParams, BPBKSType, DocsType, AdditionalBPBKSType } from '@app/model/Bpbks'
import LoadingButton from '@mui/lab/LoadingButton'
import CreateOrEditBPBKSDialog from '../_components/create-edit-bpbks-dialog'
import TableBody from '@mui/material/TableBody'
import TableHead from '@mui/material/TableHead'
import Table from '@mui/material/Table'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import { HTTPErrorType } from '@app/model/ResponseType'
import { TableContainer } from '@mui/material'
import IconButton from '@mui/material/IconButton'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import EmptyStateModule from '@app/presentation/components/empty-state'
import TablePagination from '@mui/material/TablePagination'
import CircularProgress from '@mui/material/CircularProgress'
import CircularIndeterminate from '@app/presentation/components/loading/loading';
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import { useEmployeeOptionsAutobox } from '@domain/redux/e-plantation/employee/hook'
import PhotoCell from '../_components/photo-cell'

const useStyles = makeStyles((theme: Theme) => ({
  widthAvatar: {
    minWidth: 53,
  },
  pageContent: {
    margin: theme.spacing(5),
    padding: theme.spacing(3)
  },
  td: { borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },
  th: { borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },

  emptyWrapper: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    flexFlow: "column",
    height: "70vh",
  },
}))

const CardBPBKSScreen: React.FC<ComponentProps> = props => {
  const classes = useStyles()
  const detailDivision = props.db.ePlantation.division.divisionDetail.data
  const query = props.router.query as { divisionId: string, dateBpbks: string, foremanId: string }
  const getDateBPKBS = query?.dateBpbks?.split('-') || ''
  const numberMonth = _.toNumber(getDateBPKBS[1]) - 1
  const foremanList = useEmployeeOptionsAutobox({ division: query?.divisionId })
  const foremanData = foremanList?.find(r => r?.id === query?.foremanId)
  const { data } = props.db.ePlantation.bpbks.bpbksList
  const totalJanjangPanen = data?.bpbks?.totalLength || 0
  const totalJanjangKirim =
    data?.bpbks?.totalReadyToSend ??
    (data?.docs || []).reduce((acc: number, row: DocsType) => {
      const numLength = Number(row?.numberOfLength) || 0
      const rawFruit = Number(row?.rawFruitChecked) || 0
      const rottenFruit = Number(row?.rottenFruitChecked) || 0
      const lateRipe = Number(row?.lateRipeChecked) || 0
      const abnormalFruit = Number(row?.abnormalFruitChecked) || 0
      const readyToSend = Math.max(0, numLength - rawFruit - rottenFruit - lateRipe - abnormalFruit)
      return acc + readyToSend
    }, 0)
  return (
    <div className='grid'>
      <Paper className={'mx-0 my-10 px-8 pt-4 pb-8'} elevation={0} sx={{ backgroundColor: '#f0f0f0', margin: 0 }}>
        <Grid container spacing={0} mt={2}>
          <Grid item xs={12} md={2}>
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
          <Grid item xs={12} md={2}>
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
          <Grid item xs={12} md={2}>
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
                  secondary={`${getDateBPKBS[2]} ${months[numberMonth]} ${getDateBPKBS[0]}`}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={2}>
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
          <Grid item xs={12} md={2}>
            <Box p={1} display={'flex'} alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <JumlahJanjangIcon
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
                  primary="Jumlah Janjang Panen"
                  secondary={totalJanjangPanen}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={2}>
            <Box p={1} display={'flex'} alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <JumlahJanjangIcon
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
                  primary="Jumlah Janjang Kirim"
                  secondary={totalJanjangKirim}
                />
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </div>
  )
}

const SearchBPBKS: React.FC<ComponentProps> = props => {
  const context = useContext<BPBKSTableContextType>(BPBKSTableContext)
  const refreshTable = useRefreshTable(BPBKSTableContext)
  const [activeLabel, setActiveLabel] = useState('')
  const [advancedSearches, setAdvancedSearches] = useState<AdvancedSearch[]>([
    { label: 'No. Potong', value: null },
    { label: 'NIP', value: null },
    { label: 'Nama Pemanen', value: null },
    { label: 'Nama Blok', value: null },
    { label: 'TPH', value: null },
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        cutNumber: (activeLabel === 'No. Potong') || (activeLabel === '') ? event.target.value : '',
        nip: (activeLabel === 'NIP') ? event.target.value : '',
        name: (activeLabel === 'Nama Pemanen') ? event.target.value : '',
        block: (activeLabel === 'Nama Blok') ? event.target.value : '',
        tph: (activeLabel === 'TPH') ? event.target.value : '',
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
        cutNumber: advancedSearches.find((advanced) => advanced.label === 'No. Potong')?.value!,
        nip: advancedSearches.find((advanced) => advanced.label === 'NIP')?.value!,
        name: advancedSearches.find((advanced) => advanced.label === 'Nama Pemanen')?.value!,
        block: advancedSearches.find((advanced) => advanced.label === 'Nama Blok')?.value!,
        tph: advancedSearches.find((advanced) => advanced.label === 'TPH')?.value!,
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
            if (advanced.label === 'No. Potong') {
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

const SortingBPBKS: React.FC<ComponentProps> = props => {
  const context = useContext<BPBKSTableContextType>(BPBKSTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{ color: 'inherit' }}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({ anchorEl, setAnchorEl, handleClose }) => {
        const handleClickItem = (sort: BPBKSPagingParams['sort']) => {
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
                onClick={() => handleClickItem('bpbksTphs_cutNumber:asc')}
                sx={{
                  backgroundColor: selected === 'bpbksTphs_cutNumber:asc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'bpbksTphs_cutNumber:asc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>No. Potong A-Z</Typography>
                {selected === 'bpbksTphs_cutNumber:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('bpbksTphs_cutNumber:desc')}
                sx={{
                  backgroundColor: selected === 'bpbksTphs_cutNumber:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'bpbksTphs_cutNumber:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>No. Potong Z-A</Typography>
                {selected === 'bpbksTphs_cutNumber:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('bpbksTphs_createdAt:desc')}
                sx={{
                  backgroundColor: selected === 'bpbksTphs_createdAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'bpbksTphs_createdAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Terakhir Dibuat</Typography>
                {selected === 'bpbksTphs_createdAt:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('bpbksTphs_updatedAt:desc')}
                sx={{
                  backgroundColor: selected === 'bpbksTphs_updatedAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'bpbksTphs_updatedAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Terakhir Diubah</Typography>
                {selected === 'bpbksTphs_updatedAt:desc' ? CheckList : null}
              </MenuItem>
            </div>
          </div>
        )
      }}
    </PopoverIconButton>
  )
}

const ExportBPBKSXlsButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const q = props?.router?.query as { divisionId: string, dateBpbks: string, foremanId: string }
  const { data, loading, error } = props.db.ePlantation.bpbks.exportXlsStatus
  const [openError, setError] = React.useState(false)
  const dataLength = props.db.ePlantation.bpbks.bpbksPaging.data?.docs
  const [open, setOpen] = React.useState(false)
  const handleClick = async () => {
    try {
      await props.dispatch.ePlantation.bpbks.exportBPBKSXls({
        divisionId: q?.divisionId,
        date: q?.dateBpbks,
        foremanId: q?.foremanId,
      }).unwrap()
      setOpen(false)
    } catch (e) {
      setOpen(false)
      setError(true)
    }
  }
  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.bpbks.clearStateExportBPBKSXls()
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
      >Export.xls
      </LoadingButton>
      <ConfirmationDialog
        open={open}
        title={'Anda yakin akan mengekspor data BPBKS?'}
        message={'Data BPBKS akan diekspor dalam format.xls'}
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


const DeleteBPBKS: React.FC<ComponentProps & {
  data: DocsType,
  openCloseError: [boolean, (data: boolean) => void],
  openCloseSuccess: [boolean, (data: boolean) => void],
}> = ({ dispatch, data, ...props }) => {
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    dispatch.ePlantation.bpbks.clearStateDeleteBPBKS()
  }
  const handleDelete = async () => {
    try {
      await dispatch.ePlantation.bpbks.deleteBPBKS({ id: data?.id! }).unwrap()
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
        title={'Anda yakin ingin menghapus BPBKS?'}
        message={'Menghapus BPBKS akan menghapus data di dalamnya dan tidak dapat dikembalikan.'}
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

const CreateBPBKS: React.FC<ComponentProps> = props => {
  const openCloseState = React.useState(false)
  const refreshTable = useRefreshTable(BPBKSTableContext)
  const context = useContext<BPBKSTableContextType>(BPBKSTableContext)
  const [open, setOpenDialog] = openCloseState
  const q = props.router.query as { divisionId: string, dateBpbks: string, foremanId: string }
  const bpbksListData = () => {
    if (q.divisionId && q.dateBpbks && q.foremanId) {
      props.dispatch.ePlantation.bpbks.getBPBKSList({ divisionId: q.divisionId, date: q.dateBpbks, foremanId: q.foremanId })
    }
  }
  async function getDataTable() {
    await props.dispatch.ePlantation.bpbks.getBPBKSPaging({
      divisionId: q?.divisionId,
      date: q?.dateBpbks,
      foremanId: q?.foremanId,
      limit: 10,
      page: 0,
      sort: `bpbksTphs_createdAt:desc`,
      name: context.state.params?.name,
      // tph: context.state.params?.tph
    })
  }

  return (
    <>
      <Button onClick={() => setOpenDialog(true)} className={'whitespace-nowrap px-14'}>
        Tambah BPBKS
      </Button>
      {q?.divisionId &&
        <CreateOrEditBPBKSDialog
          {...props}
          openCloseState={openCloseState}
          callback={() => {
            refreshTable()
            getDataTable()
            bpbksListData()
          }}
        />
      }
    </>
  )
}


const TableBPBKS: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const context = useContext<BPBKSTableContextType>(BPBKSTableContext)
  const classes = useStyles()
  const [curPage, setCurPage] = React.useState(0)
  const { data, loading } = props.db.ePlantation.bpbks.bpbksPaging
  const [errorRes, setErrorRes] = React.useState(false)
  const q = props.router.query as { divisionId: string, dateBpbks: string, foremanId: string }
  const refreshTable = useRefreshTable(BPBKSTableContext)
  const [stateError, setStateError] = useState(false)

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    harvest: {
      bpbksManage: useAccessValue(roleModules, Access.BPBKS_MANAGE),
    },
  }

  const bpbksListData = () => {
    if (q.divisionId && q.dateBpbks && q.foremanId) {
      props.dispatch.ePlantation.bpbks.getBPBKSList({ divisionId: q.divisionId, date: q.dateBpbks, foremanId: q.foremanId })
    }
  }

  async function getDataTable() {
    try {
      await props.dispatch.ePlantation.bpbks.getBPBKSPaging({
        foremanId: q?.foremanId,
        divisionId: q?.divisionId,
        date: q?.dateBpbks,
        name: context.state?.params?.name,
        page: context?.state?.params?.page || curPage,
        cutNumber: context?.state?.params?.cutNumber,
        nip: context?.state?.params?.nip,
        limit: context?.state?.params?.limit || 10,
        sort: context?.state?.params?.sort || `bpbksTphs_createdAt:desc`,
        block: context?.state?.params?.block,
        tph: context?.state?.params?.tph || undefined,
      }).unwrap()
    }
    catch (e) {
      setErrorRes(true)
    }

  }

  const [openEdit, setOpenEdit] = React.useState(false)
  const [selectedEditRow, setSelectedEditRow] = React.useState<DocsType | null>(null)
  const error = props.db.ePlantation.bpbks.deleteStatus?.error as HTTPErrorType
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  useEffect(() => {
    const delayBounceFn = setTimeout(() => {
      if (q?.divisionId && q?.dateBpbks) {
        getDataTable()
      }
    }, 1000)
    return () => clearTimeout(delayBounceFn)
  }, [
    q?.divisionId,
    q?.dateBpbks,
    q.foremanId,
    context?.state?.params?.blockName,
    context?.state?.params?.sort,
    context?.state?.params?.page,
    context?.state?.params?.limit,
    context?.state.params?.name,
    context.state.params?.cutNumber,
    context.state.params?.block,
    context?.state?.params?.nip,
    context.state.params?.tph,
  ])
  return (
    data?.docs && data?.docs?.length > 0 ?
      <>
        <div style={{ display: 'grid' }}>
          <TableContainer component={Paper} sx={{ overflow: 'auto', marginTop: 4 }}>
            <Table size="small" aria-label="simple table" style={{ position: "relative" }}>
              <TableHead>
                <TableRow sx={{ background: '#E5E5E5' }}>
                  <TableCell className={classes.th} rowSpan={2}>No. Potong</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>NIP</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Nama Pemanen</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Blok</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Tahun Tanam</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>TPH</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Jumlah JJG</TableCell>
                  {['Data Hasil Panen TPH'].map((e) => (
                    <TableCell className={classes.th} align="center" colSpan={6} key={e}>{e}</TableCell>
                  ))}
                  {['Kualitas Panen'].map((e) => (
                    <TableCell className={classes.th} align="center" colSpan={3} key={e}>{e}</TableCell>
                  ))}
                  <TableCell className={classes.th} align="center" colSpan={3}>Foto Buah</TableCell>
                  <TableCell className={classes.th} rowSpan={2}>Foto Krani</TableCell> 
                  {access?.harvest?.bpbksManage &&
                    <TableCell className={classes.th} rowSpan={2}>Aksi</TableCell>
                  }
                  <TableCell className={classes.th} rowSpan={2}>Keterangan</TableCell>
                </TableRow>
                <TableRow sx={{ background: '#E5E5E5' }}>
                  {
                    ['Data Hasil Panen TPH'].map((i) => (
                      <Fragment key={i}>
                        <TableCell className={classes.th}>{'Buah Mentah'}</TableCell>
                        <TableCell className={classes.th}>{'Buah Matang'}</TableCell>
                        <TableCell className={classes.th}>{'Buah Overripe'}</TableCell>
                        <TableCell className={classes.th}>{'Buah Busuk'}</TableCell>
                        <TableCell className={classes.th}>{'Brondolan (Kg)'}</TableCell>
                        <TableCell className={classes.th}>{'Total JJG Siap Angkut'}</TableCell>
                      </Fragment>
                    ))
                  }
                  {
                    ['Kualitas Panen'].map((i) => (
                      <Fragment key={i}>
                        <TableCell className={classes.th}>{'Gagang Panjang (Janjang)'}</TableCell>
                        <TableCell className={classes.th}>{'Buah Abnormal'}</TableCell>
                        <TableCell className={classes.th}>{'Buah Matahari'}</TableCell>
                      </Fragment>
                    ))
                  }
                  <TableCell className={classes.th}>Depan</TableCell>
                  <TableCell className={classes.th}>Belakang</TableCell>
                  <TableCell className={classes.th}>Samping</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {
                  data?.docs?.map((row: DocsType, i) => {
                    return (
                      <TableRow
                        key={row?.id + `${i}`}
                        sx={{ borderWidth: 0.5, borderColor: "#E5E5E5", backgroundColor: row.absent ? '#FFFF' : '#F4DEE3' }}
                      >
                        <TableCell className={classes.td} component="th" scope="row">
                          {row?.cutNumber}
                        </TableCell>
                        <TableCell className={classes.td} >{row?.harvester?.nip || '-'}</TableCell>
                        <TableCell className={classes.td} >{row?.harvester?.name || '-'}</TableCell>
                        <TableCell className={classes.td} >{row?.tph?.block?.code || '-'}</TableCell>
                        <TableCell className={classes.td} >{row?.plantingYear || '-'}</TableCell>
                        <TableCell className={classes.td} >{row?.tph?.name || '-'}</TableCell>
                        <TableCell className={classes.td} >{row?.numberOfLength || 0}</TableCell>
                        {/* Section: Masukkan Hasil Panen */}
                        {
                          ['Masukkan Hasil Panen'].map(
                            (_, i) => {
                              const totalJJGSiapAngkut = Math.max(0,
                                (row?.numberOfLength || 0)
                                - (row?.rawFruitChecked || 0)
                                - (row?.rottenFruitChecked || 0)
                                - (row?.lateRipeChecked || 0)
                                - (row?.abnormalFruitChecked || 0)
                              )
                              return (
                                <Fragment key={_}>
                                  <TableCell className={classes.td}>{row?.rawFruitChecked || 0}</TableCell>
                                  <TableCell className={classes.td}>{row?.ripeFruitChecked || 0}</TableCell>
                                  <TableCell className={classes.td}>{row?.lateRipeChecked || 0}</TableCell>
                                  <TableCell className={classes.td}>{row?.rottenFruitChecked || 0}</TableCell>
                                  <TableCell className={classes.td}>{row?.looseChecked || 0}</TableCell>
                                  <TableCell className={classes.td}>{totalJJGSiapAngkut}</TableCell>
                                </Fragment>
                              )
                            })}
                        {/* Section: Kualitas Panen */}
                        {
                          ['Kualitas Panen'].map(
                            (_, i) => {
                              return (
                                <Fragment key={_}>
                                  <TableCell className={classes.td}>{row?.longHandleChecked || 0}</TableCell>
                                  <TableCell className={classes.td}>{row?.abnormalFruitChecked || 0}</TableCell>
                                  <TableCell className={classes.td}>{row?.sunburnFruitChecked || 0}</TableCell>
                                </Fragment>
                              )
                            })}
                       {(['photoFruitFront', 'photoFruitBack', 'photoFruitSide'] as const).map((field, i) => {
                          const types: Array<'front' | 'back' | 'side'> = ['front', 'back', 'side']
                          const labels = ['Depan', 'Belakang', 'Samping']
                          return (
                            <TableCell key={field} className={classes.td}>
                              <PhotoCell
                                rowId={row.id!}
                                photoType={types[i]}
                                photoPath={row?.[field]}
                                label={labels[i]}
                              />
                            </TableCell>
                          )
                        })}
                        <TableCell className={classes.td}>
                          <PhotoCell
                            rowId={row.id!}
                            photoType="krani"
                            photoPath={row?.photoKrani}
                            label="Krani"
                          />
                        </TableCell> 
                        {access?.harvest?.bpbksManage &&
                          <TableCell className={classes.td}>
                            <div className={'flex'}>
                              <div className={'flex-grow'} />
                              <IconButton
                                onClick={async () => {
                                  setOpenEdit(true)
                                  setSelectedEditRow(row)
                                }}
                              >
                                <CreateOutlinedIcon />
                              </IconButton>
                              <DeleteBPBKS
                                {...props}
                                router={props.router}
                                data={row}
                                openCloseError={openCloseDeleteError}
                                openCloseSuccess={openCloseDeleteSuccess}
                              />
                            </div>
                          </TableCell>
                        }
                        <TableCell className={classes.td} >{row.absent === true ? 'Absen' : 'Tidak Absen'}</TableCell>
                      </TableRow>
                    )
                  })
                }
                {
                  loading && (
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
            ]}

            rowsPerPage={context?.state?.params?.limit || 10}
            count={
              data?.totalDocs ||
              0}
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
          {access?.harvest?.bpbksManage &&
            <CreateOrEditBPBKSDialog
              {...props}
              router={props.router}
              openCloseState={[openEdit, setOpenEdit]}
              isEdit={true}
              // @ts-ignore
              initEditValue={selectedEditRow!}
              callback={() => {
                bpbksListData()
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
            title={'BPBKS berhasil dihapus!'}
            onClickOuterDialog={() => openCloseDeleteSuccess[1](true)}
            primaryButtonProps={{
              label: 'Ok',
              onClick: () => {
                getDataTable()
                bpbksListData()
                openCloseDeleteSuccess[1](false)
              }
            }}
          />
        </div>
      </>
      :
      < EmptyStateModule orgName='BPBKS' moduleName='' {...props} />



  )
}


const BPBKSToolbar: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    harvest: {
      bpbksManage: useAccessValue(roleModules, Access.BPBKS_MANAGE),
    },
  }
  return (
    <>
      <Box
        className={'my-1 flex flex-col md:flex-row items-start md:items-center w-3/4'}
      >
        <SearchBPBKS {...props} />
        <Box mr={1} />
        <SortingBPBKS {...props} />
        <Box mr={1} />
        <ExportBPBKSXlsButton {...props} />
        {access?.harvest?.bpbksManage &&
          <>
            <Box mr={1} />
            <CreateBPBKS {...props} />
          </>
        }
      </Box>
    </>
  )
}

const ListBPBKSScreen: React.FC<ComponentProps> = props => {
  const [state, updateContext] = useState<TableState<BPBKSType, Partial<BPBKSPagingParams>>>({ refreshKey: 0 })
  const q = props.router.query as { divisionId: string, dateBpbks: string, foremanId: string }

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    harvest: {
      bpbksRead: useAccessValue(roleModules, Access.BPBKS_READ),
    },
  }
  useEffect(() => {
    if (access?.harvest?.bpbksRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.harvest?.bpbksRead])

  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])


  const bpbkslist = async () => {
    if (q.dateBpbks && q.divisionId && q.foremanId) {
      await props.dispatch.ePlantation.bpbks.getBPBKSList({ divisionId: q.divisionId, date: q.dateBpbks, foremanId: q.foremanId }).unwrap
    }
  }

  useEffect(() => {
    bpbkslist()
  }, [q.dateBpbks, q.divisionId, q.foremanId])

  return (
    access?.harvest?.bpbksRead ?
      <Container maxWidth={false}>
        <BPBKSTableContext.Provider value={{ state, updateContext }}>
          <CardBPBKSScreen {...props} />
          <BPBKSToolbar {...props} />
          <TableBPBKS {...props} />
        </BPBKSTableContext.Provider>
      </Container>
      :
      <></>
  )

}

export default ListBPBKSScreen

