import React, { useState, useEffect, useContext, ChangeEvent, MouseEvent } from 'react'
import { ComponentProps } from "@app/model/ComponentProps";
import Container from '@mui/material/Container'
import { TableState, useRefreshTable } from '@domain/utils/hooks/material-table';
import { FertilizationPagingParams, FertilizationType } from '@app/model/Fertilization';
import FertilizationTableContext, { FertilizationTableContextType } from '../../contex';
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
import CreateOrEditFertilizationDialog from '@app/presentation/screens/app/take-care/fertilization/_components/create-or-edit-dialog'
import EmptyStateModule from '@app/presentation/components/empty-state'
import { HTTPErrorType } from '@app/model/ResponseType';
import { IconButton, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow } from '@mui/material';
import * as _ from 'lodash'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import { fixedTwoNum, getDateTimeArrayIndo, months } from '@app/presentation/utils/data';
import { useBlockListForeman } from '@domain/redux/e-plantation/block/hook';
import CircularIndeterminate from '@app/presentation/components/loading/loading';
import { filteryears } from '@app/presentation/utils/data'
import Tooltip, { tooltipClasses, TooltipProps } from "@mui/material/Tooltip";
import { styled } from '@mui/material/styles';
import { OptionProps } from '@app/model/Base';
import SelectBox from '@app/presentation/components/select-box';
import Access from '@domain/utils/accesses';
import { useAccessValue } from '@domain/utils/hooks/access';
import { rawMaterialListToOptionsProps } from '@domain/redux/e-plantation/raw-material/hook';
import AutocompleteSingleBoxed from '@app/presentation/components/autocomplete-single-boxed';
import { useSelector } from 'react-redux';
import { RootState } from '@domain/redux/store';
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const useStyles = makeStyles((theme: Theme) => ({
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

const FertilizationCardScreen: React.FC<ComponentProps> = props => {
  const q = props?.router?.query as { divisionId: string, subactivity: string, month: string, year: string }
  const divDetail = props?.db?.ePlantation?.division?.divisionDetail?.data
  const c = useStyles()
  const subActivityName = props?.db?.ePlantation?.subActivity?.subActivityList?.data?.find((r) => r?.id === q?.subactivity)?.name
  return (
    <div className="grid">
      <Paper className={'mx-0 my-10 p-8'} elevation={0} sx={{ backgroundColor: '#f0f0f0', margin: 0 }}>
        <Grid container spacing={0} mt={0} className={'whitespace-nowrap'}>
          <Grid item xs={12} md={2.4}>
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
                  secondary={<p style={{ whiteSpace: 'initial' }}>{divDetail?.organization?.name}</p> || ''}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={2.4}>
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
          <Grid item xs={12} md={2.4}>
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
          <Grid item xs={12} md={2.4} >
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
                  primary="Tahun"
                  // @ts-ignore
                  secondary={q?.year || ''}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={2.4} >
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
                  primary="Sub Aktivitas"
                  // @ts-ignore
                  secondary={subActivityName || ''}
                />
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </div>
  )
}

const SearchFertilization: React.FC<ComponentProps> = props => {
  const context = useContext<FertilizationTableContextType>(FertilizationTableContext)
  const refreshTable = useRefreshTable(FertilizationTableContext)
  const [activeLabel, setActiveLabel] = useState('')
  const [advancedSearches, setAdvancedSearches] = useState<AdvancedSearch[]>([
    { label: 'Nama Blok', value: null },
    { label: 'Tahun Tanam', value: null },
    { label: 'Varietas', value: null },
  ])

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        blockCode: (activeLabel === 'Nama Blok') || (activeLabel === '') ? event.target.value : '',
        plantingYear: (activeLabel === 'Tahun Tanam') ? event.target.value : '',
        varieties: (activeLabel === 'Varietas') ? event.target.value : '',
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
        blockCode: advancedSearches.find((advanced) => advanced.label === 'Nama Blok')?.value!,
        plantingYear: advancedSearches.find((advanced) => advanced.label === 'Tahun Tanam')?.value!,
        varieties: advancedSearches.find((advanced) => advanced.label === 'Varietas')?.value!,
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

const SortingFertilization: React.FC<ComponentProps> = props => {
  const context = useContext<FertilizationTableContextType>(FertilizationTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{ color: 'inherit' }}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({ anchorEl, setAnchorEl, handleClose }) => {
        const handleClickItem = (sort: FertilizationPagingParams['sort']) => {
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
                onClick={() => handleClickItem('fertilizations_createdAt:desc')}
                sx={{
                  backgroundColor: selected === 'fertilizations_createdAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'fertilizations_createdAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Terakhir Dibuat</Typography>
                {selected === 'fertilizations_createdAt:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('fertilizations_updatedAt:desc')}
                sx={{
                  backgroundColor: selected === 'fertilizations_updatedAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'fertilizations_updatedAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Terakhir Diubah</Typography>
                {selected === 'fertilizations_updatedAt:desc' ? CheckList : null}
              </MenuItem>
            </div>
          </div>
        )
      }}
    </PopoverIconButton>
  )
}

const CreateFertilization: React.FC<ComponentProps> = props => {
  const openCloseState = React.useState(false)
  const refreshTable = useRefreshTable(FertilizationTableContext)
  const context = useContext<FertilizationTableContextType>(FertilizationTableContext)
  const [open, setOpenDialog] = openCloseState
  const q = props.router.query as { divisionId: string, subactivity: string, year: string, month: string }
  const monthParam = q?.month === undefined ? '' : (months.indexOf(q?.month) + 1 < 10 ? `0${months.indexOf(q?.month) + 1}` : `${months.indexOf(q?.month) + 1}`)

  async function getDataTable() {
    const params: any = {
      divisionId: q?.divisionId,
      year: q?.year,
      month: monthParam,
      subActivityId: q?.subactivity,
      materialId: context?.state?.params?.materialId || '',
      blockCode: context?.state?.params?.blockCode || '',
      plantingYear: context?.state?.params?.plantingYear || '',
      varieties: context?.state?.params?.varieties || '',
      sort: context?.state?.params?.sort || `fertilizations_createdAt:desc`,
      limit: 10,
      page: 0,
    }
    Object.keys(params).forEach(key => {
      if (params[key] === '') {
        delete params[key];
      }
    });
    await props.dispatch.ePlantation.fertilization.getFertilizationPaging(params).unwrap()
  }

  return (
    <>
      <Button onClick={() => setOpenDialog(true)}
        style={{ width: "100%" }}
        className="mt-5 w-100"
        disabled={!context?.state?.params?.materialId}
      >
        Tambah Realisasi
      </Button>
      {q?.divisionId &&
        <CreateOrEditFertilizationDialog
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

const DeleteFertilizationButton: React.FC<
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
    dispatch.ePlantation.fertilization.clearStateDeleteFertilization
  }
  const handleDelete = async () => {
    try {
      await dispatch.ePlantation.fertilization.deleteFertilization({ id: data.id! }).unwrap()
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
        title={`Anda yakin ingin menghapus Realisasi?`}
        message={
          'Menghapus Realisasi akan menghapus data di dalamnya dan tidak dapat dikembalikan.'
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

const FertilizationTable: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const context = useContext<FertilizationTableContextType>(FertilizationTableContext)
  const { state } = useContext<FertilizationTableContextType>(FertilizationTableContext)
  const c = useStyles()
  const [curPage, setCurPage] = useState(0)
  const { data, loading } = props.db.ePlantation.fertilization?.fertilizationsPaging
  const q = props.router.query as { divisionId: string, subactivity: string, year: string, month: string }
  const monthParam = q?.month === undefined ? '' : (months.indexOf(q?.month) + 1 < 10 ? `0${months.indexOf(q?.month) + 1}` : `${months.indexOf(q?.month) + 1}`)

  async function getDataTable() {
    const params: any = {
      divisionId: q?.divisionId,
      year: q?.year,
      month: monthParam,
      subActivityId: q?.subactivity,
      materialId: context?.state?.params?.materialId || '',
      blockCode: context?.state?.params?.blockCode || '',
      plantingYear: context?.state?.params?.plantingYear || '',
      varieties: context?.state?.params?.varieties || '',
      sort: context?.state?.params?.sort || `fertilizations_createdAt:desc`,
      limit: context?.state?.params?.limit,
      page: context?.state?.params?.page,
    }
    Object.keys(params).forEach(key => {
      if (params[key] === '') {
        delete params[key];
      }
    });
    await props.dispatch.ePlantation.fertilization.getFertilizationPaging(params).unwrap()
  }
  const dataPaging = props?.db?.ePlantation?.fertilization?.fertilizationsPaging?.data
  const [openEdit, setOpenEdit] = React.useState(false)
  const [selectedEditRow, setSelectedEditRow] = React.useState<any>()
  const error = props.db.ePlantation.bkm.deleteStatus.error as HTTPErrorType
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    fertilization: {
      fertilizationManage: useAccessValue(roleModules, Access.FERTILIZATION_MANAGE),
    },
  }

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (q?.divisionId && q?.subactivity && q?.year && q?.month) {
        getDataTable()
      }
    }, 1000);
    return () => clearTimeout(delayDebounceFn);
  }, [
    q?.divisionId,
    q?.month,
    q?.year,
    q?.subactivity,
    context?.state?.params?.sort,
    context?.state?.params?.page,
    context?.state?.params?.limit,
    context?.state?.params?.blockCode,
    context?.state?.params?.plantingYear,
    context?.state?.params?.varieties,
    context?.state?.params?.materialId,
  ])
  return (
    context?.state?.params?.materialId && dataPaging?.docs && dataPaging?.docs?.length > 0 ?
      <div style={{ display: 'grid' }} >
        <TableContainer component={Paper} sx={{ marginTop: 4 }}>
          <Table sx={{ minWidth: 650 }} size="small" aria-label="simple table">
            <TableHead>
              <TableRow sx={{ background: '#E5E5E5' }}>
                <TableCell className={c.th} rowSpan={2}>Blok</TableCell>
                <TableCell className={c.th} rowSpan={2}>Tahun Tanam</TableCell>
                <TableCell className={c.th} rowSpan={2}>Ha</TableCell>
                <TableCell className={c.th} rowSpan={2}>Pokok</TableCell>
                <TableCell className={c.th} rowSpan={2}>SPH</TableCell>
                <TableCell className={c.th} rowSpan={2}>Varietas</TableCell>
                <TableCell className={c.th} rowSpan={2}>Rotasi Ke</TableCell>
                <TableCell className={c.th} rowSpan={2}>Tanggal Aplikasi</TableCell>
                <TableCell className={c.th} rowSpan={2}>Rencana Kg/Pokok</TableCell>
                <TableCell className={c.th} rowSpan={2}>Realisasi Kg/Pokok</TableCell>
                <TableCell className={c.th} rowSpan={2}>Rencana Tonase</TableCell>
                <TableCell className={c.th} rowSpan={2}>Realisasi Tonase</TableCell>
                <TableCell className={c.th} rowSpan={2}>Status</TableCell>
                {access?.fertilization?.fertilizationManage &&
                  <TableCell className={c.th} rowSpan={2}>Aksi</TableCell>
                }
              </TableRow>
            </TableHead>
            <TableBody>
              {
                dataPaging?.docs?.map((row: any, index: any) => {
                  const dateFormatted = row?.date?.split("-")
                  const status = fixedTwoNum(row?.realizationTonnage - row?.planTonnage)
                  return (
                    <TableRow
                      key={row?.id + `${index}`}
                    >
                      <TableCell className={c.td} component="th" scope="row">{row?.block?.code || '-'}</TableCell>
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
                      <TableCell className={c.td}>{row?.block?.totalTree || '-'}</TableCell>
                      <TableCell className={c.td}>{fixedTwoNum(row?.block?.totalTree / row?.block?.blockArea) || '-'}</TableCell>
                      <TableCell className={c.td}>{row?.block?.varieties?.join(",") || '-'}</TableCell>
                      <TableCell className={c.td}>{row?.rotation || '-'}</TableCell>
                      <TableCell className={c.td} sx={{ whiteSpace: "pre" }}>{`${dateFormatted[2]}/${dateFormatted[1]}/${dateFormatted[0]}` || '-'}</TableCell>
                      <TableCell className={c.td}>{fixedTwoNum(row?.planKgPerPokok) || 0}</TableCell>
                      <TableCell className={c.td}>{fixedTwoNum(row?.realizationKgPerPokok) || 0}</TableCell>
                      <TableCell className={c.td}>{fixedTwoNum(row?.planTonnage) || 0}</TableCell>
                      <TableCell className={c.td}>{fixedTwoNum(row?.realizationTonnage) || 0}</TableCell>
                      <TableCell className={c.td}>
                        <div style={{ backgroundColor: status === 0 ? "#00B098" : "#E95675", borderRadius: 15, padding: 3, color: "white" }}>
                          {status > 0 ? `+${status}` : `${status}` || 0}
                        </div>
                      </TableCell>
                      {access?.fertilization?.fertilizationManage &&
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
                            <DeleteFertilizationButton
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
        {access?.fertilization?.fertilizationManage &&
          <CreateOrEditFertilizationDialog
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
          title={'Realisasi berhasil dihapus!'}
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
            <EmptyStateModule orgName="Realisasi Pemupukan" moduleName="" {...props} />
        }
      </>
  )
}

const FilterSubActivity: React.FC<ComponentProps> = props => {
  const [materialId, selectMaterialId] = React.useState("")
  const context = useContext<FertilizationTableContextType>(FertilizationTableContext)
  const q = props.router?.query as { divisionId: string, year?: string, month?: string, subActivity?: string }
  const year = q?.year ? new Date(q.year) : new Date()

  const detailFertilization = props.db.ePlantation.fertilization?.fertilizationsPaging?.data
  const loadingGetFertilizationPaging = useSelector((state: any) => state.ePlantation.fertilization.fertilizationsPaging.loading)
  const optionMaterialType = rawMaterialListOptionsProps(detailFertilization?.rkt?.rktActivities?.material)
  const errRkb = props.db.ePlantation.rkb.rkbDetail.error

  function rawMaterialListOptionsProps(rawMaterialList: any) {
    const uniqData = _.uniqBy(rawMaterialList, function (e: any) {
      return e?.rawMaterial?.id;
    })
    const data = uniqData?.length > 0 ? uniqData?.filter((r) => r?.rawMaterial?.type === "Pupuk")?.map((rawMaterial: any) => ({
      id: rawMaterial.rawMaterial.id,
      value: rawMaterial.rawMaterial.id,
      displayValue: rawMaterial.rawMaterial.name
    }))
      :
      []
    return data
  }

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    fertilization: {
      fertilizationManage: useAccessValue(roleModules, Access.FERTILIZATION_MANAGE),
    },
  }

  const submitTypeItem = (e: any) => {
    e.preventDefault()
    context.updateContext({
      ...context.state,
      refreshKey: context.state.refreshKey + 1,
      params: {
        ...context.state?.params,
        materialId: materialId,
        divisionId: q.divisionId,
      }
    })
  }

  return (
    <>
      <Grid container spacing={1}>
        <Grid item xs={12} md={5}>
          <AutocompleteSingleBoxed
            id={'materialType'}
            name={'materialType'}
            loading={loadingGetFertilizationPaging}
            placeholder={'Pilih Pupuk'}
            isOptionEqualToValue={(option: any, value: any) => option.value === value.value}
            getOptionLabel={(option: any) => option.value}
            label={'Pupuk'}
            onChange={(event: any, value: any) => {
              const v = value?.value as string
              selectMaterialId(v)
            }}
            options={optionMaterialType}
            fullWidth
          />
          {/* <SelectBox
            id={'materialType'}
            name={'materialType'}
            onChange={(event) => {
              const val = event.target.value as string
              selectMaterialId(val)
            }}
            value={materialId}
            label={'Pupuk'}
            options={optionMaterialType}
            placeholder={'Pilih Pupuk'}
          /> */}
        </Grid>
        <Grid item xs={12} md={2} >
          <Button style={{ width: "100%" }} disabled={!materialId} type={'button'} className="mt-5 w-100" onClick={submitTypeItem}>
            Pilih Pupuk
          </Button>
        </Grid>
        {access?.fertilization?.fertilizationManage &&
          <Grid item xs={12} md={2}>
            <CreateFertilization {...props} />
          </Grid>
        }
      </Grid>
    </>
  )
}

const FertilizationToolbar: React.FC<ComponentProps> = props => {
  return (
    <>
      <Box>
        <FilterSubActivity {...props} />
        <Box
          className={'my-4 flex flex-col md:flex-row items-start md:items-center'}
        >
          <SearchFertilization {...props} />
          <Box mr={1} />
          <SortingFertilization {...props} />
        </Box>
      </Box>
    </>
  )
}


const FertilizationListScreen: React.FC<ComponentProps> = props => {
  const q = props.router.query as { divisionId: string, subactivity: string, year: string, month: string }
  const [state, updateContext] = useState<TableState<FertilizationType, Partial<FertilizationPagingParams>>>({ refreshKey: 0 })

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    fertilization: {
      fertilizationRead: useAccessValue(roleModules, Access.FERTILIZATION_READ),
    },
  }
  useEffect(() => {
    if (access?.fertilization?.fertilizationRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.fertilization?.fertilizationRead])

  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])

  return (
    <FertilizationTableContext.Provider value={{ state, updateContext }}>
      <Container maxWidth={false}>
        <FertilizationCardScreen {...props} />
        <FertilizationToolbar {...props} />
        {q?.divisionId && q?.month && q?.year && q?.subactivity &&
          <FertilizationTable {...props} />
        }
      </Container>
    </FertilizationTableContext.Provider>
  )
}

export default FertilizationListScreen