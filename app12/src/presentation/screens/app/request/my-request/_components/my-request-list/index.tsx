import React, { useState, useEffect, useContext, ChangeEvent } from 'react'
import { ComponentProps } from "@app/model/ComponentProps";
import Container from '@mui/material/Container'
import { createQueryTable, TableState, useRefreshTable } from '@domain/utils/hooks/material-table';
import { MyRequestPagingParams, MyRequestType, RequestTypeParams } from '@app/model/MyRequest';
import MyRequestTableContext, { MyRequestTableContextType } from '../../contex';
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
import ConfirmationDialog from '@components/confirmation-dialog'
import { DivisionAreaIcon, CalendarIcon, OrganisasiPinkIcon } from '@app/presentation/components/icons';
import SearchBox, { AdvancedSearch } from '@components/search-box'
import PopoverIconButton from '@components/popover-icon-button'
import CreateOrEditMyRequestDialog from '@app/presentation/screens/app/request/my-request/_components/create-or-edit-dialog'
import { HTTPErrorType, RESTAPIResponse } from '@app/model/ResponseType';
import Table from '@components/table'
import TableCard from '@components/table-card'
import TableCardRow from '@components/table-card-row'
import * as _ from 'lodash'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import { getDateTimeWithMonths, months } from '@app/presentation/utils/data';
import SelectBox from '@app/presentation/components/select-box';
import { useTypeRequest, useTypeRequestStatus } from '@domain/redux/e-plantation/my-request/hook';
import { getMyRequestPaging } from '@domain/redux/e-plantation/my-request/actions';
import { IconButton } from '@mui/material';
import CancelIcon from '@mui/icons-material/Cancel';
import DoDisturbOnIcon from '@mui/icons-material/DoDisturbOn';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import Link from '@components/link'
import routes from '@app/presentation/Routes';
import { AxiosResponse } from 'axios'
import Access from '@domain/utils/accesses';
import { useAccessValue } from '@domain/utils/hooks/access';
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const useStyles = makeStyles(() => ({
  widthAvatar: {
    minWidth: 53
  },
  td: { borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },
  th: { borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },
}))

const MyRequestCardScreen: React.FC<ComponentProps> = props => {
  const q = props?.router?.query as { divisionId: string, year: string, month: string }
  const divDetail = props?.db?.ePlantation?.division?.divisionDetail?.data
  const c = useStyles()
  return (
    <div className="grid">
      <Paper className={'mx-0 mt-10 mb-4 p-8'} elevation={0} sx={{ backgroundColor: '#f0f0f0', margin: 0 }}>
        <Grid container spacing={0} mt={0} className={'whitespace-nowrap'}>
          <Grid item xs={12} md={3}>
            <Box p={1} display={'flex'} alignItems={'flex-start'}>
              <ListItemAvatar className={c.widthAvatar}>
                <OrganisasiPinkIcon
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
          <Grid item xs={12} md={3} >
            <Box p={1} display={'flex'} >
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

const SearchMyRequest: React.FC<ComponentProps> = props => {
  const context = useContext<MyRequestTableContextType>(MyRequestTableContext)
  const refreshTable = useRefreshTable(MyRequestTableContext)
  const [activeLabel, setActiveLabel] = useState('')
  const [advancedSearches, setAdvancedSearches] = useState<AdvancedSearch[]>([
    { label: 'No. Permintaan', value: null },
  ])

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        requestNumber: (activeLabel === 'No. Permintaan') || (activeLabel === '') ? event.target.value : '',
      }
    })
  }

  const handleSearch = () => {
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
        requestNumber: advancedSearches.find((advanced) => advanced.label === 'No. Permintaan')?.value!,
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
            if (advanced.label === 'Tahun') {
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

const SortingMyRequest: React.FC<ComponentProps> = props => {
  const context = useContext<MyRequestTableContextType>(MyRequestTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{ color: 'inherit' }}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({ handleClose }) => {
        const handleClickItem = (sort: MyRequestPagingParams['sort']) => {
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
                onClick={() => handleClickItem('requests_createdAt:desc')}
                sx={{
                  backgroundColor: selected === 'requests_createdAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'requests_createdAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Terakhir Dibuat</Typography>
                {selected === 'requests_createdAt:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('requests_updatedAt:desc')}
                sx={{
                  backgroundColor: selected === 'requests_updatedAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'requests_updatedAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Terakhir Diubah</Typography>
                {selected === 'requests_updatedAt:desc' ? CheckList : null}
              </MenuItem>
            </div>
          </div>
        )
      }}
    </PopoverIconButton>
  )
}

const CreateMyRequest: React.FC<ComponentProps> = props => {
  const openCloseState = React.useState(false)
  const refreshTable = useRefreshTable(MyRequestTableContext)
  const [open, setOpenDialog] = openCloseState
  const q = props.router.query as { divisionId: string, dateMyRequest: string, foremanId: string }
  return (
    <>
      <Button onClick={() => setOpenDialog(true)}
        style={{ width: "100%" }}
        className="w-100"
      >
        Tambah Permintaan
      </Button>
      {q?.divisionId && open === true &&
        <CreateOrEditMyRequestDialog
          {...props}
          openCloseState={openCloseState}
          divisionId={q?.divisionId}
          callback={refreshTable}
        />
      }
    </>
  )
}

const DeleteMyRequestButton: React.FC<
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
    dispatch.ePlantation.myRequest.clearStateDeleteMyRequest
  }
  const handleDelete = async () => {
    try {
      await dispatch.ePlantation.myRequest.deleteMyRequest({ id: data.id! }).unwrap()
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
        title={`Anda yakin ingin menghapus Permintaan Gudang?`}
        message={
          'Menghapus Permintaan Gudang akan menghapus data di dalamnya dan tidak dapat dikembalikan.'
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

const MyRequestTable: React.FC<ComponentProps> = ({ router, ...props }) => {
  const statusNetwork = networkStatus()

  const context = useContext<MyRequestTableContextType>(MyRequestTableContext)
  const refreshTable = useRefreshTable(MyRequestTableContext)
  const [openEdit, setOpenEdit] = React.useState(false)
  const [selectedEditRow, setSelectedEditRow] = React.useState<MyRequestType | null>(null)
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  const error = props.db.ePlantation.myRequest.deleteStatus?.error as HTTPErrorType
  const currentUserId = props?.db?.user?.currentUser?.data?.id
  const q = router?.query as { divisionId: string, year: string, month: string }
  const monthParam = q?.month === undefined ? '' : (months.indexOf(q?.month) + 1 < 10 ? `0${months.indexOf(q?.month) + 1}` : `${months.indexOf(q?.month) + 1}`)
  const payloadRequestPaging: any = {
    page: context.state.params?.page || 0,
    limit: context.state.params?.limit || 10,
    month: monthParam,
    year: context?.state?.params?.year || q.year,
    divisionId: q?.divisionId,
    sort: context.state.params?.sort || 'requests_status:asc',
    blockCode: context.state?.params?.blockCode || '',
    requestNumber: context?.state?.params?.requestNumber || '',
    userName: context?.state?.params?.userName || '',
    type: context?.state?.params?.type || '',
    status: context?.state?.params?.status || '',
    userId: currentUserId || ''
  }
  Object.keys(payloadRequestPaging).forEach(key => {
    if (payloadRequestPaging[key] === '') {
      delete payloadRequestPaging[key];
    }
  });

  const query = createQueryTable<MyRequestType, MyRequestPagingParams>(
    payloadRequestPaging,
    getMyRequestPaging
  )
  function statusView(param: any) {
    if (param === "Menunggu Persetujuan") {
      return <CheckCircleIcon style={{ fontSize: 20, color: "#F0B10D" }} />
    } else if (param === "Disetujui") {
      return <DoDisturbOnIcon style={{ fontSize: 20, color: "#00B098" }} />
    } else {
      return <CancelIcon style={{ fontSize: 20, color: "#E95675" }} />
    }
  }

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    myRequest: {
      myRequestManage: useAccessValue(roleModules, Access.MYREQUEST_MANAGE),
    },
  }

  return (
    <>
      {currentUserId &&
        <Table
          Context={MyRequestTableContext}
          data={query}
          columns={[
            {
              render(row: MyRequestType) {
                return (
                  <TableCard
                    style={{ display: 'flex', justifyContent: 'space-between' }}
                  >
                    <TableCardRow col={2.75}>
                      <Typography variant={'subtitle2'}>Nomor Permintaan</Typography>
                      <Link
                        href={routes.myRequest + `/${q?.divisionId}/${row?.id}/?year=${q?.year}&month=${q?.month}`}
                        className={'font-semibold no-underline'}
                        color={'#F0B10D'}>
                        {row?.requestNumber || '-'}
                      </Link>
                    </TableCardRow>
                    <TableCardRow col={2.5}>
                      <Typography variant={'subtitle2'}>Tanggal</Typography>
                      <Typography
                        className={'font-semibold no-underline'}
                      >
                        {(row.date === null || row.date === undefined) ? '-' : getDateTimeWithMonths(row?.date)}
                      </Typography>
                    </TableCardRow>
                    <TableCardRow col={2.5}>
                      <Typography variant={'subtitle2'}>Tipe Permintaan</Typography>
                      <Typography
                        className={'font-semibold no-underline'}
                      >
                        {row?.type || '-'}
                      </Typography>
                    </TableCardRow>
                    <TableCardRow col={2.5}>
                      <Box sx={{ background: row?.status === "Menunggu Persetujuan" ? '#F0B10D26' : row?.status === "Disetujui" ? '#00B09826' : '#E9567526', display: "flex", alignItems: "center", padding: 0.5, borderRadius: 6 }}>
                        <Box className="mr-1">{statusView(row?.status)}</Box>
                        <Box>
                          <Typography
                            className={'font-semibold no-underline'}
                            style={{ color: row?.status === "Menunggu Persetujuan" ? "#F0B10D" : row?.status === "Disetujui" ? "#00B098" : "#E95675", fontSize: 12 }}
                          >
                            {row?.status || '-'}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCardRow>
                    <TableCardRow col={1.75}>
                      {access?.myRequest?.myRequestManage &&
                        <div className={'flex'}>
                          <div className={'flex-grow'} />
                          {
                            (row?.status === 'Ditolak' || row.status === 'Disetujui') ?
                              <div />
                              :
                              <React.Fragment>
                                <IconButton
                                  onClick={async () => {
                                    const res: AxiosResponse<RESTAPIResponse<MyRequestType>> = await props.dispatch.ePlantation.myRequest.getMyRequestDetail({ id: row.id })?.unwrap()
                                    const myRequest = res.data.response
                                    if (myRequest) {
                                      setSelectedEditRow(myRequest)
                                      setOpenEdit(true)
                                    }
                                  }}
                                >
                                  <CreateOutlinedIcon />
                                </IconButton>
                                <DeleteMyRequestButton
                                  {...props}
                                  router={router}
                                  data={row}
                                  openCloseError={openCloseDeleteError}
                                  openCloseSuccess={openCloseDeleteSuccess}
                                />
                              </React.Fragment>
                          }

                        </div>
                      }
                    </TableCardRow>
                  </TableCard>
                )
              }
            }
          ]}
        />
      }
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
                router?.replace("/404")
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
                router?.replace("/404")
              }
            }
          }}
        />
      }
      {
        access?.myRequest?.myRequestManage && (openEdit === true) &&
        <CreateOrEditMyRequestDialog
          {...props}
          router={router}
          openCloseState={[openEdit, setOpenEdit]}
          isEdit={true}
          initEditValue={selectedEditRow!}
          callback={() => {
            refreshTable()
            setSelectedEditRow(null)
          }}
        />
      }
      <ConfirmationDialog
        disableOuterClick
        variant={'success'}
        open={openCloseDeleteSuccess[0]}
        title={'Berita Acara berhasil dihapus'}
        onClickOuterDialog={() => openCloseDeleteSuccess[1](true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => {
            refreshTable()
            openCloseDeleteSuccess[1](false)
          },
        }}
      />
    </>
  )
}

const FilterTypeStatusRequest: React.FC<ComponentProps> = () => {
  const optionTypeRequestStatus = useTypeRequestStatus()
  const [typeRequestStatus, selectTypeRequestStatus] = React.useState<any>('')
  const context = useContext<MyRequestTableContextType>(MyRequestTableContext)
  useEffect(() => {
    context.updateContext({
      ...context.state,
      refreshKey: context.state.refreshKey + 1,
      params: {
        ...context.state?.params,
        status: typeRequestStatus
      }
    })
  }, [typeRequestStatus])
  return (
    <>
      <SelectBox
        id={'typeRequestStatus'}
        name={'typeRequestStatus'}
        onChange={(event) => {
          const val = event.target.value
          selectTypeRequestStatus(val)
        }}
        sx={{ height: '34px' }}
        value={typeRequestStatus}
        options={optionTypeRequestStatus}
        placeholder={'Pilih Status Permintaan'}
      />
    </>
  )
}

const FilterSubActivity: React.FC<ComponentProps> = () => {
  const [typeRequest, selectTypeRequest] = React.useState<any>('')
  const context = useContext<MyRequestTableContextType>(MyRequestTableContext)
  const optionTypeRequest = useTypeRequest()
  useEffect(() => {
    context.updateContext({
      ...context.state,
      refreshKey: context.state.refreshKey + 1,
      params: {
        ...context.state?.params,
        type: typeRequest
      }
    })
  }, [typeRequest])
  return (
    <>
      <SelectBox
        id={'typeRequest'}
        name={'typeRequest'}
        onChange={(event) => {
          const val = event.target.value as RequestTypeParams
          selectTypeRequest(val)
        }}
        sx={{ height: '34px' }}
        value={typeRequest}
        options={optionTypeRequest}
        placeholder={'Pilih Tipe Permintaan'}
      />
    </>
  )
}

const MyRequestToolbar: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    myRequest: {
      myRequestManage: useAccessValue(roleModules, Access.MYREQUEST_MANAGE),
    },
  }
  return (
    <>
      <Box>
        <Box
          className={'my-1 flex flex-col md:flex-row items-start md:items-center'}
        >
          <Box style={{ marginTop: "-16px", paddingTop: "7px", paddingBottom: "7px", minWidth: 200 }}>
            <FilterSubActivity {...props} />
          </Box>
          <Box mr={1} />
          <Box style={{ marginTop: "-16px", paddingTop: "7px", paddingBottom: "7px", minWidth: 200 }}>
            <FilterTypeStatusRequest {...props} />
          </Box>
          <Box mr={1} />
          <SearchMyRequest {...props} />
          <Box mr={1} />
          <SortingMyRequest {...props} />
          <Box mr={1} />
          {access?.myRequest?.myRequestManage &&
            <Box style={{ width: "fit-content", whiteSpace: 'nowrap' }}>
              <CreateMyRequest {...props} />
            </Box>
          }
        </Box>
      </Box>
    </>
  )
}


const MyRequestListScreen: React.FC<ComponentProps> = props => {
  const [state, updateContext] = useState<TableState<MyRequestType, Partial<MyRequestPagingParams>>>({ refreshKey: 0 })
  const q = props?.router?.query as { divisionId: string, year: string, month: string }
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    myRequest: {
      myRequestRead: useAccessValue(roleModules, Access.MYREQUEST_READ),
    },
  }
  useEffect(() => {
    if (access?.myRequest?.myRequestRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.myRequest?.myRequestRead])
  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])

  return (
    <MyRequestTableContext.Provider value={{ state, updateContext }}>
      <Container maxWidth={false}>
        <MyRequestCardScreen {...props} />
        <MyRequestToolbar {...props} />
        {q?.divisionId && q?.month && q?.year &&
          <MyRequestTable {...props} />
        }
      </Container>
    </MyRequestTableContext.Provider>
  )
}

export default MyRequestListScreen
