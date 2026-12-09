import {ComponentProps} from '@app/model/ComponentProps'
import CensusTableContext, {CensusTableContextType} from '@presentation/screens/app/schedule/censuses/censuses/context'
import React, {ChangeEvent, MouseEvent, useContext, useEffect} from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import {Theme} from '@mui/material/styles'
import {makeStyles} from '@mui/styles'
import TableCardRow from '@app/presentation/components/table-card-row'
import TableCard from '@app/presentation/components/table-card'
import {createQueryTable, TableState, useRefreshTable} from '@domain/utils/hooks/material-table'
import {CensusPagingParams, CensusType} from '@app/model/Census'
import {getCensusPaging} from '@domain/redux/e-plantation/census/actions'
import Table from '@components/table'
import Link from '@components/link'
import routes from '@presentation/Routes'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import CreateOrEditCensusDialog from '@app/presentation/screens/app/schedule/censuses/censuses/_components/create-or-edit-dialog'
import {HTTPErrorType, RESTAPIResponse} from '@app/model/ResponseType'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import SearchBox, {AdvancedSearch} from '@components/search-box'
import {LoadingButton} from '@mui/lab'
import CheckIcon from '@mui/icons-material/Check'
import PopoverIconButton from '@app/presentation/components/popover-icon-button'
import {getDateTimeArrayIndo, rupiah, fixedIntoThreeNumbers, fixedTwoNum} from '@app/presentation/utils/data'
import formatRupiah from '../../../master/costs/_components/_ToRupiahHelper'
import {AxiosResponse} from 'axios'
import EmptyStateModule from '@app/presentation/components/empty-state'
import Access from '@domain/utils/accesses'
import {useAccessValue} from '@domain/utils/hooks/access'
import {Grid, ListItemAvatar, ListItemText, Paper} from '@mui/material'
import {
  OrganisasiPinkIcon,
  DivisionAreaIcon,
  CalendarIcon,
} from '@app/presentation/components/icons'
import {NetworkStatus as networkStatus} from '@app/presentation/utils/helper'

const useStyles = makeStyles((theme: Theme) => ({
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
    minWidth: 50,
  },
}))

function isInt(n: number) {
  return n % 1 === 0;
}

const CreateCensusButton: React.FC<ComponentProps> = props => {
  const openCloseState = React.useState(false)
  const [open, setOpenDialog] = openCloseState
  const refreshTable = useRefreshTable(CensusTableContext)
  return (
    <>
      <Button onClick={() => setOpenDialog(true)} className={'whitespace-nowrap px-8'}>Tambah Sensus</Button>
      <CreateOrEditCensusDialog
        {...props}
        callback={refreshTable}
        openCloseState={openCloseState}
      />
    </>
  )
}

const DeleteCensusButton: React.FC<ComponentProps &
{
  data: CensusType,
  openCloseError: [boolean, (data: boolean) => void],
  openCloseSuccess: [boolean, (data: boolean) => void],
}> = ({dispatch, data, ...props}) => {
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    dispatch.ePlantation.census.clearStateDeleteCensus()
  }
  const handleDelete = async () => {
    try {
      await dispatch.ePlantation.census.deleteCensus({id: data?.id}).unwrap()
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
        title={`Anda yakin ingin menghapus Sensus?`}
        message={'Menghapus sensus akan menghapus data di dalamnya dan tidak dapat dikembalikan.'}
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

const SearchCensus: React.FC<ComponentProps> = props => {
  const context = useContext<CensusTableContextType>(CensusTableContext)
  const refreshTable = useRefreshTable(CensusTableContext)
  const [activeLabel, setActiveLabel] = React.useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    {label: 'Blok - Sensus', value: null},
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        numberCensus: (activeLabel === 'Blok - Sensus') || (activeLabel === '') ? event.target.value : '',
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
        numberCensus: advancedSearches.find((advanced) => advanced.label === 'Blok - Sensus')?.value!,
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
        if (activeLabel === '') {
          setAdvancedSearches((prevs) => prevs.map(advanced => {
            if (advanced.label === 'Blok - Sensus') {
              return {
                ...advanced,
                value,
              }
            }
            return advanced
          }))
        }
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

const SortCensus: React.FC<ComponentProps> = props => {
  const context = useContext<CensusTableContextType>(CensusTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{color: 'inherit'}}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({anchorEl, setAnchorEl, handleClose}) => {
        const handleClickItem = (sort: CensusPagingParams['sort']) => {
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
                onClick={() => handleClickItem('numberCensus:asc')}
                sx={{
                  backgroundColor: selected === 'numberCensus:asc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'numberCensus:asc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>Nama Sensus A-Z</Typography>
                {selected === 'numberCensus:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('numberCensus:desc')}
                sx={{
                  backgroundColor: selected === 'numberCensus:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'numberCensus:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>Nama Sensus Z-A</Typography>
                {selected === 'numberCensus:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('createdAt:desc')}
                sx={{
                  backgroundColor: selected === 'createdAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'createdAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>Terakhir Dibuat</Typography>
                {selected === 'createdAt:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('updatedAt:desc')}
                sx={{
                  backgroundColor: selected === 'updatedAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'updatedAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>Terakhir Diubah</Typography>
                {selected === 'updatedAt:desc' ? CheckList : null}
              </MenuItem>
            </div>
          </div>
        )
      }}
    </PopoverIconButton>
  )
}

const ExportCensussCsvButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const dataArrCensusses = props.db.ePlantation.census.censusesPaging.data
  const {data, loading, error} = props.db.ePlantation.census.exportCsvStatus
  const [openError, setError] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const handleClick = async () => {
    try {
      await props.dispatch.ePlantation.census.exportCensussCsv({}).unwrap()
      setOpen(false)
    } catch (e) {
      setOpen(false)
      setError(true)
    }
  }
  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.census.clearStateExportCensussCsv()
    }
  }, [])
  return (
    <>
      <LoadingButton
        loading={loading}
        onClick={() => setOpen(true)}
        className={'whitespace-nowrap px-7'}
        variant={'contained'}
        disabled={dataArrCensusses?.docs?.length === 0}
      >Export.csv</LoadingButton>
      <ConfirmationDialog
        open={openError}
        title={error?.message || 'Error'}
        variant={error?.severity}
        onClickOuterDialog={() => setError(false)}
      />
      <ConfirmationDialog
        open={open}
        title={'Anda yakin akan mengekspor data Sensus?'}
        message={'Data Sensus akan diekspor dalam format.csv'}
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
const CensusCardScreen: React.FC<ComponentProps> = props => {
  const classes = useStyles()
  const {loading, error, data} = props.db.ePlantation.division.divisionDetail
  const q = props?.router?.query as {divisionId: string, id: string, year: string}
  return (
    <div className="grid">
      <Paper className={'mx-0 my-10 p-8'} elevation={0} sx={{backgroundColor: '#f0f0f0', margin: 0}}>
        <Grid container spacing={0}>
          <Grid item xs={12} md={4}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <OrganisasiPinkIcon style={{
                  width: 40,
                  height: 40
                }} />
              </ListItemAvatar>
              {/* <Box>
                <ListItemText
                  primaryTypographyProps={{variant: 'subtitle2', gutterBottom: true, color: "#000"}}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Organisasi"
                  secondary={loading ? '-' : (data?.organization?.name === undefined || null ? '-' : data?.organization?.name)}
                />
              </Box> */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>Organisasi</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{loading ? '-' : (data?.organization?.name === undefined || null ? '-' : data?.organization?.name)}</Typography>
              </div>
            </Box>
          </Grid>
          {/* Divisi */}
          <Grid item xs={12} md={4}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <DivisionAreaIcon style={{
                  width: 40,
                  height: 40
                }} />
              </ListItemAvatar>
              {/* <Box>
                <ListItemText
                  primaryTypographyProps={{variant: 'subtitle2', gutterBottom: true, color: "#000"}}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Divisi"
                  secondary={loading ? '-' : (data?.name === undefined || null ? '-' : data?.name)}
                />
              </Box> */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>Divisi</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{loading ? '-' : (data?.name === undefined || null ? '-' : data?.name)}</Typography>
              </div>
            </Box>
          </Grid>
          {/* Tahun */}
          <Grid item xs={12} md={4}>
            <Box p={1} display="flex" alignItems="flex-start">
              <ListItemAvatar className={classes.widthAvatar}>
                <CalendarIcon style={{
                  width: 40,
                  height: 40
                }} />
              </ListItemAvatar>
              {/* <Box>
                <ListItemText
                  primaryTypographyProps={{variant: 'subtitle2', gutterBottom: true, color: "#000"}}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Tahun"
                  secondary={q?.year || '-'}
                />
              </Box> */}
              <div>
                <Typography variant={"subtitle1"} fontWeight={'bold'}>Tahun</Typography>
                <Typography variant={'subtitle2'} fontStyle={'italic'}>{q?.year || '-'}</Typography>
              </div>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </div>
  )

}
const CensusToolbar: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      censusManage: useAccessValue(roleModules, Access.CENSUS_MANAGE),
    },
  }
  return (
    <Box>
      <Box>
        <CensusCardScreen {...props} />
      </Box>
      <Box className={'my-4 flex flex-col md:flex-row items-start md:items-center'}>
        <SearchCensus {...props} />
        <Box mr={1} />
        <SortCensus {...props} />
        <Box mr={1} />
        <ExportCensussCsvButton {...props} />
        {access?.schedule?.censusManage &&
          <>
            <Box mr={1} />
            <CreateCensusButton {...props} />
          </>
        }
      </Box>
    </Box>
  )
}

const CensusTable: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const q = props?.router?.query as {divisionId: string, year: string}
  const context = useContext<CensusTableContextType>(CensusTableContext)
  const refreshTable = useRefreshTable(CensusTableContext)
  const [editDialog, setEditDialog] = React.useState(false)
  const [selectedRow, selectRow] = React.useState<CensusType | null>(null)
  const query = createQueryTable<CensusType, CensusPagingParams>({
    page: context.state.params?.page || 0,
    limit: context.state.params?.limit || 10,
    sort: context.state.params?.sort || `createdAt:${'desc'}`,
    numberCensus: context.state.params?.numberCensus,
    divisionId: q?.divisionId,
    year: q?.year
  }, getCensusPaging)
  const classes = useStyles()
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  const error = props.db.ePlantation.census.deleteStatus?.error as HTTPErrorType

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      censusManage: useAccessValue(roleModules, Access.CENSUS_MANAGE),
    },
  }
  return (
    <>
      <Table
        Context={CensusTableContext}
        data={query}
        columns={[
          {
            render(row: CensusType) {
              return (
                <TableCard>
                  <TableCardRow col={3}>
                    <Typography variant={'subtitle2'}>Blok - Sensus</Typography>
                    <Link href={routes.censuses + `/${q?.divisionId}/${row.id}/?year=${q?.year}`} className={classes.subContent}>{row?.numberCensus || '-'}</Link>
                  </TableCardRow>
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>Caturwulan</Typography>
                    <Typography className={'font-semibold'}>{row?.quarter || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={3}>
                    <Typography variant={'subtitle2'}>Tonase per Blok</Typography>
                    {/* <Typography className={'font-semibold'}>{row?.totalTonnage && !isInt(row?.totalTonnage) ? row?.totalTonnage : `${formatRupiah(row?.totalTonnage, '')} Kilogram` || 0}</Typography> */}
                    <Typography className={'font-semibold'}>{row?.totalTonnage !== undefined || row?.totalTonnage !== null ? (row?.totalTonnage === 0 ? `${0} Kilogram` : `${fixedTwoNum(Number(row?.totalTonnage))} Kilogram`) : `-`}</Typography>
                  </TableCardRow>
                  <TableCardRow col={3}>
                    <Typography variant={'subtitle2'}>Ton/HA</Typography>
                    {/* <Typography className={'font-semibold'}>{row?.tonnagePerHectare && !isInt(row.tonnagePerHectare) ? row?.tonnagePerHectare : formatRupiah(row?.tonnagePerHectare, '') || 0}</Typography> */}
                    <Typography className={'font-semibold'}>{row?.tonnagePerHectare !== undefined || row?.tonnagePerHectare !== null ? (row?.tonnagePerHectare === 0 ? `${0} Kilogram` : `${fixedTwoNum(Number(row?.tonnagePerHectare))}`) : `-`}</Typography>
                  </TableCardRow>
                  {access?.schedule?.censusManage &&
                    <TableCardRow col={1}>
                      <div className={'flex'}>
                        <div className={'flex-grow'} />
                        <IconButton
                          onClick={async () => {
                            const res: AxiosResponse<RESTAPIResponse<CensusType>> = await props.dispatch.ePlantation.census.getCensusDetail({id: row.id}).unwrap()
                            const census = res.data.response
                            selectRow(census)
                            setEditDialog(true)
                          }}
                        >
                          <CreateOutlinedIcon />
                        </IconButton>
                        <DeleteCensusButton {...props} data={row} openCloseError={openCloseDeleteError} openCloseSuccess={openCloseDeleteSuccess} />
                      </div>
                    </TableCardRow>
                  }
                </TableCard>
              )
            }
          }
        ]}
        localization={{
          body: {
            emptyDataSourceMessage: (
              <EmptyStateModule orgName='Sensus' moduleName='' {...props} />
            )
          }
        }}
      />
      {access?.schedule?.censusManage &&
        <CreateOrEditCensusDialog
          {...props}
          openCloseState={[editDialog, setEditDialog]}
          isEdit={true}
          isDetail={true}
          initEditValue={selectedRow!}
          callback={() => {
            refreshTable()
            setEditDialog(false)
            selectRow(null)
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
            onClick: () => openCloseDeleteError[1](false)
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
            onClick: () => openCloseDeleteError[1](false)
          }}
        />
      }
      <ConfirmationDialog
        disableOuterClick
        variant={'success'}
        open={openCloseDeleteSuccess[0]}
        title={'Sensus berhasil dihapus!'}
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

export const CensussScreen: React.FC<ComponentProps> = props => {
  const [state, updateContext] = React.useState<TableState<CensusType, Partial<CensusPagingParams>>>({refreshKey: 0})

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      censusRead: useAccessValue(roleModules, Access.CENSUS_READ),
    },
  }
  useEffect(() => {
    if (access?.schedule?.censusRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.schedule?.censusRead])
  useEffect(() => {
    return () => {
      updateContext({refreshKey: 0})
    }
  }, [])

  return (
    access?.schedule?.censusRead ?
      <CensusTableContext.Provider value={{state, updateContext}}>
        <Container maxWidth={false}>
          <CensusToolbar {...props} />
          <CensusTable {...props} />
        </Container>
      </CensusTableContext.Provider>
      :
      <></>
  )
}

export default CensussScreen