import { ComponentProps } from '@app/model/ComponentProps'
import RkhTableContext, { RkhTableContextType } from '@presentation/screens/app/schedule/rkh/rkhmonth/context'
import React, { ChangeEvent, MouseEvent, useContext, useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import MenuItem from '@mui/material/MenuItem'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import TableCardRow from '@app/presentation/components/table-card-row'
import TableCard from '@app/presentation/components/table-card'
import { createQueryTable, TableState, useRefreshTable } from '@domain/utils/hooks/material-table'
import { RkhPagingParams, RkhType } from '@app/model/Rkh'
import { getRKHPaging } from '@domain/redux/e-plantation/rkh/actions'
import Table from '@components/table'
import Link from '@components/link'
import routes from '@presentation/Routes'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import CreateOrEditRKHDialog from '@presentation/screens/app/schedule/rkh/components/create-or-edit-rkh-dialog'
import { HTTPErrorType, RESTAPIResponse } from '@app/model/ResponseType'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import SearchBox, { AdvancedSearch } from '@components/search-box'
import { LoadingButton } from '@mui/lab'
import CheckIcon from '@mui/icons-material/Check'
import PopoverIconButton from '@app/presentation/components/popover-icon-button'
import { AxiosResponse } from 'axios'
import { Card, CardContent } from '@mui/material'
import { useAccessValue } from '@domain/utils/hooks/access'
import Access from '@domain/utils/accesses'
import EmptyStateModule from '@presentation/components/empty-state'
import { months, getDateTimeWithMonths } from '@presentation/utils/data'
import { Theme } from '@mui/material/styles'
import { makeStyles } from '@mui/styles'
import RKHSummary from '@app/presentation/components/summary-rkh'
import toString from 'lodash/toString'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const useStyles = makeStyles((theme: any) => ({
  customMarginList: {
    '@media (min-width: 960px)': {
      marginTop: 12,
    },
    '@media (max-width: 959px)': {
      marginTop: 0
    }
  },
  customMarginIconButton: {
    '@media (min-width: 960px)': {
      marginLeft: -10,
      flexGrow: 1,
    },
  }
}))


const CreateRKHButton: React.FC<ComponentProps> = props => {
  const openCloseState = React.useState(false)
  const [open, setOpenDialog] = openCloseState
  const { data } = props.db.ePlantation.division.divisionDetail
  const refreshTable = useRefreshTable(RkhTableContext)
  return (
    <>
      <Button onClick={() => setOpenDialog(true)} className={'whitespace-nowrap px-8'}>Tambah RKH</Button>
      <CreateOrEditRKHDialog
        {...props}
        callback={refreshTable}
        // @ts-ignore
        initEditValue={{
          division: {
            id: data?.id as string,
            organization: {
              id: data?.organization?.id as string
            }
          }
        } as RkhType}
        openCloseState={openCloseState}
      />
    </>
  )
}

const DeleteRKHButton: React.FC<ComponentProps &
{
  data: RkhType['rkh'],
  openCloseError: [boolean, (data: boolean) => void],
  openCloseSuccess: [boolean, (data: boolean) => void],
}> = ({ dispatch, data, ...props }) => {
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    dispatch.ePlantation.census.clearStateDeleteCensus()
  }
  const handleDelete = async () => {
    try {
      await dispatch.ePlantation.rkh.deleteRKH({ id: data?.id }).unwrap()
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
        title={`Anda yakin ingin menghapus RKH?`}
        message={'Menghapus RKH akan menghapus data di dalamnya dan tidak dapat dikembalikan.'}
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

const SearchRKH: React.FC<ComponentProps> = props => {
  const context = useContext<RkhTableContextType>(RkhTableContext)
  const refreshTable = useRefreshTable(RkhTableContext)
  const [activeLabel, setActiveLabel] = React.useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    { label: 'No RKH', value: null },
  ])
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        numberRkh: (activeLabel === 'No RKH') || (activeLabel === '') ? event.target.value : '',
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
        numberRkh: advancedSearches.find((advanced) => advanced.label === 'No RKH')?.value!,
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
            if (advanced.label === 'No RKH') {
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

const SortRKH: React.FC<ComponentProps> = props => {
  const context = useContext<RkhTableContextType>(RkhTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{ color: 'inherit' }}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({ anchorEl, setAnchorEl, handleClose }) => {
        const handleClickItem = (sort: RkhPagingParams['sort']) => {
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
                onClick={() => handleClickItem('numberRkh:asc')}
                sx={{
                  backgroundColor: selected === 'numberRkh:asc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'numberRkh:asc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Nomor RKH A-Z</Typography>
                {selected === 'numberRkh:asc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('numberRkh:desc')}
                sx={{
                  backgroundColor: selected === 'numberRkh:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'numberRkh:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Nomor RKH Z-A</Typography>
                {selected === 'numberRkh:desc' ? CheckList : null}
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

const ExportRKHCsvButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const { data, loading, error } = props.db.ePlantation.rkh.exportCsvStatus
  const q = props.router.query as { divisionId: string, year: string, month: string }
  const monthIndex = months.indexOf(q?.month)
  const monthParam = monthIndex !== -1 ? (monthIndex + 1 < 10 ? `0${monthIndex + 1}` : monthIndex + 1) : '01'
  const arrDataRkh = props.db.ePlantation.rkh.rkhPaging.data?.docs
  const [openError, setError] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const handleClick = async () => {
    try {
      await props.dispatch.ePlantation.rkh.exportRKHCsv({ division: q?.divisionId, year: q?.year, month: toString(monthParam) }).unwrap()
      setOpen(false)
    } catch (e) {
      setOpen(false)
      setError(true)
    }
  }
  useEffect(() => {
    return () => {
      props.dispatch.ePlantation.rkh.clearStateExportRKHCsv()
    }
  }, [])
  return (
    <>
      <LoadingButton loading={loading} onClick={() => setOpen(true)} className={'whitespace-nowrap px-7'} disabled={arrDataRkh?.length === 0} variant={"contained"}>Export.xls</LoadingButton>
      <ConfirmationDialog
        open={open}
        title={'Anda yakin akan mengekspor data RKH?'}
        message={'Data RKH akan diekspor dalam format.xls'}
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

const RKHToolbar: React.FC<ComponentProps> = props => {
  const q = props.router?.query as { divisionId: string, year: string, month: string }

  function getTitle() {
    if (q?.month && q?.year) {
      const title = `RKH - ${q?.month} ${q?.year}`
      return title
    }
  }

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      rkhManage: useAccessValue(roleModules, Access.RKH_MANAGE),
    },
  }
  return (
    <Box className={'my-4 flex flex-col md:flex-row items-start md:items-center'}>
      <div style={{ flex: "none" }}>
        <Typography variant={'h1'}>{q.divisionId ? getTitle() : '-'}</Typography>
      </div>
      <Box mr={5} />
      <SearchRKH {...props} />
      <Box mr={1} />
      <SortRKH {...props} />
      <Box mr={1} />
      <ExportRKHCsvButton {...props} />
      <Box mr={1} />
      {access?.schedule?.rkhManage &&
        <div>
          <CreateRKHButton {...props} />
        </div>
      }
    </Box>
  )
}

const RKHTable: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const context = useContext<RkhTableContextType>(RkhTableContext)
  const c = useStyles()
  const refreshTable = useRefreshTable(RkhTableContext)
  const [editDialog, setEditDialog] = React.useState(false)
  const [selectedRow, selectRow] = React.useState<RkhType['rkh'] | null>(null)
  const q = props.router.query as { divisionId: string, year: string, month: string }
  const monthIndex = months.indexOf(q?.month)
  const monthParam = monthIndex !== -1 ? (monthIndex + 1 < 10 ? `0${monthIndex + 1}` : monthIndex + 1) : '01'
  const query = createQueryTable<RkhType['rkh'], RkhPagingParams>({
    page: context.state.params?.page || 0,
    limit: context.state.params?.limit || 10,
    sort: context.state.params?.sort,
    numberRkh: context.state.params?.numberRkh,
    division: q?.divisionId,
    year: q?.year,
    month: monthParam,
  }, getRKHPaging)
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  const error = props.db.ePlantation.rkh.deleteStatus?.error as HTTPErrorType

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      rkhManage: useAccessValue(roleModules, Access.RKH_MANAGE),
    },
  }

  useEffect(() => {
    context?.updateContext({
      ...context.state,
      refreshKey: context?.state?.refreshKey + 1
    })
  }, [monthParam])
  return (
    <>
      <Table
        Context={RkhTableContext}
        data={query}
        columns={[
          {
            render(row: RkhType['rkh']) {
              return (
                <TableCard>
                  <TableCardRow col={3.75}>
                    <Typography variant={'subtitle2'}>RKH</Typography>
                    <Link href={routes.rkh + `/${q?.divisionId}` + `/${row?.id}?noRkh=${row?.numberRkh}`} className={'font-semibold'}
                      color={'#F0B10D'} style={{ textDecoration: "none" }}>{row?.numberRkh || '-'}</Link>
                  </TableCardRow>
                  <TableCardRow col={3.75}>
                    <Typography variant={'subtitle2'}>Organisasi</Typography>
                    <Typography className={'font-semibold'}>{row?.division?.organization?.name || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={3.5}>
                    <Typography variant={'subtitle2'}>Divisi</Typography>
                    <Typography className={'font-semibold'}>{row?.division?.name || '-'}</Typography>
                  </TableCardRow>
                  {access?.schedule?.rkhManage &&
                    <TableCardRow col={1}>
                      <div className={'flex'}>
                        <Box className={c.customMarginIconButton} />
                        <IconButton
                          onClick={async () => {
                            const res: AxiosResponse<RESTAPIResponse<RkhType['rkh']>> = await props.dispatch.ePlantation.rkh.getRKHDetail({ id: row?.id }).unwrap()
                            const item = res.data.response
                            selectRow(row)
                            setEditDialog(true)
                          }}
                        >
                          <CreateOutlinedIcon />
                        </IconButton>
                        <DeleteRKHButton {...props} data={row} openCloseError={openCloseDeleteError} openCloseSuccess={openCloseDeleteSuccess} />
                      </div>
                    </TableCardRow>
                  }
                  <TableCardRow col={3.75} className={c.customMarginList}>
                    <Typography variant={'subtitle2'}>Tanggal RKH</Typography>
                    <Typography className={'font-semibold'}>{row?.dateRkh ? getDateTimeWithMonths(row?.dateRkh) : "-"}</Typography>
                  </TableCardRow>
                  <TableCardRow col={3.75} className={c.customMarginList}>
                    <Typography variant={'subtitle2'}>Rencana</Typography>
                    <Typography className={'font-semibold'}>{row?.plan || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={3.5} className={c.customMarginList}>
                    <Typography variant={'subtitle2'}>Total HK Rencana</Typography>
                    <Typography className={'font-semibold'}>{row?.totalHkPlan ?? 0}</Typography>
                  </TableCardRow>
                  <TableCardRow col={1} className={c.customMarginList}>
                    <Typography variant={'subtitle2'}>Total HK Realisasi</Typography>
                    <Typography className={'font-semibold'}>{row?.totalHkRealization ?? 0}</Typography>
                  </TableCardRow>
                </TableCard >
              )
            }
          }
        ]}
        localization={{
          body: {
            emptyDataSourceMessage:
              (
                <EmptyStateModule orgName='RKH Umum' moduleName='' {...props} />
              )
          }
        }}
      />
      {access?.schedule?.rkhManage &&
        < CreateOrEditRKHDialog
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
          message={error?.message || '-'}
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
          message={error?.message || '-'}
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
        title={'RKH Umum berhasil dihapus!'}
        onClickOuterDialog={() => openCloseDeleteSuccess[1](true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => {
            setTimeout(() => {
              refreshTable()
              openCloseDeleteSuccess[1](false)
            }, 1000)
          }
        }}
      />
    </>
  )
}

export const RKHScreen: React.FC<ComponentProps> = props => {
  const [state, updateContext] =
    React.useState<TableState<RkhType['rkh'], Partial<RkhPagingParams>>>({ refreshKey: 0 })

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      rkhRead: useAccessValue(roleModules, Access.RKH_READ),
    },
  }
  useEffect(() => {
    if (access?.schedule?.rkhRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.schedule?.rkhRead])

  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])


  return (
    access?.schedule?.rkhRead ?
      <RkhTableContext.Provider value={{ state, updateContext }}>
        <Container maxWidth={false}>
          <RKHToolbar {...props} />
          <RKHSummary {...props} />
          <RKHTable {...props} />
        </Container>
      </RkhTableContext.Provider>
      :
      <></>
  )
}

export default RKHScreen