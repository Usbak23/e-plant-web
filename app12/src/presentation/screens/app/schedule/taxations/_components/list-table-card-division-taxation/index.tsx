import {ComponentProps} from '@app/model/ComponentProps'
import React, {ChangeEvent, useContext, MouseEvent, useEffect} from 'react'
import {fixedIntoThreeNumbers, fixedTwoNum, getDateTimeWithMonths, roleName} from '@app/presentation/utils/data'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import CheckIcon from '@mui/icons-material/Check'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import {Theme} from '@mui/material/styles'
import TaxationTableContext, {TaxationTableContextType} from '../../context'
import {TaxationListType, TaxationPagingParams, TaxationType, TaxationDetailType} from '@app/model/Taxation'
import {createQueryTable, TableState, useRefreshTable} from '@domain/utils/hooks/material-table'
import SearchBox, {AdvancedSearch} from '@app/presentation/components/search-box'
import PopoverIconButton from '@components/popover-icon-button'
import LoadingButton from '@mui/lab/LoadingButton'
import ConfirmationDialog from '@components/confirmation-dialog'
import {HTTPErrorType} from '@app/model/ResponseType'
import {getTaxationPaging} from '@domain/redux/e-plantation/taxation/actions'
import {makeStyles} from '@mui/styles'
import TableCard from '@app/presentation/components/table-card'
import TableCardRow from '@app/presentation/components/table-card-row'
import {getDateTimeArrayIndo} from '@app/presentation/utils/data'
import Table from '@app/presentation/components/table'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import CreateOrEditTaxationDialog from '../create-or-edit-taxation'
import CloseIcon from '@mui/icons-material/Close';
import EmptyStateModule from '@app/presentation/components/empty-state'
import Access from '@domain/utils/accesses'
import {useAccessValue} from '@domain/utils/hooks/access'
import Paper from '@mui/material/Paper'
import Grid from "@mui/material/Grid"
import ListItemAvatar from "@mui/material/ListItemAvatar"
import ListItemText from "@mui/material/ListItemText"
import {OrganisasiPinkIcon, DivisionAreaIcon, CalendarIcon} from "@app/presentation/components/icons"
import {NetworkStatus as networkStatus} from '@app/presentation/utils/helper'

const useStyles = makeStyles((theme: Theme) => ({
  subContent: {
    fontSize: 14,
    fontWeight: 600,
    textDecoration: 'none'
  },
  customMarginList: {
    [theme.breakpoints.up('md')]: {
      marginTop: 12,
    },
    [theme.breakpoints.down('md')]: {
      marginTop: 0
    }
  },
  customMarginIconButton: {
    [theme.breakpoints.up('md')]: {
      marginLeft: -10,
    },
  },
  customMarginEdge: {
    [theme.breakpoints.up('md')]: {
      flexGrow: 1
    },
    [theme.breakpoints.down('md')]: {
      flexGrow: 'unset'
    }
  },
  widthAvatar: {
    minWidth: 53,
  },
}))

const TaxationCardScreen: React.FC<ComponentProps> = props => {
  const classes = useStyles()
  const q = props.router.query as {divisionId: string, dateHarvest: string}
  const {data, loading} = props.db.ePlantation.division.divisionDetail
  const dateInd = q?.dateHarvest === undefined ? '-' : getDateTimeArrayIndo(q?.dateHarvest)
  const dateStr = `${dateInd[0]} ${dateInd[1]}`
  return (
    <div className='grid'>
      <Paper className={'mx-0 my-10 p-8'} elevation={0} sx={{backgroundColor: '#f0f0f0', margin: 0}}>
        <Grid container spacing={0}>
          <Grid item xs={12} md={4}>
            <Box p={1} display={'flex'} alignItems={'flex-start'}>
              <ListItemAvatar className={classes.widthAvatar}>
                <OrganisasiPinkIcon
                  sx={{
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              {/* <Box>
                <ListItemText
                  primaryTypographyProps={{variant: 'subtitle2', gutterBottom: true, color: "#000"}}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Nama Organisasi"
                  // @ts-ignore
                  secondary={loading ? '-' : (data?.organization?.name === undefined || null ? '-' : data?.organization?.name)}
                />
              </Box> */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>Nama Organisasi</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{loading ? '-' : (data?.organization?.name === undefined || null ? '-' : data?.organization?.name)}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box p={1} display={'flex'} alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <DivisionAreaIcon
                  sx={{
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              {/* <Box>
                <ListItemText
                  primaryTypographyProps={{variant: 'subtitle2', gutterBottom: true, color: "#000"}}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Divisi"
                  // @ts-ignore
                  secondary={loading ? '-' : (data?.name === undefined || null ? '-' : data?.name)}
                />
              </Box> */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>Divisi</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{loading ? '-' : (data?.name === undefined || null ? '-' : data?.name)}</Typography>
              </div>
            </Box>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box p={1} display={'flex'} alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <CalendarIcon
                  sx={{
                    width: 40,
                    height: 40
                  }}
                />
              </ListItemAvatar>
              {/* <Box>
                <ListItemText
                  primaryTypographyProps={{variant: 'subtitle2', gutterBottom: true, color: "#000"}}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Tanggal"
                  secondary={loading ? '-' : dateStr}
                />
              </Box> */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>Tanggal</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{loading ? '-' : dateStr}</Typography>
              </div>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </div>
  )

}

const DeleteTaxationButton: React.FC<ComponentProps &
{
  data: TaxationListType,
  openCloseError: [boolean, (data: boolean) => void],
  openCloseSuccess: [boolean, (data: boolean) => void],
}> = ({dispatch, ...props}) => {
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    dispatch.ePlantation.taxation.clearStateDeleteTaxation()
  }
  const handleDelete = async () => {
    try {
      if (props.data?.taxation?.id) {
        await dispatch.ePlantation.taxation.deleteTaxation({id: props.data?.taxation?.id}).unwrap()
        props.openCloseSuccess[1](true)
      }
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
        title={`Anda yakin ingin menghapus Taksasi?`}
        message={'Menghapus taksasi akan menghapus data di dalamnya dan tidak dapat dikembalikan.'}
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

const SearchTaxation: React.FC<ComponentProps> = props => {
  const context = React.useContext<TaxationTableContextType>(TaxationTableContext)
  const refreshTable = useRefreshTable(TaxationTableContext)
  const [activeLabel, setActiveLabel] = React.useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    {label: 'No. Taksasi', value: null},
    {label: 'No. AKP', value: null}
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        numberTaxation: activeLabel === 'No. Taksasi' ? event.target.value : '',
        numberAkp: (activeLabel === 'No. AKP') || (activeLabel === '') ? event.target.value : '',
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
        numberTaxation: advancedSearches.find((advanced) => advanced.label === 'No. Taksasi')?.value!,
        numberAkp: advancedSearches.find((advanced) => advanced.label === 'No. AKP')?.value!,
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
          if (advanced.label === 'No. Taksasi') {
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

}


const SortTaxations: React.FC<ComponentProps> = (props) => {
  const context = React.useContext<TaxationTableContextType>(TaxationTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon
      className={'ml-5 text-right justify-end'}
      sx={{color: 'inherit'}}
    >
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )
  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({anchorEl, setAnchorEl, handleClose}) => {
        const handleClickItem = (sort: TaxationPagingParams['sort']) => {
          context.updateContext({
            ...context.state,
            refreshKey: context.state.refreshKey + 1,
            params: {
              ...context.state?.params,
              sort: sort,
            },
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
                onClick={() => handleClickItem('isHaveTaksasi:asc')}
                sx={{
                  backgroundColor:
                    selected === 'isHaveTaksasi:asc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'isHaveTaksasi:asc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>Belum dilengkapi</Typography>
                {selected === 'isHaveTaksasi:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('isHaveTaksasi:desc')}
                sx={{
                  backgroundColor:
                    selected === 'isHaveTaksasi:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'isHaveTaksasi:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>Sudah dilengkapi</Typography>
                {selected === 'isHaveTaksasi:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('createdTaxation:desc')}
                sx={{
                  backgroundColor:
                    selected === 'createdTaxation:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'createdTaxation:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>
                  Terakhir Dibuat
                </Typography>
                {selected === 'createdTaxation:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('lastUpdatedTaxation:desc')}
                sx={{
                  backgroundColor:
                    selected === 'lastUpdatedTaxation:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'lastUpdatedTaxation:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>
                  Terakhir Diubah
                </Typography>
                {selected === 'lastUpdatedTaxation:desc' ? CheckList : null}
              </MenuItem>
            </div>
          </div>
        )
      }}
    </PopoverIconButton>
  )
}

const ExportTaxationCsvButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const dataArrTaxations = props.db.ePlantation.taxation.taxationsPaging.data
  const {loading, error} = props.db.ePlantation.taxation.exportCsvStatus
  const [openError, setError] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const handleClick = async () => {
    try {
      // diganti endpoint nya
      await props.dispatch.ePlantation.taxation.exportTaxationCsv({}).unwrap()
      setOpen(false)
    } catch (e) {
      setOpen(false)
      setError(true)
    }
  }
  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.taxation.clearStateExportTaxationCsv()
    }
  }, [])
  return (
    <>
      <LoadingButton
        loading={loading}
        onClick={() => setOpen(true)}
        className={'whitespace-nowrap px-10'}
        variant={'contained'}
        disabled={dataArrTaxations?.docs?.length === 0}>Export .csv</LoadingButton>
      <ConfirmationDialog
        open={open}
        title={'Anda yakin akan mengekspor data Taksasi?'}
        message={'Data Taksasi akan diekspor dalam format.csv'}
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
          message={error?.message}
          variant={error?.severity || 'error'}
          onClickOuterDialog={() => setError(false)}
        />
        :
        <ConfirmationDialog
          open={openError}
          title={error?.message || 'Error'}
          message={error?.message}
          variant={error?.severity || 'error'}
          onClickOuterDialog={() => setError(false)}
        />
      }
    </>
  )
}

const TaxationToolbar: React.FC<ComponentProps> = props => {
  return (
    <Box
      className={'my-4 flex flex-col md:flex-row items-start md:items-center'}
    >
      <Typography variant={'h1'} component={'h2'} className={'whitespace-nowrap'}>{'Taksasi'}</Typography>
      <Box mr={30} />
      <SearchTaxation {...props} />
      <Box mr={1} />
      <SortTaxations {...props} />
      <Box mr={1} />
      <ExportTaxationCsvButton {...props} />
    </Box>
  )
}

export interface TaxationDetailDialogProps extends ComponentProps {
  open: boolean
  onClose: (value: string) => void
  selectedValue: any;
  selectBlockDetail: any
}

const OpenDetailTaxationDialog: React.FC<TaxationDetailDialogProps> = ({db, dispatch, ...props}) => {
  const {onClose, selectedValue, open, selectBlockDetail} = props;
  const [selectValue, setValue] = selectedValue
  const handleClose = () => {
    onClose("");
    dispatch.ePlantation.taxation.clearStateDeleteTaxationDetail()
    setValue(null)
  };

  const {data, loading, error} = db.ePlantation.taxation?.taxationDetail
  const haRealizationDetail = db?.ePlantation?.taxation?.realizationHa?.data

  async function getRealization() {
    if (selectValue?.date && selectValue?.akp?.id) {
      await dispatch?.ePlantation?.taxation?.getRealization({date: selectValue?.date, akpId: selectValue?.akp?.id})
    }
  }

  useEffect(() => {
    getRealization()
  }, [selectValue])

  return (
    <Dialog onClose={handleClose} open={open} fullWidth={true} maxWidth={'md'}>
      <DialogTitle>
        <div className={"flex"}>
          <div style={{flex: 1}}>
            <Typography variant={'h2'}>{'Detail Taksasi'}</Typography>
          </div>
          <div onClick={handleClose}><CloseIcon /></div>
        </div>
      </DialogTitle>
      <DialogContent dividers>
        <Typography variant='h2' style={{color: '#F0B10D'}}>{selectValue?.akp?.numberAkp || '-'}</Typography>
        <Grid container spacing={2}>
          <Grid item xs={6} className={'mt-2'}>
            <table>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Tanggal</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {getDateTimeWithMonths(selectValue?.date) || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Organisasi</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {selectBlockDetail?.block?.division?.organization?.name || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Divisi</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {selectBlockDetail?.block?.division?.name || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Pembuat Taksasi</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {!selectValue?.user ? '-' : `${selectValue?.user.name} - ${selectValue?.user?.nip}`}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>% AKP</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {fixedIntoThreeNumbers(selectBlockDetail?.akpPercent) || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>SPH</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {fixedIntoThreeNumbers(selectValue?.sph) || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Kilogram</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {fixedIntoThreeNumbers(selectValue?.kilogram) || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Kapel Panen</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {selectValue?.harvestChapel || '-'}</Typography></td>
              </tr>
            </table>
          </Grid>
          <Grid item xs={6} className={'mt-2'}>
            <table>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Ha Hari Ini</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {fixedIntoThreeNumbers(selectValue?.hectareRestOfToday) || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Ha Esok Hari</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {(selectValue?.hectareRestOfTommorow === undefined || selectValue?.hectareRestOfTommorow === null) ? '-' : fixedIntoThreeNumbers(selectValue?.hectareRestOfTommorow)}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Realisasi Ha</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {(selectValue?.haRealization !== undefined || selectValue?.haRealization !== null) ? fixedTwoNum(selectValue?.haRealization || 0) : '-'}</Typography></td>
                {/* <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {(haRealizationDetail?.haRealization !== undefined || haRealizationDetail?.haRealization !== null) ? fixedTwoNum(haRealizationDetail?.haRealization || 0) : '-'}</Typography></td> */}
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Total Ha</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {fixedIntoThreeNumbers(selectValue?.totalHectares) || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Janjang Masak</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {fixedIntoThreeNumbers(selectValue?.ripeFruit) || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>BJR</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {fixedIntoThreeNumbers(selectValue?.bjr) || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Jumlah HK</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {selectValue?.numberOfEmployees || '-'}</Typography></td>
              </tr>
              <tr>
                <td className={"pb-3"}><Typography variant={'subtitle2'}>Kilogram/HK</Typography></td>
                <td className={"pb-3 pl-4"}><Typography className={'font-semibold'}>: {fixedIntoThreeNumbers(selectValue?.kilogramPerHk) || '-'}</Typography></td>
              </tr>
            </table>
          </Grid>
        </Grid>
      </DialogContent>
    </Dialog>
  )
}

const TaxationTable: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const context = useContext<TaxationTableContextType>(TaxationTableContext)
  const refreshTable = useRefreshTable(TaxationTableContext)
  const q = props.router.query as {divisionId: string, dateHarvest: string}
  const [editDialog, setEditDialog] = React.useState(false)
  const [modeTaxation, setModeTaxation] = React.useState(false)
  const [selectedRow, selectRow] = React.useState<any>(null)
  const [seclecAKPId, setSelectAKPId] = React.useState<TaxationType['id']>('')
  const [selectedRowDetail, setSelectedRowDetail] = React.useState<any>(null)
  const [selectBlockDetail, setSelectBlockDetail] = React.useState<any>(null)
  const query = createQueryTable<TaxationListType, TaxationPagingParams>({
    page: context.state.params?.page || 0,
    limit: context.state.params?.limit || 10,
    sort: context.state.params?.sort || `createdTaxation:${'desc'}`,
    numberTaxation: context.state.params?.numberTaxation,
    numberAkp: context.state.params?.numberAkp,
    divisionId: q?.divisionId,
    date: q?.dateHarvest
  }, getTaxationPaging)
  const classes = useStyles()
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  const error = props.db.ePlantation.taxation.deleteStatus?.error as HTTPErrorType
  const [open, setOpen] = React.useState(false);
  const [errorRes, setErrorRes] = React.useState(false)

  const handleClickOpen = () => {
    setOpen(!open);
  };
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      taxationManage: useAccessValue(roleModules, Access.TAXATION_MANAGE),
    },
  }

  function filterStatus(status: string | undefined) {
    if (status !== undefined) {
      if (status?.toLowerCase() === 'open') {
        return true
      } else if (status?.toLowerCase() === 'close') {
        return false
      }
    }
    return false
  }

  function dateClose(harvesDate: Date | null, taxationDate: Date | null) {
    if (taxationDate !== undefined || harvesDate !== undefined || taxationDate !== null || harvesDate !== null) {
      if (harvesDate?.getTime()! > taxationDate?.getTime()!) {
        return true
      }
      return false
    }
    return true

  }

  return (
    <>
      <Table
        Context={TaxationTableContext}
        data={query}
        columns={[
          {
            render(row: TaxationListType) {
              const newLocal = row?.taxation?.status;
              const harvestDate = row?.harvestDate === null ? null : new Date(row.harvestDate)
              const lastTaxationDate = row?.lastTaxation === null ? null : new Date(row.lastTaxation!)
              return (
                <TableCard
                  style={{display: 'flex', justifyContent: 'space-between', backgroundColor: row?.isValidTaxation ? '#FFFFFF' : '#F4DEE3'}}
                >
                  {
                    (row?.lastTaxation) && (
                      <TableCardRow col={12} className={'mb-2'}>
                        <Typography
                          variant={'subtitle2'}
                          color={row?.isValidTaxation ? '#F0B10D' : '#E95675'}
                        >
                          {row?.isValidTaxation ? `Taksasi dilakukan terakhir kali pada tanggal ${(row.lastTaxation !== null || row.lastTaxation !== '') ? getDateTimeWithMonths(row.lastTaxation) : ''}` : `Taksasi tidak valid karena belum dilengkapi dan periode telah ditutup. Anda dapat menghapus Taksasi melalui AKP di tanggal ${(row?.harvestDate !== null || row?.harvestDate !== undefined ||
                            row?.harvestDate !== '') ? getDateTimeWithMonths(row.harvestDate) : ``}`}
                        </Typography>
                      </TableCardRow>
                    )
                  }
                  <TableCardRow col={4}>
                    <Typography variant={'subtitle2'}>Blok</Typography>
                    <Typography
                      onClick={async () => {
                        const id = row.taxation?.id as string
                        try {
                          if (row.taxation !== null && row.isAvaliableCreateTaxation) {
                            const res = await props.dispatch.ePlantation.taxation.getTaxationDetail({id}).unwrap()
                            const rowData = res.data.response
                            setSelectedRowDetail(rowData)
                            setSelectBlockDetail(row)
                            handleClickOpen()
                          } else {
                            setSelectedRowDetail(row)
                            setSelectBlockDetail(row)
                            handleClickOpen()
                          }
                        } catch (e) {
                          setErrorRes(true)
                        }
                      }}
                      className={`${classes.subContent}`}
                      color={row?.isValidTaxation ? '#F0B10D' : '#E95675'}
                    >
                      {row?.taxation?.numberTaxation === undefined
                        || row?.taxation?.numberTaxation === null
                        ? row?.numberAkp : row?.taxation?.numberTaxation
                      }
                    </Typography>
                  </TableCardRow>
                  <TableCardRow col={3}>
                    <Typography variant={'subtitle2'}>% AKP</Typography>
                    <Typography className={'font-semibold'}>{fixedIntoThreeNumbers(row?.akpPercent) || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={3}>
                    <Typography variant={'subtitle2'}>Janjang Masak</Typography>
                    <Typography className={'font-semibold'}>{fixedIntoThreeNumbers(row?.taxation?.ripeFruit) || '-'}</Typography>
                  </TableCardRow>
                  {
                    access?.schedule?.taxationManage ?
                      <TableCardRow col={2}>
                        {
                          row?.isAvaliableCreateTaxation && row?.taxation === null && row.isValidTaxation ?
                            <div className={'flex'}>
                              <div className={classes.customMarginEdge} />
                              <Button
                                style={{color: "#F0B10D", background: "#F0B10D26", border: "none", position: 'relative'}}
                                variant="outlined"
                                onClick={() => {
                                  selectRow(row)
                                  setSelectAKPId(row?.id)
                                  setModeTaxation(false)
                                  setEditDialog(true)
                                }}
                              >
                                Lengkapi Taksasi
                              </Button>
                            </div>
                            :
                            <>
                              {
                                filterStatus(newLocal) ?
                                  <div className={'flex'}>
                                    <div className={classes.customMarginEdge} />
                                    <Box className={classes.customMarginIconButton} />
                                    <IconButton
                                      onClick={() => {
                                        selectRow(row)
                                        setSelectAKPId(row?.id)
                                        setModeTaxation(true)
                                        setEditDialog(true)
                                      }}
                                    >
                                      <CreateOutlinedIcon />
                                    </IconButton>
                                    <DeleteTaxationButton {...props} router={props.router} data={row} openCloseError={openCloseDeleteError} openCloseSuccess={openCloseDeleteSuccess} />
                                  </div>
                                  :
                                  <div className='flex' />
                              }
                            </>
                        }
                      </TableCardRow>
                      :
                      <TableCardRow col={2} />
                  }
                  <TableCardRow col={4} className={classes.customMarginList}>
                    <Typography variant={'subtitle2'}>BJR</Typography>
                    <Typography className={'font-semibold'}>{fixedIntoThreeNumbers(row?.taxation?.bjr) || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={3} className={classes.customMarginList}>
                    <Typography variant={'subtitle2'}>Kilogram</Typography>
                    <Typography className={'font-semibold'}>{fixedIntoThreeNumbers(row?.taxation?.kilogram) || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={3} className={classes.customMarginList}>
                    <Typography variant={'subtitle2'}>Total HA</Typography>
                    <Typography className={'font-semibold'}>{fixedIntoThreeNumbers(row?.taxation?.totalHectares) || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={2} className={classes.customMarginList}>
                    <Typography variant={'subtitle2'}>Pembuat Taksasi</Typography>
                    <Typography className={'font-semibold'}>{roleName(row?.taxation?.user)}</Typography>
                  </TableCardRow>
                </TableCard >
              )
            }
          }
        ]}
        localization={{
          body: {
            emptyDataSourceMessage: (
              <EmptyStateModule orgName='Taksasi' moduleName='data AKP'  {...props} />
            )
          }
        }}
      />
      {access?.schedule?.taxationManage &&
        <CreateOrEditTaxationDialog
          {...props}
          router={props.router}
          openCloseState={[editDialog, setEditDialog]}
          isEdit={modeTaxation}
          akpId={seclecAKPId}
          initEditValue={selectedRow!}
          callback={() => {
            refreshTable()
            setEditDialog(false)
            selectRow(null)
          }}
        />
      }
      {statusNetwork === 'Offline' ?
        < ConfirmationDialog
          disableOuterClick
          variant={error?.severity || 'error'}
          open={openCloseDeleteError[0]}
          title={'Periksa internet atau server anda'}
          message={error?.errorDetail?.message || '-'}
          onClickOuterDialog={() => openCloseDeleteError[1](true)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => openCloseDeleteError[1](false)
          }}
        />
        :
        < ConfirmationDialog
          disableOuterClick
          variant={error?.severity || 'error'}
          open={openCloseDeleteError[0]}
          title={error?.errorDetail?.title || 'Error'}
          message={error?.errorDetail?.message || '-'}
          onClickOuterDialog={() => openCloseDeleteError[1](true)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => openCloseDeleteError[1](false)
          }}
        />
      }
      < ConfirmationDialog
        disableOuterClick
        variant={'success'}
        open={openCloseDeleteSuccess[0]}
        title={'Berhasil Hapus'}
        onClickOuterDialog={() => openCloseDeleteSuccess[1](true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => {
            refreshTable()
            openCloseDeleteSuccess[1](false)
          }
        }}
      />
      <OpenDetailTaxationDialog
        selectedValue={[selectedRowDetail, setSelectedRowDetail]}
        selectBlockDetail={selectBlockDetail}
        open={open}
        onClose={handleClickOpen}
        {...props}
      />
      {/* < TaxationDetail
        selectedValue={selectedRowDetail}
        open={open}
        onClose={handleClickOpen}
      /> */}
    </>
  )
}

const TaxationsScreen: React.FC<ComponentProps> = (props) => {
  const [state, updateContext] = React.useState<
    TableState<TaxationListType, Partial<TaxationPagingParams>>
  >({refreshKey: 0})

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const q = props.router.query as {divisionId: string, dateHarvest: string}
  const access = {
    schedule: {
      taxationRead: useAccessValue(roleModules, Access.TAXATION_READ),
    },
  }
  useEffect(() => {
    if (access?.schedule?.taxationRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.schedule?.taxationRead])

  useEffect(() => {
    return () => {
      updateContext({refreshKey: 0})
    }
  }, [])
  return (
    access?.schedule?.taxationRead ?
      <TaxationTableContext.Provider value={{state, updateContext}}>
        {
          q?.dateHarvest && q?.divisionId &&
          <Container maxWidth={false}>
            <TaxationCardScreen {...props} />
            <TaxationToolbar {...props} />
            <TaxationTable {...props} />
          </Container>
        }
      </TaxationTableContext.Provider>
      :
      <></>
  )
}

export default TaxationsScreen
