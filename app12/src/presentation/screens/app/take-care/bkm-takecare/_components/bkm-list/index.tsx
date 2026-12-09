import React, { useState, useEffect, useContext, ChangeEvent, MouseEvent } from 'react'
import { ComponentProps } from "@app/model/ComponentProps";
import Container from '@mui/material/Container'
import { TableState, useRefreshTable } from '@domain/utils/hooks/material-table';
import { BkmTakeCarePagingParams, BkmTakeCareType } from '@app/model/BkmTakeCare';
import BKMTakeCareTableContext, { BKMTakeCareTableContextType } from '../../contex';
import Paper from '@mui/material/Paper'
import Grid from '@mui/material/Grid'
import Button from "@mui/material/Button"
import Box from '@mui/material/Box'
import ListItemAvatar from '@mui/material/ListItemAvatar';
import makeStyles from '@mui/styles/makeStyles';
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from "@mui/material/ListItemText"
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import CheckIcon from '@mui/icons-material/Check'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import { Theme } from '@mui/material/styles'
import ConfirmationDialog from '@components/confirmation-dialog'
import { OrganisasiNameIcon, DivisionAreaIcon, CalendarIcon, PersonIcon } from '@app/presentation/components/icons';
import SearchBox, { AdvancedSearch } from '@components/search-box'
import PopoverIconButton from '@components/popover-icon-button'
import CreateOrEditBKMTakeCareDialog from '@app/presentation/screens/app/take-care/bkm-takecare/_components/create-or-edit-dialog'
import EmptyStateModule from '@app/presentation/components/empty-state'
import { HTTPErrorType } from '@app/model/ResponseType';
import { IconButton, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow } from '@mui/material';
import parseInt from 'lodash/parseInt'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import { getDateTimeArrayIndo } from '@app/presentation/utils/data';
import { useBlockListForeman } from '@domain/redux/e-plantation/block/hook';
import CircularIndeterminate from '@app/presentation/components/loading/loading';
import { filteryears } from '@app/presentation/utils/data'
import Tooltip, { tooltipClasses, TooltipProps } from "@mui/material/Tooltip";
import { styled } from '@mui/material/styles';
import Access from '@domain/utils/accesses';
import { useAccessValue } from '@domain/utils/hooks/access';
import AutocompleteSingleBoxed from '@app/presentation/components/autocomplete-single-boxed';
import { useSelector } from 'react-redux';
import { RootState } from '@domain/redux/store';
import { useSubActivityByTakeCareOptions, useSubActivityOptionsByCategory } from '@domain/redux/e-plantation/sub-activity/hook';
import { useEmployeeOptionsAutobox } from '@domain/redux/e-plantation/employee/hook';
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const useStyles = makeStyles((theme: Theme) => ({
  widthAvatar: {
    minWidth: 53
  },
  td: { borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },
  th: { borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },
}))

const BootstrapTooltip = styled(({ className, ...props }: TooltipProps) => (
  <Tooltip {...props} arrow classes={{ popper: className }} />
))(({ theme }) => ({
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

const BMKTakeCareCardScreen: React.FC<ComponentProps> = props => {
  const q = props?.router?.query as { divisionId: string, dateBKMTakeCare: string, foremanId: string }
  const divDetail = props?.db?.ePlantation?.division?.divisionDetail?.data
  const date = getDateTimeArrayIndo(q?.dateBKMTakeCare || '')[1]
  const foremanList = useEmployeeOptionsAutobox({ division: q?.divisionId })
  // const foremanList = useBlockListForeman({ division: q?.divisionId })
  const foremanData = foremanList?.find(r => r?.id === q?.foremanId)
  const c = useStyles()
  return (
    <div className="grid">
      <Paper className={'mx-0 my-10 p-8'} elevation={0} sx={{ backgroundColor: '#f0f0f0', margin: 0 }}>
        <Grid container spacing={0} mt={0} className={'whitespace-nowrap'}>
          <Grid item xs={12} md={3}>
            <Box p={1} display={'flex'} alignItems={'flex-start'}>
              <ListItemAvatar className={c.widthAvatar}>
                <OrganisasiNameIcon
                  sx={{
                    fill: '#F4F4F4',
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
                  secondary={divDetail?.organization?.name || ''}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display={'flex'} alignItems="flex-start">
              <ListItemAvatar className={c.widthAvatar}>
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
                  secondary={divDetail?.name || ''}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display={'flex'} alignItems="flex-start">
              <ListItemAvatar className={c.widthAvatar}>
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
                  secondary={date || ''}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3} >
            <Box p={1} display={'flex'} >
              <ListItemAvatar className={c.widthAvatar}>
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
                  primary="Mandor Rawat"
                  // @ts-ignore
                  secondary={foremanData?.label || ''}
                />
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </div>
  )
}

const SearchBKMTakeCare: React.FC<ComponentProps> = props => {
  const context = useContext<BKMTakeCareTableContextType>(BKMTakeCareTableContext)
  const refreshTable = useRefreshTable(BKMTakeCareTableContext)
  const [activeLabel, setActiveLabel] = useState('')
  const [advancedSearches, setAdvancedSearches] = useState<AdvancedSearch[]>([
    { label: 'NIP', value: null },
    { label: 'Nama Karyawan', value: null },
    { label: 'Nama Blok', value: null },
    { label: 'Status Kerja', value: null },
  ])

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        nip: (activeLabel === 'NIP') || (activeLabel === '') ? event.target.value : '',
        name: (activeLabel === 'Nama Karyawan') ? event.target.value : '',
        block: (activeLabel === 'Nama Blok') ? event.target.value : '',
        workStatus: (activeLabel === 'Status Kerja') ? event.target.value : '',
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
        nip: advancedSearches.find((advanced) => advanced.label === 'NIP')?.value!,
        name: advancedSearches.find((advanced) => advanced.label === 'Nama Karyawan')?.value!,
        block: advancedSearches.find((advanced) => advanced.label === 'Nama Blok')?.value!,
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
            if (advanced.label === 'NIP') {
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

const SortingBKMTakeCare: React.FC<ComponentProps> = props => {
  const context = useContext<BKMTakeCareTableContextType>(BKMTakeCareTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{ color: 'inherit' }}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({ anchorEl, setAnchorEl, handleClose }) => {
        const handleClickItem = (sort: BkmTakeCarePagingParams['sort']) => {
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
                onClick={() => handleClickItem('bkmEmployees_createdAt:desc')}
                sx={{
                  backgroundColor: selected === 'bkmEmployees_createdAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'bkmEmployees_createdAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Terakhir Dibuat</Typography>
                {selected === 'bkmEmployees_createdAt:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('bkmEmployees_updatedAt:desc')}
                sx={{
                  backgroundColor: selected === 'bkmEmployees_updatedAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'bkmEmployees_updatedAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Terakhir Diubah</Typography>
                {selected === 'bkmEmployees_updatedAt:desc' ? CheckList : null}
              </MenuItem>
            </div>
          </div>
        )
      }}
    </PopoverIconButton>
  )
}

const ExportBKMTakeCareXlsButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const { state } = useContext<BKMTakeCareTableContextType>(BKMTakeCareTableContext)
  const q = props?.router?.query as { divisionId: string, dateBKMTakeCare: string, foremanId: string }
  const { data, loading, error } = props.db.ePlantation.bkmTakeCare.bkmTakeCaresPaging
  const [openError, setError] = React.useState(false)
  const [open, setOpen] = useState(false)
  const handleClick = async () => {
    try {
      await props.dispatch.ePlantation.bkmTakeCare.exportBkmTakeCaresCsv({ divisionId: q?.divisionId!, date: q?.dateBKMTakeCare, foremanId: q?.foremanId, subActivityId: state.params?.subActivityId! }).unwrap()
      setOpen(false)
    } catch (e) {
      setOpen(false)
      setError(true)
    }
  }
  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.bkmTakeCare.clearStateExportBkmTakeCaresCsv()
    }
  }, [])
  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        className={'whitespace-nowrap px-10'}
        variant={'contained'}
        disabled={data?.docs?.length === 0 || state.params?.subActivityId === ''}
      >Export .xls</Button>
      <ConfirmationDialog
        open={open}
        title={'Anda yakin akan mengekspor data BKM Rawat?'}
        message={'Data BKM Rawat akan diekspor dalam format.xls'}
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

const CreateBKMTakeCare: React.FC<ComponentProps> = props => {
  const openCloseState = React.useState(false)
  const refreshTable = useRefreshTable(BKMTakeCareTableContext)
  const context = useContext<BKMTakeCareTableContextType>(BKMTakeCareTableContext)
  const [open, setOpenDialog] = openCloseState
  const q = props.router.query as { divisionId: string, dateBKMTakeCare: string, foremanId: string }
  async function getDataTable() {
    await props.dispatch.ePlantation.bkmTakeCare.getBkmTakeCarePaging({
      divisionId: q?.divisionId,
      date: q?.dateBKMTakeCare,
      foremanId: q?.foremanId,
      subActivityId: context?.state?.params?.subActivityId,
      limit: 10,
      page: 0
    })
  }

  return (
    <>
      <Button onClick={() => setOpenDialog(true)}
        style={{ width: "100%" }}
        className="mt-5 w-100"
        disabled={context?.state?.params?.subActivityId === '' || !context?.state?.params?.subActivityId || context?.state?.params?.subActivityId === null}
      >
        Tambah BKM Rawat
      </Button>
      {q?.divisionId &&
        <CreateOrEditBKMTakeCareDialog
          {...props}
          openCloseState={openCloseState}
          callback={() => {
            getDataTable()
          }}
        />
      }
    </>
  )
}

const DeleteBKMTakecareButton: React.FC<
  ComponentProps & {
    data: any
    openCloseError: [boolean, (data: boolean) => void]
    openCloseSuccess: [boolean, (data: boolean) => void]
  }
> = ({ dispatch, data, ...props }) => {
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    dispatch.ePlantation.bkmTakeCare.clearStateDeleteBkmTakeCare
  }
  const handleDelete = async () => {
    try {
      await dispatch.ePlantation.bkmTakeCare.deleteBkmTakeCare({ id: data.id! }).unwrap()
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
        title={`Anda yakin ingin menghapus BKM Rawat?`}
        message={
          'Menghapus BKM Rawat akan menghapus data di dalamnya dan tidak dapat dikembalikan.'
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

const BKMTakeCareTable: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const context = useContext<BKMTakeCareTableContextType>(BKMTakeCareTableContext)
  const c = useStyles()
  const [curPage, setCurPage] = useState(0)
  const { data, loading } = props.db.ePlantation.bkmTakeCare?.bkmTakeCaresPaging
  const q = props.router.query as { divisionId: string, dateBKMTakeCare: string, foremanId: string }
  async function getDataTable() {
    await props.dispatch.ePlantation.bkmTakeCare.getBkmTakeCarePaging({
      foremanId: q.foremanId,
      divisionId: q.divisionId,
      date: q?.dateBKMTakeCare,
      nip: context?.state?.params?.nip,
      name: context?.state?.params?.name,
      block: context?.state?.params?.block,
      workStatus: context?.state?.params?.workStatus,
      page: context?.state?.params?.page || 0,
      limit: context?.state?.params?.limit || 10,
      sort: context?.state?.params?.sort || `bkmEmployees_createdAt:desc`,
      subActivityId: context?.state?.params?.subActivityId,
    }).unwrap()
  }
  const [openEdit, setOpenEdit] = React.useState(false)
  const [selectedEditRow, setSelectedEditRow] = React.useState<any>()
  const error = props.db.ePlantation.bkm.deleteStatus.error as HTTPErrorType
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    bkmTakeCare: {
      bkmTakeCareManage: useAccessValue(roleModules, Access.BKM_TAKECARE_MANAGE),
    },
  }

  useEffect(() => {
    if (q?.divisionId && q?.dateBKMTakeCare || context?.state?.params?.subActivityId) {
      getDataTable()
    }
  }, [
    q?.divisionId,
    q?.dateBKMTakeCare,
    q?.foremanId,
    context?.state?.params?.nip,
    context?.state?.params?.name,
    context?.state?.params?.block,
    context?.state?.params?.workStatus,
    context?.state?.params?.sort,
    context?.state?.params?.page,
    context?.state?.params?.limit,
    context?.state?.params?.subActivityId,
  ])
  const numberOfLengTable = data?.docs.map((e) => e?.bkmMaterials?.length)
  const materialHeaders = (numLength: number[]) => {
    const temp = []
    let tempNumber = 0;
    for (let i = 0; i < numLength?.length; i++) {
      if (numLength[i] > tempNumber) {
        tempNumber = numLength[i];
      }
    }

    if (tempNumber > 0) {
      for (let i = 0; i < tempNumber; i++) {
        const tempObj = {
          material: `Material ${i + 1}`,
          totalMaterial: `Jumlah Material`,
        }
        temp.push(tempObj)
      }
    }
    return temp

  }
  const materialBodys = (numLength: number[], row: any) => {
    const temp = []
    let tempNum = 0;
    for (let i = 0; i < numLength.length; i++) {
      if (numLength[i] > tempNum) {
        tempNum = numLength[i]
      }
    }

    if (tempNum > 0) {
      for (let i = 0; i < tempNum; i++) {
        const tempObj = (
          <React.Fragment key={i}>
            <TableCell className={c.td}>{row[i]?.material?.name || '-'}</TableCell>
            <TableCell className={c.td}>{row[i]?.qty || '-'}</TableCell>
          </React.Fragment>
        )
        temp.push(tempObj)
      }
    }
    return temp
  }
  const headerName = materialHeaders(numberOfLengTable)
  return (
    data?.docs && data?.docs?.length > 0 ?
      <div style={{ display: 'grid' }} >
        <TableContainer component={Paper} sx={{ marginTop: 4 }}>
          <Table sx={{ minWidth: 650 }} size="small" aria-label="simple table">
            <TableHead>
              <TableRow sx={{ background: '#E5E5E5' }}>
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
                <TableCell className={c.th} rowSpan={2}>Jumlah HK</TableCell>
                {
                  headerName.map((e, index) => {
                    return (
                      <React.Fragment key={index}>
                        <TableCell className={c.th} rowSpan={2}>{e.material}</TableCell>
                        <TableCell className={c.th} rowSpan={2}>{e.totalMaterial}</TableCell>
                      </React.Fragment>
                    )
                  })
                }
                {access?.bkmTakeCare?.bkmTakeCareManage &&
                  <TableCell className={c.th} rowSpan={2}>Aksi</TableCell>
                }
                <TableCell className={c.th} rowSpan={2}>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {
                data?.docs?.map((row: any, index: any) => {
                  return (
                    <TableRow
                      key={row?.id + `${index}`}
                      sx={{ borderWidth: 0.5, borderColor: "#E5E5E5", backgroundColor: row.absent === true ? '#FFFF' : '#F4DEE3' }}
                    >
                      <TableCell className={c.td} component="th" scope="row">{row.user?.nip || '-'}</TableCell>
                      <TableCell className={c.td}>{row?.user?.name || '-'}</TableCell>
                      <TableCell className={c.td}>{row?.typeEmployee || '-'}</TableCell>
                      <TableCell className={c.td}>{row?.role?.name || '-'}</TableCell>
                      <TableCell className={c.td}>{row?.supervision?.name || '-'}</TableCell>
                      <TableCell className={c.td}>{row?.workStatus?.name || '-'}</TableCell>
                      <TableCell className={c.td}>{row?.workDay || '-'}</TableCell>
                      <TableCell className={c.td}>{row?.block?.code || '-'}</TableCell>
                      <TableCell className={c.td}>
                        <BootstrapTooltip
                          title={(row.block?.plantingYear && row.block?.plantingYear?.length > 2) ? (row.block?.plantingYear || []).reduce(
                            (prev: any, current: any) =>
                              prev ? prev + ', ' + current : current, ''
                          ) : ''}
                          placement="bottom-start" arrow
                        >
                          <Typography sx={{ display: 'flex', flexDirection: 'column' }}>
                            {
                              filteryears(row?.block?.plantingYear)
                            }
                          </Typography>
                        </BootstrapTooltip>
                      </TableCell>
                      <TableCell className={c.td}>{row?.block?.blockArea || '-'}</TableCell>
                      <TableCell className={c.td}>{row?.workResultHa || 0}</TableCell>
                      <TableCell className={c.td}>{row?.hkAmount || 0}</TableCell>
                      {materialBodys(numberOfLengTable, row?.bkmMaterials)}
                      {access?.bkmTakeCare?.bkmTakeCareManage &&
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
                            <DeleteBKMTakecareButton
                              {...props}
                              router={props.router}
                              data={row}
                              openCloseError={openCloseDeleteError}
                              openCloseSuccess={openCloseDeleteSuccess}
                            />
                          </div>
                        </TableCell>
                      }
                      <TableCell className={c.td}>{row?.absent ? "Absen" : "Tidak Absen" || 0}</TableCell>
                    </TableRow>
                  )
                })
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
                limit: parseInt(val) || 0
              }
            })
          }}
        />
        {access?.bkmTakeCare?.bkmTakeCareManage &&
          <CreateOrEditBKMTakeCareDialog
            {...props}
            router={props.router}
            openCloseState={[openEdit, setOpenEdit]}
            isEdit={true}
            isDetail={true}
            initEditValue={selectedEditRow!}
            callback={() => {
              getDataTable()
              setOpenEdit(false)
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
          title={'BKM Rawat berhasil dihapus!'}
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
      <>
        {
          loading ?
            <Box style={{ alignItems: "center", display: "flex", justifyContent: "center" }}>
              <CircularIndeterminate />
            </Box>
            :
            <EmptyStateModule orgName="BKM" moduleName="" {...props} />
        }
      </>
  )
}

const FilterSubActivity: React.FC<ComponentProps> = props => {
  const [selectSubActivity, setSelectSubActivity] = React.useState("")
  const context = useContext<BKMTakeCareTableContextType>(BKMTakeCareTableContext)
  const q = props.router?.query as { divisionId: string, year?: string, month?: string, dateBKMTakeCare?: string, foremanId?: string }
  const loadingGetListSubActivity = useSelector((state: RootState) => state.ePlantation.subActivity.subActivityList.loading)
  const optionSubactivity = useSubActivityByTakeCareOptions()
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    bkmTakeCare: {
      bkmTakeCareManage: useAccessValue(roleModules, Access.BKM_TAKECARE_MANAGE),
    },
  }

  const submitTypeItem = (e: any) => {
    e.preventDefault()
    context.updateContext({
      ...context.state,
      refreshKey: context.state.refreshKey + 1,
      params: {
        ...context.state?.params,
        subActivityId: selectSubActivity,
        foremanId: q.foremanId,
        divisionId: q.divisionId,
        date: q?.dateBKMTakeCare,
        nip: context?.state?.params?.nip,
        name: context?.state?.params?.name,
        block: context?.state?.params?.block,
        workStatus: context?.state?.params?.workStatus,
      }
    })
  }

  useEffect(() => {
    if (selectSubActivity === '' || selectSubActivity === undefined || selectSubActivity === null) {
      props.dispatch.ePlantation.bkmTakeCare.clearStateGetBKMTakeCarePaging()
      context.updateContext({
        ...context.state,
        refreshKey: context.state.refreshKey + 1,
        params: {
          subActivityId: '',
          foremanId: q.foremanId,
          divisionId: q.divisionId,
          date: q?.dateBKMTakeCare,
          nip: context?.state?.params?.nip,
          name: context?.state?.params?.name,
          block: context?.state?.params?.block,
          workStatus: context?.state?.params?.workStatus,
        }
      })
    }
  }, [selectSubActivity])

  return (
    <>
      <Grid container spacing={1}>
        <Grid item xs={12} md={5}>
          <AutocompleteSingleBoxed
            id={'subActivity'}
            name={'subActivity'}
            loading={loadingGetListSubActivity}
            placeholder={'Pilih Sub Aktivitas'}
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
          <Button style={{ width: "100%" }} disabled={!selectSubActivity || selectSubActivity === ''} type={'button'} className="mt-5 w-100" onClick={submitTypeItem}>
            Pilih Sub Aktivitas
          </Button>
        </Grid>
        {access?.bkmTakeCare?.bkmTakeCareManage &&
          <Grid item xs={12} md={2}>
            <CreateBKMTakeCare {...props} />
          </Grid>
        }
      </Grid>
    </>
  )
}

const BKMTakeCareToolbar: React.FC<ComponentProps> = props => {
  return (
    <>
      <Box>
        <FilterSubActivity {...props} />
        <Box
          className={'my-4 flex flex-col md:flex-row items-start md:items-center'}
        >
          <SearchBKMTakeCare {...props} />
          <Box mr={1} />
          <SortingBKMTakeCare {...props} />
          <Box mr={1} />
          <ExportBKMTakeCareXlsButton {...props} />
        </Box>
      </Box>
    </>
  )
}


const BKMTakeCareListScreen: React.FC<ComponentProps> = props => {

  const [state, updateContext] = useState<TableState<BkmTakeCareType, Partial<BkmTakeCarePagingParams>>>({ refreshKey: 0 })

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    bkmTakeCare: {
      bkmTakeCareRead: useAccessValue(roleModules, Access.BKM_TAKECARE_READ),
    },
  }
  useEffect(() => {
    if (access?.bkmTakeCare?.bkmTakeCareRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.bkmTakeCare?.bkmTakeCareRead])

  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])

  return (
    <BKMTakeCareTableContext.Provider value={{ state, updateContext }}>
      <Container maxWidth={false}>
        <BMKTakeCareCardScreen {...props} />
        <BKMTakeCareToolbar {...props} />
        <BKMTakeCareTable {...props} />
      </Container>
    </BKMTakeCareTableContext.Provider>
  )
}

export default BKMTakeCareListScreen