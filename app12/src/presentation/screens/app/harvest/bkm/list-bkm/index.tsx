import React, {useState, useEffect, useContext, ChangeEvent, MouseEvent, Fragment} from 'react'
import {ComponentProps} from "@app/model/ComponentProps"
import Typography from "@mui/material/Typography"
import makeStyles from '@mui/styles/makeStyles'
import {Theme} from '@mui/material/styles'
import BkmTableContext, {BkmTableContextType} from "../context"
import {BkmPagingParams, BkmType} from "@app/model/Bkm"
import ConfirmationDialog from '@components/confirmation-dialog'
import LoadingButton from '@mui/lab/LoadingButton'
import {TableState, useRefreshTable} from '@domain/utils/hooks/material-table'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import MenuItem from '@mui/material/MenuItem'
import Paper from "@mui/material/Paper"
import Grid from "@mui/material/Grid"
import ListItemAvatar from "@mui/material/ListItemAvatar"
import ListItemText from "@mui/material/ListItemText"
import {OrganisasiNameIcon, DivisionAreaIcon, CalendarIcon, PersonIcon} from "@app/presentation/components/icons"
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import SearchBox, {AdvancedSearch} from '@components/search-box'
import CheckIcon from '@mui/icons-material/Check'
import PopoverIconButton from '@components/popover-icon-button'
import _ from 'lodash'
import {getDateTimeArrayIndo} from '@app/presentation/utils/data'
import TableHead from '@mui/material/TableHead'
import TableBody from '@mui/material/TableBody'
import Table from '@mui/material/Table'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import {HTTPErrorType} from '@app/model/ResponseType'
import TableContainer from '@mui/material/TableContainer'
import EmptyStateModule from '@app/presentation/components/empty-state'
import CreateOrEditBKMDialog from '../_components/search-bkm/create-edit-bkm-dialog'
import CircularProgress from '@mui/material/CircularProgress'
import {TablePagination} from '@mui/material'
import {filteryears} from '@app/presentation/utils/data'
import Tooltip, {tooltipClasses, TooltipProps} from "@mui/material/Tooltip";
import {styled} from '@mui/material/styles';
import Access from '@domain/utils/accesses'
import {useAccessValue} from '@domain/utils/hooks/access'
import {NetworkStatus as networkStatus} from '@app/presentation/utils/helper'
import {useEmployeeOptionsAutobox} from '@domain/redux/e-plantation/employee/hook'
import {useSelector} from 'react-redux'
import {RootState} from '@domain/redux/store'
import {useSubActivityByHarvestOptions} from '@domain/redux/e-plantation/sub-activity/hook'
import AutocompleteSingleBoxed from '@app/presentation/components/autocomplete-single-boxed'

const useStyles = makeStyles((theme: Theme) => ({
  widthAvatar: {
    minWidth: 53,
  },
  td: {borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center"},
  th: {borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center"},

  emptyWrapper: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    flexFlow: "column",
    height: "70vh",
  },
  subContent: {
    color: '24272B',
    fontSize: 14,
    fontWeight: 600
  },
  sizeEmptyStateIcon: {
    '& svg': {
      fontSize: 400
    }
  }
}))

const BootstrapTooltip = styled(({className, ...props}: TooltipProps) => (
  <Tooltip {...props} arrow classes={{popper: className}} />
))(({theme}) => ({
  [`& .${tooltipClasses.arrow}`]: {
    color: "#F6F6F6",
  },
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: "#F6F6F6",
    color: '#000',
    fontSize: '12px'
  },
  textAlign: 'center'
}));

const SortingButton: React.FC<ComponentProps> = props => {
  const context = useContext<BkmTableContextType>(BkmTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{color: 'inherit'}}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({anchorEl, setAnchorEl, handleClose}) => {
        const handleClickItem = (sort: BkmPagingParams['sort']) => {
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
                <Typography sx={{color: 'inherit'}}>NIP A-Z</Typography>
                {selected === 'user_nip:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('user_nip:desc')}
                sx={{
                  backgroundColor: selected === 'user_nip:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'user_nip:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>NIP Z-A</Typography>
                {selected === 'user_nip:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('bkmEmployees_createdAt:desc')}
                sx={{
                  backgroundColor: selected === 'bkmEmployees_createdAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'bkmEmployees_createdAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>Terakhir Dibuat</Typography>
                {selected === 'bkmEmployees_createdAt:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('bkmEmployees_updatedAt:desc')}
                sx={{
                  backgroundColor: selected === 'bkmEmployees_updatedAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'bkmEmployees_updatedAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{color: 'inherit'}}>Terakhir Diubah</Typography>
                {selected === 'bkmEmployees_updatedAt:desc' ? CheckList : null}
              </MenuItem>
            </div>
          </div>
        )
      }}
    </PopoverIconButton>
  )
}

const SearchBkm: React.FC<ComponentProps> = props => {
  const context = useContext<BkmTableContextType>(BkmTableContext)
  const refreshTable = useRefreshTable(BkmTableContext)
  const [activeLabel, setActiveLabel] = React.useState('')
  const [advancedSearches, setAdvancedSearches] = useState<AdvancedSearch[]>([
    {label: 'Nama Karyawan', value: null},
    {label: 'NIP', value: null},
    {label: 'Nama Blok', value: null},
    {label: 'Status Kerja', value: null},
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        name: (activeLabel === 'Nama Karyawan') || (activeLabel === '') ? event.target.value : '',
        block: (activeLabel === 'Nama Blok') ? event.target.value : '',
        nip: (activeLabel === 'NIP') ? event.target.value : '',
        workStatus: (activeLabel === 'Status Kerja') ? event.target.value : '',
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
        name: advancedSearches.find((advanced) => advanced.label === 'Nama Karyawan')?.value!,
        block: advancedSearches.find((advanced) => advanced.label === 'Nama Blok')?.value!,
        nip: advancedSearches.find((advanced) => advanced.label === 'NIP')?.value!,
        workStatus: advancedSearches.find((advanced) => advanced.label === 'Status Kerja')?.value!,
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

const DeleteBkmButton: React.FC<
  ComponentProps & {
    data: any
    openCloseError: [boolean, (data: boolean) => void]
    openCloseSuccess: [boolean, (data: boolean) => void]
  }
> = ({dispatch, data, ...props}) => {
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    dispatch.ePlantation.bkm.clearStateDeleteBkm()
  }
  const handleDelete = async () => {
    try {
      await dispatch.ePlantation.bkm.deleteBkm({id: data?.id as string}).unwrap()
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
        title={`Anda yakin ingin menghapus BKM?`}
        message={
          'Menghapus BKM akan menghapus data di dalamnya dan tidak dapat dikembalikan.'
        }
        onClickOuterDialog={handleClose}
        primaryButtonProps={{
          label: 'Hapus',
          onClick: handleDelete,
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: handleClose,
        }}
      />
    </div>
  )
}

const FilterSubActivity: React.FC<ComponentProps> = props => {
  const [selectSubActivity, setSelectSubActivity] = React.useState("")
  const context = useContext<BkmTableContextType>(BkmTableContext)
  const q = props?.router?.query as {divisionId: string, dateBKM: string, foremanId: string}
  const loadingGetListSubActivity = useSelector((state: RootState) => state?.ePlantation?.subActivity?.subActivityList?.loading)
  const optionSubactivity = useSubActivityByHarvestOptions()
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules

  const access = {
    harvest: {
      bkmManage: useAccessValue(roleModules, Access.BKM_MANAGE),
    },
  }

  const submitTypeItem = (e: any) => {
    e?.preventDefault()
    context.updateContext({
      ...context?.state,
      refreshKey: context.state.refreshKey + 1,
      params: {
        ...context.state.params,
        subActivityId: selectSubActivity,
        foremanId: q?.foremanId,
        divisionId: q?.divisionId,
        date: q?.dateBKM,
        block: context?.state?.params?.block,
        name: context?.state?.params?.name,
        nip: context?.state?.params?.nip,
        workStatus: context?.state?.params?.workStatus,
      }
    })
  }

  useEffect(() => {
    if (selectSubActivity === '' || selectSubActivity === undefined || selectSubActivity === null) {
      props?.dispatch.ePlantation.bkm?.clearStateGetBkmPaging()
      context.updateContext({
        ...context?.state,
        refreshKey: context.state.refreshKey + 1,
        params: {
          subActivityId: '',
          foremanId: q?.foremanId,
          divisionId: q?.divisionId,
          date: q?.dateBKM,
          nip: context.state.params?.nip,
          name: context.state.params?.name,
          block: context.state.params?.block,
          workStatus: context.state.params?.workStatus,
        }
      })
    }
  }, [selectSubActivity])

  return (
    <Fragment>
      <Grid container spacing={1}>
        <Grid item xs={12} md={5}>
          <AutocompleteSingleBoxed
            id={'subActivity'}
            name={'subActivity'}
            loading={loadingGetListSubActivity}
            placeholder='Pilih Sub Aktivitas'
            isOptionEqualToValue={(option, value) => option.value === value.value}
            getOptionLabel={(option) => option.value}
            label={'Sub Aktivitas'}
            onChange={(event, value) => {
              const v = value?.value as string
              setSelectSubActivity(v)
            }}
            options={optionSubactivity}
            fullWidth
          />
        </Grid>
        <Grid item xs={12} md={2} >
          <Button style={{width: "100%"}} disabled={!selectSubActivity} type={'button'} className="mt-5 w-100" onClick={submitTypeItem}>
            Pilih Sub Aktivitas
          </Button>
        </Grid>
        {access?.harvest?.bkmManage &&
          <Grid item xs={12} md={2}>
            <CreateBkmButton {...props} />
          </Grid>
        }
      </Grid>
    </Fragment>
  )
}


const BKMCardScreen: React.FC<ComponentProps> = props => {
  const classes = useStyles()
  const query = props.router.query as {divisionId: string, dateBkm: string, foremanId: string}
  const detailDivision = props.db.ePlantation.division.divisionDetail.data
  const date = query.dateBkm?.split('-')
  const dateInd = date !== undefined ? `${date[0]}-${date[1]}-${date[2]}` : undefined
  const getDateBkm = (dateInd === undefined) ? '' : getDateTimeArrayIndo(dateInd)
  const foremanList = useEmployeeOptionsAutobox({division: query?.divisionId})
  const foremanData = foremanList?.find(r => r?.id === query?.foremanId)

  return (
    <div className='grid'>
      <Paper className={'mx-0 my-10 p-8'} elevation={0} sx={{backgroundColor: '#f0f0f0', margin: 0}}>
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
                  primaryTypographyProps={{variant: 'subtitle2', gutterBottom: true, color: "#000"}}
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
                  primaryTypographyProps={{variant: 'subtitle2', gutterBottom: true, color: "#000"}}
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
                  primaryTypographyProps={{variant: 'subtitle2', gutterBottom: true, color: "#000"}}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Tanggal"
                  secondary={`${getDateBkm[0]}, ${getDateBkm[1]}`}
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
                  primaryTypographyProps={{variant: 'subtitle2', gutterBottom: true, color: "#000"}}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Mandor Panen"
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


const BKMTable: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const context = useContext<BkmTableContextType>(BkmTableContext)
  const refreshTable = useRefreshTable(BkmTableContext)

  const c = useStyles()
  const [curPage, setCurPage] = useState(0)
  const {data, loading} = props.db.ePlantation.bkm?.bkmPaging
  const q = props.router.query as {divisionId: string, dateBkm: string, foremanId: string}
  const date = q.dateBkm?.split('-')
  const dateInd = date !== undefined ? `${date[0]}-${date[2]}-${date[1]}` : undefined
  const [errorResp, setErrorRes] = React.useState(false)

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    harvest: {
      bkmManage: useAccessValue(roleModules, Access.BKM_MANAGE),
    },
  }

  async function getDataTable() {
    try {
      await props.dispatch.ePlantation.bkm.getBkmPaging({
        foremanId: q.foremanId,
        divisionId: q.divisionId,
        date: q?.dateBkm,
        page: context?.state?.params?.page || 0,
        limit: context?.state?.params?.limit || 10,
        sort: context?.state?.params?.sort || `bkmEmployees_createdAt:desc`,
        name: context?.state?.params?.name,
        nip: context?.state?.params?.nip,
        block: context?.state?.params?.block,
        workStatus: context?.state?.params?.workStatus,
        subActivityId: context?.state?.params?.subActivityId,
      }).unwrap()
    } catch (e) {
      setErrorRes(false)
    }
  }
  const [openEdit, setOpenEdit] = React.useState(false)
  const [selectedEditRow, setSelectedEditRow] = React.useState<any>()
  const error = props.db.ePlantation.bkm.deleteStatus.error as HTTPErrorType
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (q?.divisionId && q?.dateBkm && context?.state?.params?.subActivityId) {
        getDataTable()
      }
    }, 1000);
    return () => clearTimeout(delayDebounceFn);

  }, [q?.divisionId, q?.dateBkm, q?.foremanId, context?.state?.params?.sort, context?.state?.params?.page, context?.state?.params?.limit, context?.state?.params?.name, context?.state?.params?.block, context?.state?.params?.nip, context?.state?.params?.workStatus, context.state?.params?.subActivityId])
  return (
    data?.docs && data.docs.length > 0 ?
      <div style={{display: 'grid', overflow: 'auto'}}>
        {/* @ts-ignore */}
        <TableContainer component={Paper}>
          <Table size="small" aria-label="simple table" style={{position: "relative"}}>
            <TableHead>
              <TableRow sx={{background: '#E5E5E5'}}>
                <TableCell className={c.th} rowSpan={2}>NIP</TableCell>
                <TableCell className={c.th} rowSpan={2}>Nama Karyawan</TableCell>
                <TableCell className={c.th} rowSpan={2}>Jenis Karyawan</TableCell>
                <TableCell className={c.th} rowSpan={2}>Peran</TableCell>
                <TableCell className={c.th} rowSpan={2}>Supervisi</TableCell>
                <TableCell className={c.th} rowSpan={2}>Status Kerja</TableCell>
                <TableCell className={c.th} rowSpan={2}>Hari Kerja</TableCell>
                <TableCell className={c.th} rowSpan={2}>Blok</TableCell>
                <TableCell className={c.th} rowSpan={2}>Tahun Tanam</TableCell>
                <TableCell className={c.th} rowSpan={2}>Luas Blok</TableCell>
                <TableCell className={c.th} rowSpan={2}>Hasil Kerja (Ha)</TableCell>
                <TableCell className={c.th} rowSpan={2}>Janjang (Kg)</TableCell>
                <TableCell className={c.th} rowSpan={2}>Jumlah HK</TableCell>
                <TableCell className={c.th} rowSpan={2}>Keterangan</TableCell>
                <TableCell className={c.th} rowSpan={2}>Periode Panen</TableCell>
                {access?.harvest?.bkmManage &&
                  <TableCell className={c.th} rowSpan={2}>Aksi</TableCell>
                }
              </TableRow>
            </TableHead>
            <TableBody>
              {
                data.docs.map((row: BkmType, index: string) => {
                  return (
                    <TableRow
                      key={row.id + `${index}`}
                      sx={{borderWidth: 0.5, borderColor: "#E5E5E5", backgroundColor: row.absent === true ? '#FFFF' : '#F4DEE3'}}
                    >
                      <TableCell className={c.td} component="th" scope="row">{row?.user?.nip || '-'}</TableCell>
                      <TableCell className={c.td}>{row?.user?.name || '-'}</TableCell>
                      <TableCell className={c.td}>{row?.typeEmployee || '-'}</TableCell>
                      <TableCell className={c.td}>{row?.role?.name || '-'}</TableCell>
                      <TableCell className={c.td}>{row?.supervision?.name || '-'}</TableCell>
                      <TableCell className={c.td}>{row?.workStatus?.name || '-'}</TableCell>
                      <TableCell className={c.td}>{row?.workDay || '-'}</TableCell>
                      <TableCell className={c.td}>{row?.block?.code || '-'}</TableCell>
                      <TableCell className={c.td}>
                        {/* <BootstrapTooltip
                          title={(row.block?.plantingYear && row.block?.plantingYear?.length > 2) ? (row.block?.plantingYear || []).reduce(
                            (prev: any, current: any) =>
                              prev ? prev + ', ' + current : current, ''
                          ) : ''}
                          placement="bottom-start" arrow
                        >
                          <Typography sx={{display: 'flex', flexDirection: 'column'}}>
                            {
                              filteryears(row?.plantingYear)
                            }

                          </Typography>
                        </BootstrapTooltip> */}
                        <Typography className={c.td}>
                          {
                            row?.plantingYear
                          }

                        </Typography>
                      </TableCell>
                      <TableCell className={c.td}>{row?.block?.blockArea || '-'}</TableCell>
                      <TableCell className={c.td}>{row?.workResultHa || 0}</TableCell>
                      <TableCell className={c.td}>{row?.workResultKg || 0}</TableCell>
                      <TableCell className={c.td}>{row?.hkAmount || 0}</TableCell>
                      <TableCell className={c.td} >{row.absent === true ? 'Absen' : 'Tidak Absen'}</TableCell>
                      <TableCell className={c.td}>{row?.categoryChapel || '-'}</TableCell>
                      {access?.harvest?.bkmManage &&
                        <TableCell className={c.td}>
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
                            <DeleteBkmButton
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
                  )
                })
              }
              {
                loading === true && (
                  <TableRow style={{position: "absolute", top: "50%", left: "50%"}}>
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
            {value: 10, label: "10"},
            {value: 20, label: "20"},
            {value: 30, label: "30"},
          ]}
          rowsPerPage={context?.state?.params?.limit || 10}
          count={
            data?.totalDocs || 0
          }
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
        {access?.harvest?.bkmManage &&
          <CreateOrEditBKMDialog
            {...props}
            router={props.router}
            openCloseState={[openEdit, setOpenEdit]}
            isEdit={true}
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
          title={'BKM berhasil dihapus!'}
          onClickOuterDialog={() => openCloseDeleteSuccess[1](true)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              getDataTable()
              openCloseDeleteSuccess[1](false)
            }
          }}
        />
      </div>
      :
      <EmptyStateModule orgName="BKM" moduleName="" {...props} />
  )
}

const ExportBkmCsvButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()
  const context = useContext<BkmTableContextType>(BkmTableContext)
  const q = props.router.query as {divisionId: string, dateBkm: string, foremanId: string}
  const {data, loading, error} = props?.db?.ePlantation?.bkm?.exportCsvStatus
  const dataArrBKM = props.db.ePlantation.bkm.bkmPaging.data?.docs || []
  const [openError, setError] = useState(false)
  const bkmArr = props.db.ePlantation.bkm.bkmPaging.data || []
  const [open, setOpen] = useState(false)
  const handleClick = async () => {
    try {
      await props.dispatch.ePlantation.bkm.exportBkmCsv({divisionId: q.divisionId, date: q.dateBkm, foremanId: q.foremanId, subActivityId: (context?.state?.params?.subActivityId || undefined)}).unwrap()
      setOpen(false)
    } catch (e) {
      setError(true)
      setOpen(false)
    }
  }
  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.bkm.clearStateExportBkmCsv()
    }
  }, [])
  return (
    <>
      {/* @ts-ignore */}
      <LoadingButton
        loading={loading}
        onClick={() => setOpen(true)}
        className={'whitespace-nowrap px-10'}
        variant={'contained'}
        disabled={dataArrBKM.length === 0}>Export .xls</LoadingButton>
      <ConfirmationDialog
        open={open}
        title={'Anda yakin akan mengekspor data BKM Panen?'}
        message={'Data BKM Panen akan diekspor dalam format.xls'}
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

export const CreateBkmButton: React.FC<ComponentProps> = props => {
  const openCloseState = useState(false)
  const refreshTable = useRefreshTable(BkmTableContext)
  const [open, setOpenDialog] = openCloseState
  const context = useContext<BkmTableContextType>(BkmTableContext)
  const q = props.router?.query as {divisionId: string, dateBkm: string, foremanId: string}
  async function getDataTable() {
    await props.dispatch.ePlantation.bkm.getBkmPaging({divisionId: q?.divisionId, date: q?.dateBkm, subActivityId: context?.state?.params?.subActivityId, foremanId: q.foremanId, limit: 10, page: 0})
  }
  return (
    <>
      <Button onClick={() => setOpenDialog(true)} style={{width: "100%"}}
        className="mt-5 w-100"
        disabled={context?.state?.params?.subActivityId === '' || !context?.state?.params?.subActivityId || context?.state?.params?.subActivityId === null}
      >
        Tambah BKM
      </Button>
      {q?.divisionId &&
        <CreateOrEditBKMDialog
          {...props}
          openCloseState={openCloseState}
          callback={() => {
            refreshTable()
            getDataTable()
          }}
        />
      }
    </>
  )
}

const BKMToolbar: React.FC<ComponentProps> = props => {
  const q = props.router.query as {dateBkm: string, divisionId: string}
  const division = props.db.ePlantation.division?.divisionDetail?.data

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    harvest: {
      bkmManage: useAccessValue(roleModules, Access.BKM_MANAGE),
    },
  }
  return (
    <>
      <Box>
        <FilterSubActivity {...props} />
        <Box
          className={'my-4 flex flex-col md:flex-row items-start md:items-center'}
        >
          <SearchBkm {...props} />
          <Box mr={1} />
          <SortingButton {...props} />
          <Box mr={1} />
          <ExportBkmCsvButton {...props} />
        </Box>
      </Box>
    </>
  )
}

const BKMListScreen: React.FC<ComponentProps> = props => {
  const [state, updateContext] = useState<TableState<BkmType, Partial<BkmPagingParams>>>({refreshKey: 0})
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    harvest: {
      bkmRead: useAccessValue(roleModules, Access.BKM_READ),
    },
  }
  useEffect(() => {
    if (access?.harvest?.bkmRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.harvest?.bkmRead])

  /**
   * Perform clean up after using context
   */

  useEffect(() => {
    return () => {
      updateContext({refreshKey: 0})
    }
  }, [])


  return (
    access?.harvest?.bkmRead ?
      <BkmTableContext.Provider value={{state, updateContext}}>
        <Container maxWidth={false}>
          <BKMCardScreen {...props} />
          <BKMToolbar {...props} />
          <BKMTable {...props} />
        </Container >
      </BkmTableContext.Provider>
      :
      <></>
  )
}

export default BKMListScreen