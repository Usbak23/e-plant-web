import { ComponentProps } from "@app/model/ComponentProps";
import React, { useEffect, useContext, ChangeEvent, MouseEvent } from "react";
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container'
import ConfirmationDialog from '@components/confirmation-dialog'
import routes from '@app/presentation/Routes';
import Box from '@mui/material/Box'
import RKHTakeCareTableContext, { RKHTakeCareTableContextType } from '@presentation/screens/app/schedule/rkh/rkhmonth/rkhday/_components/take-care/context'
import { createQueryTable, TableState, useRefreshTable } from '@domain/utils/hooks/material-table'
import MenuItem from '@mui/material/MenuItem'
import CheckIcon from '@mui/icons-material/Check'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import PopoverIconButton from '@app/presentation/components/popover-icon-button'
import ListItemIcon from '@mui/material/ListItemIcon'
import TableCard from "@app/presentation/components/table-card";
import TableCardRow from "@app/presentation/components/table-card-row";
import Table from '@components/table'
import Link from '@components/link'
import IconButton from '@mui/material/IconButton'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import CreateOrEditRKHTakeCareDialog from '@app/presentation/screens/app/schedule/rkh/rkhmonth/rkhday/_components/take-care/_components/create-or-edit-rkh-rawat-dialog'
import SearchBox, { AdvancedSearch } from '@components/search-box'
import CardContent from '@mui/material/CardContent'
import LoadingButton from '@mui/lab/LoadingButton'
import { HTTPErrorType } from '@app/model/ResponseType'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import { RkhTakeCarePagingParams, RkhTakeCareType } from "@app/model/RkhTakeCare";
import { getRKHTakeCarePaging } from "@domain/redux/e-plantation/rkhTakeCare/actions";
import { formatDate, rupiah, fixedIntoThreeNumbers } from "@app/presentation/utils/data";
import _ from 'lodash'
import EmptyStateModule from "@app/presentation/components/empty-state";
import { Theme } from '@mui/material/styles'
import { makeStyles } from '@mui/styles'
import { filteryears } from '@app/presentation/utils/data'
import Tooltip, { tooltipClasses, TooltipProps } from "@mui/material/Tooltip";
import { styled } from '@mui/material/styles';
import RKHSummary from '@app/presentation/components/summary-rkh'
import Access from "@domain/utils/accesses";
import { useAccessValue } from "@domain/utils/hooks/access";
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const useStyles = makeStyles((theme: Theme) => ({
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
  }
}))

const BootstrapTooltip = styled(({ className, ...props }: TooltipProps) => (
  <Tooltip {...props} arrow classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.arrow}`]: {
    color: "#F6F6F6",
    marginTop: -20,
  },
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: "#F6F6F6",
    color: '#000',
    fontSize: '12px'
  },
  textAlign: 'center'
}));

const ExportCsvButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const { data, loading, error } = props.db.ePlantation.rkh.exportDetailCsvStatus
  const [openError, setError] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const params = props.router.query as { divisionId: string, rkhId: string }
  const handleClick = async () => {
    try {
      await props.dispatch.ePlantation.rkh.exportDetailRKHCsv({ id: params?.rkhId }).unwrap()
      setOpen(false)
    } catch (e) {
      setOpen(false)
      setError(true)
    }
  }
  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.rkh.clearStateExportDetailRKHCsv()
    }
  }, [])
  return (
    <>
      <LoadingButton
        loading={loading}
        onClick={() => setOpen(true)}
        className={'whitespace-nowrap px-10'}
        variant={'contained'}
      >Export .xls</LoadingButton>
      <ConfirmationDialog
        open={open}
        title={'Anda yakin akan mengekspor data RKH Detail?'}
        message={'RKH Detail akan diekspor dalam format.xls'}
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


const SearchTakeCare: React.FC<ComponentProps> = props => {
  const context = useContext<RKHTakeCareTableContextType>(RKHTakeCareTableContext)
  const refreshTable = useRefreshTable(RKHTakeCareTableContext)
  const [activeLabel, setActiveLabel] = React.useState('')

  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    { label: 'Blok', value: null },
    { label: 'Sub Aktivitas', value: null }
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        block: (activeLabel === 'Blok') || (activeLabel === '') ? event.target.value : '',
        subActivity: activeLabel === 'Sub Aktivitas' ? event.target.value : '',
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
        block: advancedSearches.find((advanced) => advanced.label === 'Blok')?.value!,
        subActivity: advancedSearches.find((advanced) => advanced.label === 'Sub Aktivitas')?.value!,
      }
    })
  }, [advancedSearches])

  return (
    <SearchBox
      onInputChange={handleChange}
      onClickSearch={handleSearch}
      advancedSearches={advancedSearches}

      onHitEnter={(event) => {
        // @ts-ignore
        const value = event?.target?.value

        // default search
        if (activeLabel === '') {
          setAdvancedSearches((prevs) => prevs.map(advanced => {
            if (advanced.label === 'Sub Aktivitas') {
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

const DeleteRKHRTakeCareButton: React.FC<
  ComponentProps & {
    data: RkhTakeCareType
    openCloseError: [boolean, (data: boolean) => void]
    openCloseSuccess: [boolean, (data: boolean) => void]
  }
> = (props) => {
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    props.dispatch.ePlantation.rkhTakeCare.clearStateDeleteRKHTakeCare()
  }
  const handleDelete = async () => {
    try {
      await props.dispatch.ePlantation.rkhTakeCare.deleteRKHTakeCare({ id: props.data.id }).unwrap()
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
        title={`Anda yakin ingin menghapus RKH Rawat?`}
        message={
          'Menghapus RKH Rawat akan menghapus data di dalamnya dan tidak dapat dikembalikan.'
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


const RKHTakeCareTable: React.FC<ComponentProps> = (props) => {
  const statusNetwork = networkStatus()

  const c = useStyles()
  const context = useContext<RKHTakeCareTableContextType>(RKHTakeCareTableContext)
  const q = props.router.query as { divisionId: string, rkhId: string, noRkh: string }
  const resfreshTable = useRefreshTable(RKHTakeCareTableContext)
  const [dialogEdit, setDialogEdit] = React.useState(false)
  const [selectedRow, selectRow] = React.useState<RkhTakeCareType | null>(null)
  const detailRkhDay = props.db.ePlantation.rkh.rkhDetail?.data
  // @ts-ignore
  const paramsDate = detailRkhDay === undefined ? '' : formatDate(detailRkhDay?.rkh?.dateRkh)
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  const error = props.db?.ePlantation.rkhTakeCare.deleteStatus?.error as HTTPErrorType
  const query = createQueryTable<RkhTakeCareType, RkhTakeCarePagingParams>({
    page: context.state.params?.page || 0,
    limit: context.state.params?.limit || 10,
    sort: context.state.params?.sort,
    date: paramsDate,
    subActivity: context.state.params?.subActivity,
    block: context.state.params?.block,
    rkhId: q?.rkhId || '',
  }, getRKHTakeCarePaging)

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      rkhManage: useAccessValue(roleModules, Access.RKH_MANAGE),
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

  return (
    <>
      <Table
        Context={RKHTakeCareTableContext}
        data={query}
        columns={[
          {
            render(row: RkhTakeCareType) {
              const newLocal = row?.status;
              return (
                <TableCard style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <TableCardRow col={2.85}>
                    <Typography variant={'subtitle2'} >Sub Aktivitas</Typography>
                    <Typography
                      className={'font-semibold'}
                      color={'#F0B10D'}>
                      <Link href={routes.rkh + `/${q.divisionId}` + `/${q.rkhId}` + `/take-care/${row?.id}/?noRkh=${q?.noRkh}`}
                        color={'#F0B10D'}
                        className={'no-underline font-semibold'}
                      >{row?.subActivity?.name || '-'}</Link>
                    </Typography>
                  </TableCardRow>
                  <TableCardRow col={2.65}>
                    <Typography variant={'subtitle2'} >Blok</Typography>
                    <Typography className={'font-semibold'}>{row?.block?.code || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={2.75}>
                    <Typography variant={'subtitle2'} >Luas Blok</Typography>
                    <Typography className={'font-semibold'}>{row?.block?.blockArea || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={2.75}>
                    <Typography variant={'subtitle2'} >Tahun Tanam</Typography>
                    <BootstrapTooltip
                      title={(row.block?.plantingYear && row.block?.plantingYear?.length > 2) ? (row.block?.plantingYear || []).reduce(
                        (prev: any, current: any) =>
                          prev ? prev + ', ' + current : current, ''
                      ) : ''}
                      placement="bottom-start" arrow
                    >
                      <Typography className={'font-semibold'}>{filteryears(row?.block?.plantingYear)}</Typography>
                    </BootstrapTooltip>
                  </TableCardRow>
                  {access?.schedule?.rkhManage && filterStatus(newLocal) ?
                    <TableCardRow col={1}>
                      <div className={'flex'}>
                        <div className={c.customMarginEdge} />
                        <Box className={c.customMarginIconButton} />
                        <IconButton onClick={async () => {
                          setDialogEdit(true)
                          const dataTakeCare = await props.dispatch.ePlantation.rkhTakeCare.getRKHTakeCareDetail({ id: row?.id as string }).unwrap()
                          selectRow(dataTakeCare?.data.response)
                        }}>
                          <CreateOutlinedIcon />
                        </IconButton>
                        <DeleteRKHRTakeCareButton {...props} data={row} router={props.router} openCloseError={openCloseDeleteError} openCloseSuccess={openCloseDeleteSuccess} />
                      </div>
                    </TableCardRow>
                    :
                    <TableCardRow col={1} />
                  }
                  <TableCardRow col={2.85} className={c.customMarginList}>
                    {/* <Typography variant={'subtitle2'} >Mandor Rawat</Typography>
                    <Typography className={'font-semibold'}>{`${row?.block?.careForeman?.name} - ${row?.block?.careForeman?.nip} ${_.isEmpty(row?.block?.careForeman?.role) ? '' : `- ${row?.block?.careForeman?.role?.name}`}` || '-'}</Typography> */}
                    <Typography variant={'subtitle2'} >Luas Ha Rencana</Typography>
                    <Typography className={'font-semibold'}>{fixedIntoThreeNumbers(row?.planHectareArea)}</Typography>
                  </TableCardRow>
                  <TableCardRow col={2.65} className={c.customMarginList}>
                    <Typography variant={'subtitle2'} >Luas Ha Realisasi</Typography>
                    <Typography className={'font-semibold'}>{fixedIntoThreeNumbers(row?.realizationHectareArea)}</Typography>
                  </TableCardRow>
                  <TableCardRow col={2.75} className={c.customMarginList}>
                    <Typography variant={'subtitle2'} >Total HK Rencana</Typography>
                    <Typography className={'font-semibold'}>{fixedIntoThreeNumbers(row?.totalPlanHk)}</Typography>
                  </TableCardRow>
                  <TableCardRow col={2.75} className={c.customMarginList}>
                    <Typography variant={'subtitle2'} >Total HK Realisasi</Typography>
                    <Typography className={'font-semibold'}>{fixedIntoThreeNumbers(row?.totalHkRealization)}</Typography>
                  </TableCardRow>
                  <TableCardRow col={1} className={c.customMarginList}>
                  </TableCardRow>

                </TableCard>
              )
            }
          }
        ]}
        localization={{
          body: {
            emptyDataSourceMessage: (
              <EmptyStateModule orgName={'RKH Rawat'} moduleName={''} {...props} />
            )
          }
        }}
      />
      {access?.schedule?.rkhManage &&
        < CreateOrEditRKHTakeCareDialog
          {...props}
          openCloseState={[dialogEdit, setDialogEdit]}
          initEditValue={selectedRow!}
          callback={() => {
            resfreshTable()
            setDialogEdit(false)
          }}
          isEdit={true}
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
        title={'RKH Rawat berhasil dihapus!'}
        onClickOuterDialog={() => openCloseDeleteSuccess[1](true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => {
            resfreshTable()
            openCloseDeleteSuccess[1](false)
          }
        }}
      />
    </>
  )


}

const CreateTakeCareButton: React.FC<ComponentProps> = props => {
  const openCloseState = React.useState(false)
  const [open, setOpenDialog] = openCloseState
  const refreshTable = useRefreshTable(RKHTakeCareTableContext)

  return (
    <>
      <Button onClick={() => setOpenDialog(true)} className={'whitespace-nowrap px-14'}>
        Tambah Rawat
      </Button>
      <CreateOrEditRKHTakeCareDialog
        {...props}
        openCloseState={openCloseState}
        isEdit={false}
        callback={() => {
          refreshTable()
        }}
      />
    </>
  )
}

const SortingButton: React.FC<ComponentProps> = props => {
  const context = useContext<RKHTakeCareTableContextType>(RKHTakeCareTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{ color: 'inherit' }}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({ anchorEl, setAnchorEl, handleClose }) => {
        const handleClickItem = (sort: RkhTakeCarePagingParams['sort']) => {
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
                onClick={() => handleClickItem('code:asc')}
                sx={{
                  backgroundColor: selected === 'code:asc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'code:asc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Blok A-Z</Typography>
                {selected === 'code:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('code:desc')}
                sx={{
                  backgroundColor: selected === 'code:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'code:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Blok Z-A</Typography>
                {selected === 'code:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('createdAt:desc')}
                sx={{
                  backgroundColor: selected === 'createdAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'createdAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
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

// component Master Item 
const RkhTakeCareToolbar: React.FC<ComponentProps & { title?: string }> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      rkhManage: useAccessValue(roleModules, Access.RKH_MANAGE),
    },
  }
  return (
    <Box className={'mt-8 pb-4 flex flex-col md:flex-row items-start md:items-center'}>
      <Typography variant={props.title ? 'h3' : 'h1'} component={'h2'} className={'whitespace-nowrap'}>{props.title || ''}</Typography>
      <Box mr={25} />
      <SearchTakeCare {...props} />
      <Box mr={1} />
      <SortingButton {...props} />
      <Box mr={1} />
      <ExportCsvButton {...props} />
      {access?.schedule?.rkhManage &&
        <>
          <Box mr={1} />
          <CreateTakeCareButton {...props} />
        </>
      }
    </Box>
  )
}

const RKHTakeCareScreen: React.FC<ComponentProps> = props => {

  const [state, updateContext] = React.useState<TableState<RkhTakeCareType, Partial<RkhTakeCarePagingParams>>>({ refreshKey: 0 })
  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])
  return (
    <RKHTakeCareTableContext.Provider value={{ state, updateContext }}>
      <Container maxWidth={false}>
        <RkhTakeCareToolbar {...props} />
        <RKHSummary {...props} />
        <RKHTakeCareTable {...props} />
      </Container>
    </RKHTakeCareTableContext.Provider>
  )
}

export default RKHTakeCareScreen
