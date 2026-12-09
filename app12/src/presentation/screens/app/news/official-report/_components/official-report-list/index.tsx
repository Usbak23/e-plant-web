import React, { useState, useEffect, useContext, ChangeEvent, MouseEvent } from 'react'
import { ComponentProps } from "@app/model/ComponentProps";
import Container from '@mui/material/Container'
import { TableState, useRefreshTable } from '@domain/utils/hooks/material-table';
import { OfficialReportPagingParams, OfficialReportType } from '@app/model/OfficialReport';
import OfficialReportTableContext, { OfficialReportTableContextType } from '../../contex';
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
import LoadingButton from '@mui/lab/LoadingButton'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import { Theme } from '@mui/material/styles'
import ConfirmationDialog from '@components/confirmation-dialog'
import { OrganisasiNameIcon, DivisionAreaIcon, CalendarIcon, PersonIcon } from '@app/presentation/components/icons';
import SearchBox, { AdvancedSearch } from '@components/search-box'
import PopoverIconButton from '@components/popover-icon-button'
import CreateOrEditOfficialReportDialog from '@app/presentation/screens/app/news/official-report/_components/create-or-edit-dialog'
import EmptyStateModule from '@app/presentation/components/empty-state'
import { HTTPErrorType } from '@app/model/ResponseType';
import { IconButton, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow } from '@mui/material';
import * as _ from 'lodash'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import { getDateTimeArrayIndo, monthList } from '@app/presentation/utils/data';
import { useBlockListForeman } from '@domain/redux/e-plantation/block/hook';
import CircularIndeterminate from '@app/presentation/components/loading/loading';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { filteryears } from '@app/presentation/utils/data'
import Tooltip, { tooltipClasses, TooltipProps } from "@mui/material/Tooltip";
import { styled } from '@mui/material/styles';
import { OptionProps } from '@app/model/Base';
import SelectBox from '@app/presentation/components/select-box';
import Access from '@domain/utils/accesses';
import { useAccessValue } from '@domain/utils/hooks/access';
import routes from '@presentation/Routes'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const __MONTHS__ = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']

const useStyles = makeStyles(() => ({
  widthAvatar: {
    minWidth: 53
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


const OfiicialReportCardScreen: React.FC<ComponentProps> = props => {
  const q = props?.router?.query as { divisionId: string, month: string, year: string }
  const divDetail = props?.db?.ePlantation?.division?.divisionDetail?.data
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
                  primary="Organisasi"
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
                  primary="Bulan"
                  // @ts-ignore
                  secondary={q?.month || ''}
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
                  primary="Tahun"
                  // @ts-ignore
                  secondary={q?.year || ''}
                />
              </Box>
            </Box>
          </Grid>

        </Grid>
      </Paper>
    </div>
  )
}

const SearchOfficialReport: React.FC<ComponentProps> = () => {
  const context = useContext<OfficialReportTableContextType>(OfficialReportTableContext)
  const refreshTable = useRefreshTable(OfficialReportTableContext)
  const [activeLabel, setActiveLabel] = React.useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    { label: 'Nama Blok', value: null },
    { label: 'Sub Aktivitas', value: null },
    { label: 'Nama Karyawan', value: null }
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        blockCode: (activeLabel === 'Nama Blok') || (activeLabel === '') ? event.target.value : '',
        subActivityName: activeLabel === 'Sub Aktivitas' ? event.target.value : '',
        userName: activeLabel === 'Nama Karyawan' ? event.target.value : '',
      }
    })
  }

  const handleSearch = () => {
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
        blockCode: advancedSearches.find((advanced) => advanced.label === 'Nama Blok')?.value!,
        subActivityName: advancedSearches.find((advanced) => advanced.label === 'Sub Aktivitas')?.value!,
        userName: advancedSearches.find((advanced) => advanced.label === 'Nama Karyawan')?.value!,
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
const SortingOfficialReport: React.FC<ComponentProps> = () => {
  const context = useContext<OfficialReportTableContextType>(OfficialReportTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{ color: 'inherit' }}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({ handleClose }) => {
        const handleClickItem = (sort: OfficialReportPagingParams['sort']) => {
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
                onClick={() => handleClickItem('user_name:asc')}
                sx={{
                  backgroundColor: selected === 'user_name:asc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'user_name:asc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Nama Karyawan A-Z</Typography>
                {selected === 'user_name:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('user_name:desc')}
                sx={{
                  backgroundColor: selected === 'user_name:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'user_name:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Nama Karyawan Z-A</Typography>
                {selected === 'user_name:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('officialReports_createdAt:desc')}
                sx={{
                  backgroundColor: selected === 'officialReports_createdAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'officialReports_createdAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Terakhir Dibuat</Typography>
                {selected === 'officialReports_createdAt:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('officialReports_updatedAt:desc')}
                sx={{
                  backgroundColor: selected === 'officialReports_updatedAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'officialReports_updatedAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Terakhir Diubah</Typography>
                {selected === 'officialReports_updatedAt:desc' ? CheckList : null}
              </MenuItem>
            </div>
          </div>
        )
      }}
    </PopoverIconButton>
  )
}

// const ExportOfficialReportXlsButton: React.FC<ComponentProps> = props => {
//   const { state } = useContext<OfficialReportTableContextType>(OfficialReportTableContext)
//   const q = props?.router?.query as { divisionId: string, dateOfficialReport: string, foremanId: string }
//   const { data, loading, error } = props.db.ePlantation.officialReport.OfficialReportsPaging
//   const [openError, setError] = React.useState(false)
//   const [open, setOpen] = useState(false)
//   const handleClick = async () => {
//     try {
//       await props.dispatch.ePlantation.officialReport.exportOfficialReportsCsv({ divisionId: q?.divisionId!, date: q?.dateOfficialReport, foremanId: q?.foremanId, subActivityId: state.params?.subActivityId! }).unwrap()
//       setOpen(false)
//     } catch (e) {
//       setOpen(false)
//       setError(true)
//     }
//   }
//   useEffect(() => {
//     return () => {
//       props.dispatch.ePlantation.officialReport.clearStateExportOfficialReportsCsv()
//     }
//   }, [])
//   return (
//     <>
//       <LoadingButton
//         loading={loading}
//         onClick={() => setOpen(true)}
//         className={'whitespace-nowrap px-10'}
//         variant={'contained'}
//         disabled={data?.docs?.length === 0 || state.params?.subActivityId === ''}
//       >Export .xls</LoadingButton>
//       <ConfirmationDialog
//         open={open}
//         title={'Anda yakin akan mengekspor data BKM Rawat?'}
//         message={'Data BKM Rawat akan diekspor dalam format.xls'}
//         onClickOuterDialog={() => setOpen(true)}
//         variant={'warning'}
//         primaryButtonProps={{
//           label: 'Export',
//           onClick: () => handleClick()
//         }}
//         secondaryButtonProps={{
//           label: 'Batal',
//           onClick: () => setOpen(false)
//         }}
//       />
//       <ConfirmationDialog
//         open={openError}
//         title={error?.message || 'Error'}
//         variant={error?.severity}
//         onClickOuterDialog={() => setError(false)}
//       />
//     </>
//   )
// }

const CreateOfficialReport: React.FC<ComponentProps> = props => {
  const openCloseState = React.useState(false)
  const context = useContext<OfficialReportTableContextType>(OfficialReportTableContext)
  const [open, setOpenDialog] = openCloseState
  const q = props.router.query as { divisionId: string, year: string, month: string }
  const monthIndex = __MONTHS__.indexOf(q?.month) + 1

  async function getDataTable() {
    const params: any = {
      divisionId: q.divisionId,
      page: context?.state?.params?.page || 0,
      limit: context?.state?.params?.limit || 10,
      sort: context?.state?.params?.sort || `user_name:asc`,
      month: `${monthIndex}`,
      year: q?.year,
      blockCode: context?.state?.params?.blockCode || '',
      subActivityName: context?.state?.params?.subActivityName || '',
      userName: context?.state?.params?.userName || ''
    }
    Object.keys(params).forEach(key => {
      if (params[key] === '') {
        delete params[key];
      }
    });
    await props.dispatch.ePlantation.officialReport.getOfficialReportPaging(params).unwrap()
  }

  return (
    <>
      <Button onClick={() => setOpenDialog(true)}
        style={{ width: "100%" }}
        className="w-100"
      >
        Tambah Berita Acara
      </Button>
      {q?.divisionId &&
        <CreateOrEditOfficialReportDialog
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

const DeleteOfficialReportButton: React.FC<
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
    dispatch.ePlantation.officialReport.clearStateDeleteOfficialReport
  }
  const handleDelete = async () => {
    try {
      await dispatch.ePlantation.officialReport.deleteOfficialReport({ id: data.id! }).unwrap()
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
        title={`Anda yakin ingin menghapus Berita Acara?`}
        message={
          'Menghapus Berita Acara akan menghapus data di dalamnya dan tidak dapat dikembalikan.'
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

const OfficialReportTable: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const context = useContext<OfficialReportTableContextType>(OfficialReportTableContext)
  const c = useStyles()
  const [curPage, setCurPage] = useState(0)
  const currentUserId = props?.db?.user?.currentUser?.data?.id
  // can't destruct data for undifined value
  // const { data, loading } = props.db.ePlantation.officialReport?.officialReportPaging
  const data = props.db.ePlantation.officialReport?.officialReportPaging?.data
  const loading = props.db.ePlantation?.officialReport?.officialReportPaging?.loading
  const q = props.router.query as { divisionId: string, officialReportId: string, month: string, year: string }
  const monthIndex = __MONTHS__.indexOf(q?.month) + 1
  async function getDataTable() {
    const params: any = {
      divisionId: q.divisionId,
      page: context?.state?.params?.page || curPage,
      limit: context?.state?.params?.limit || 10,
      sort: context?.state?.params?.sort || `user_name:asc`,
      month: `${monthIndex}`,
      year: q?.year,
      blockCode: context?.state?.params?.blockCode || '',
      subActivityName: context?.state?.params?.subActivityName || '',
      userName: context?.state?.params?.userName || ''
    }
    Object.keys(params).forEach(key => {
      if (params[key] === '') {
        delete params[key];
      }
    });
    await props.dispatch.ePlantation.officialReport.getOfficialReportPaging(params).unwrap()
  }
  const [openEdit, setOpenEdit] = React.useState(false)
  const [selectedEditRow, setSelectedEditRow] = React.useState<any>()
  const error = props.db.ePlantation.bkm.deleteStatus.error as HTTPErrorType
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    OfficialReport: {
      OfficialReportManage: useAccessValue(roleModules, Access.OFFICIAL_REPORT_MANAGE),
    },
  }

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (q?.divisionId) {
        getDataTable()
      }
    }, 1000);
    return () => clearTimeout(delayDebounceFn);
  }, [
    q?.divisionId,
    q?.month,
    q?.year,
    context?.state?.params?.userName,
    context?.state?.params?.blockCode,
    context?.state?.params?.subActivityName,
    context?.state?.params?.sort,
    context?.state?.params?.page,
    context?.state?.params?.limit,
  ])

  return (
    data?.docs && data?.docs?.length > 0 ?
      <div style={{ display: 'grid' }} >
        <TableContainer component={Paper} sx={{ marginTop: 4 }}>
          <Table sx={{ minWidth: 650 }} size="small" aria-label="simple table">
            <TableHead>
              <TableRow sx={{ background: '#E5E5E5' }}>
                <TableCell className={c.th} rowSpan={2}>Karyawan</TableCell>
                <TableCell className={c.th} rowSpan={2}>No. Berita Acara</TableCell>
                <TableCell className={c.th} rowSpan={2}>Tanggal</TableCell>
                <TableCell className={c.th} rowSpan={2}>Blok</TableCell>
                <TableCell className={c.th} rowSpan={2}>Kategori</TableCell>
                <TableCell className={c.th} rowSpan={2}>Subjek</TableCell>
                <TableCell className={c.th} rowSpan={2}>Sub Aktivitas</TableCell>
                {access?.OfficialReport?.OfficialReportManage &&
                  <TableCell className={c.th} rowSpan={2} style={{ width: "1%" }}>Aksi</TableCell>
                }
              </TableRow>
            </TableHead>
            <TableBody>
              {
                data?.docs?.map((row: OfficialReportType, index: any) => {
                  return (
                    <TableRow
                      key={row?.id + `${index}`}
                      sx={{ borderWidth: 0.5, borderColor: "#E5E5E5" }}
                    >
                      <TableCell className={c.td} component="th" scope="row">{row?.user?.name || '-'}</TableCell>
                      <TableCell className={c.td}>{row?.reportNumber || '-'}</TableCell>
                      <TableCell className={c.td}>{row?.date || '-'}</TableCell>
                      <TableCell className={c.td}>{row?.block?.code || '-'}</TableCell>
                      <TableCell className={c.td}>{row?.category || '-'}</TableCell>
                      <TableCell className={c.td}>{row?.subject || '-'}</TableCell>
                      <TableCell className={c.td}>{row?.subActivity?.name || '-'}</TableCell>
                      {access?.OfficialReport?.OfficialReportManage &&
                        <TableCell className={c.td}>
                          <div className={'flex'}>
                            {row?.user?.id === currentUserId &&
                              <IconButton
                                onClick={async () => {
                                  await props?.dispatch?.ePlantation?.officialReport?.getOfficialReportDetail({ id: row?.id }).unwrap()
                                  setOpenEdit(true)
                                  setSelectedEditRow(row)
                                }}
                              >
                                <CreateOutlinedIcon />
                              </IconButton>
                            }
                            {row?.user?.id === currentUserId &&
                              <DeleteOfficialReportButton
                                {...props}
                                router={props.router}
                                data={row}
                                openCloseError={openCloseDeleteError}
                                openCloseSuccess={openCloseDeleteSuccess}
                              />
                            }
                            <IconButton
                              onClick={async () => {
                                props.dispatch.ePlantation.officialReport.clearStateDetailOfficialReport()
                                await props.router.push(routes.getOfficialDetailReportUlr(q?.divisionId, row?.id, q?.year, q?.month))
                              }}
                            >
                              <VisibilityIcon />
                            </IconButton>
                          </div>
                        </TableCell>
                      }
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
                limit: _.parseInt(val) || 0
              }
            })
          }}
        />
        {statusNetwork === 'Offline' ?
          <ConfirmationDialog
            disableOuterClick
            variant={error?.severity || 'error'}
            open={openCloseDeleteError[0]}
            title={'Periksa internet atau server anda'}
            message={error?.errorDetail?.message || ''}
            onClickOuterDialog={() => openCloseDeleteError[1](true)}
            primaryButtonProps={{
              label: 'Ok',
              onClick: () => {
                openCloseDeleteError[1](false)
                if (error?.code === 403 || error?.message === "you're not allowed to access") {
                  props.router?.replace("/404")
                }
              }
            }}
          />
          :
          <ConfirmationDialog
            disableOuterClick
            variant={error?.severity}
            open={openCloseDeleteError[0]}
            title={error?.errorDetail?.title || error?.message || 'Error'}
            message={error?.errorDetail?.message || ''}
            onClickOuterDialog={() => openCloseDeleteError[1](true)}
            primaryButtonProps={{
              label: 'Ok',
              onClick: () => {
                openCloseDeleteError[1](false)
                if (error?.code === 403 || error?.message === "you're not allowed to access") {
                  props.router?.replace("/404")
                }
              }
            }}
          />
        }
        {access?.OfficialReport?.OfficialReportManage &&
          <CreateOrEditOfficialReportDialog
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
        <ConfirmationDialog
          disableOuterClick
          variant={'success'}
          open={openCloseDeleteSuccess[0]}
          title={'Berita Acara berhasil dihapus!'}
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
            <EmptyStateModule orgName="Berita Acara" moduleName="" {...props} />
        }
      </>
  )
}


const OfficialReportToolbar: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    OfficialReport: {
      OfficialReportManage: useAccessValue(roleModules, Access.OFFICIAL_REPORT_MANAGE),
    },
  }
  return (
    <>
      {/* <Box> */}
      {/* <FilterSubActivity {...props} /> */}
      <Box
        className={'my-1 flex flex-col md:flex-row items-start md:items-center'}
      >
        <SearchOfficialReport {...props} />
        <Box mr={1} />
        <SortingOfficialReport {...props} />
        <Box mr={1} />
        {access?.OfficialReport?.OfficialReportManage &&
          <Box sx={{ whiteSpace: 'nowrap' }}>
            <CreateOfficialReport {...props} />
          </Box>
        }
      </Box>
      {/* </Box> */}
    </>
  )
}


const OfficialReportListScreen: React.FC<ComponentProps> = props => {

  const [state, updateContext] = useState<TableState<OfficialReportType, Partial<OfficialReportPagingParams>>>({ refreshKey: 0 })

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    OfficialReport: {
      OfficialReportRead: useAccessValue(roleModules, Access.OFFICIAL_REPORT_READ),
    },
  }
  useEffect(() => {
    if (access?.OfficialReport?.OfficialReportRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.OfficialReport?.OfficialReportRead])

  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])

  return (
    <OfficialReportTableContext.Provider value={{ state, updateContext }}>
      <Container maxWidth={false}>
        <OfiicialReportCardScreen {...props} />
        <OfficialReportToolbar {...props} />
        <OfficialReportTable {...props} />
      </Container>
    </OfficialReportTableContext.Provider>
  )
}

export default OfficialReportListScreen