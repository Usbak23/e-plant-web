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
import ConfirmationDialog from '@components/confirmation-dialog'
import { DivisionAreaIcon, CalendarIcon, OrganisasiPinkIcon } from '@app/presentation/components/icons';
import SearchBox, { AdvancedSearch } from '@components/search-box'
import PopoverIconButton from '@components/popover-icon-button'
import CreateOrEditMyRequestDialog from '@app/presentation/screens/app/request/list-request/_components/cancel-dialog'
import Table from '@components/table'
import TableCard from '@components/table-card'
import TableCardRow from '@components/table-card-row'
import * as _ from 'lodash'
import { getDateTimeWithMonth, getDateTimeWithMonths, months } from '@app/presentation/utils/data';
import SelectBox from '@app/presentation/components/select-box';
import { useTypeRequest, useTypeRequestStatus } from '@domain/redux/e-plantation/my-request/hook';
import { getMyRequestPaging } from '@domain/redux/e-plantation/my-request/actions';
import { IconButton } from '@mui/material';
import CancelIcon from '@mui/icons-material/Cancel';
import DoDisturbOnIcon from '@mui/icons-material/DoDisturbOn';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import Link from '@components/link'
import routes from '@app/presentation/Routes';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import Tooltip, { tooltipClasses, TooltipProps } from "@mui/material/Tooltip";
import { styled } from '@mui/material/styles';
import Access from '@domain/utils/accesses';
import { useAccessValue } from '@domain/utils/hooks/access';
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import { HTTPErrorType } from '@app/model/ResponseType';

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
    { label: 'Nama Blok', value: null },
    { label: 'No. Permintaan', value: null },
    { label: 'Pengaju', value: null },
  ])

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        blockCode: (activeLabel === 'Nama Blok') || (activeLabel === '') ? event.target.value : '',
        requestNumber: activeLabel === 'No. Permintaan' ? event.target.value : '',
        userName: activeLabel === 'Pengaju' ? event.target.value : '',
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
        blockCode: advancedSearches.find((advanced) => advanced.label === 'Nama Blok')?.value!,
        requestNumber: advancedSearches.find((advanced) => advanced.label === 'No. Permintaan')?.value!,
        userName: advancedSearches.find((advanced) => advanced.label === 'Pengaju')?.value!,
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


const MyRequestTable: React.FC<ComponentProps> = ({ router, ...props }) => {
  const statusNetwork = networkStatus()

  const context = useContext<MyRequestTableContextType>(MyRequestTableContext)
  const refreshTable = useRefreshTable(MyRequestTableContext)
  const [openEditApprove, setOpenEditApprove] = React.useState(false)
  const [openEdit, setOpenEdit] = React.useState(false)
  const [collapse, setCollapse] = React.useState({
    openCollapse: false,
    selectedCollapse: ''
  })
  const [selectedEditRow, setSelectedEditRow] = React.useState<MyRequestType | null>(null)
  const [errorUpdate, setErrorUpdate] = useState(false)
  const [successUpdate, setSuccessUpdate] = useState(false)
  const error = props.db.ePlantation.myRequest.updateProcessMyRequest?.error as HTTPErrorType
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
    status: context?.state?.params?.status || ''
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

  const filterBlocks = (params: any) => {
    const objTemp = { 0: '', 1: '' }
    if (params.split(', ')?.length <= 2) {
      return params.split(',')?.join(', ')
    } else if (params.split(', ')?.join(', ') >= 3) {
      for (let i = 0; i < params.length; i++) {
        if (i === 0) {
          objTemp[0] = params[i]
        }
        if (i === 1) {
          objTemp[1] = params[i]
        }
      }
      return `${objTemp[0]}, ${objTemp[1]}...`
    }
  }

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    myRequest: {
      myRequestManage: useAccessValue(roleModules, Access.LISTREQUEST_MANAGE),
    },
  }

  return (
    <>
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
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>No. Permintaan</Typography>
                    <Link
                      href={routes.requestList + `/${q?.divisionId}/${row?.id}/?year=${q?.year}&month=${q?.month}`}
                      className={'font-semibold no-underline'}
                      color={'#F0B10D'}>
                      {row?.requestNumber || '-'}
                    </Link>
                  </TableCardRow>
                  <TableCardRow col={1.5}>
                    <Typography variant={'subtitle2'}>Permintaan</Typography>
                    <Typography
                      className={'font-semibold no-underline'}
                    >
                      {row?.name || '-'}
                    </Typography>
                  </TableCardRow>
                  <TableCardRow col={1}>
                    <Typography variant={'subtitle2'}>Tanggal</Typography>
                    <Typography
                      className={'font-semibold no-underline'}
                    >
                      {(row.date === null || row.date === undefined) ? '-' : getDateTimeWithMonth(row?.date)}
                    </Typography>
                  </TableCardRow>
                  <TableCardRow col={1.5}>
                    <Typography variant={'subtitle2'}>Tipe Permintaan</Typography>
                    <Typography
                      className={'font-semibold no-underline'}
                    >
                      {row?.type || '-'}
                    </Typography>
                  </TableCardRow>
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>Pengaju</Typography>
                    <Typography
                      className={'font-semibold no-underline'}
                    >
                      {row?.user?.name || '-'}
                    </Typography>
                  </TableCardRow>
                  <TableCardRow col={2}>
                    {row?.type === 'Uang Tunai' ?
                      <>
                      </>
                      :
                      <>
                        <Typography variant={'subtitle2'}>Blok</Typography>

                        <Typography
                          className={'font-semibold no-underline'}
                        >
                          <BootstrapTooltip
                            title={(row?.blocks && row?.blocks?.split(',').length > 2) ? (row?.blocks?.split(',') || []).reduce(
                              (prev: any, current: any) =>
                                prev ? prev + ', ' + current : current, ''
                            ) : ''}
                            placement="bottom-start" arrow>
                            <Typography className={'font-semibold'} sx={{ display: 'flex', flexDirection: 'column' }}>
                              {
                                filterBlocks(row?.blocks)
                              }
                            </Typography>
                          </BootstrapTooltip>
                        </Typography>
                      </>
                    }
                  </TableCardRow>
                  <TableCardRow col={2}>
                    <Box sx={(collapse?.openCollapse && (collapse?.selectedCollapse === row?.id)) ? { background: "white", overflowY: 'hidden', overscrollBehaviorY: 'none', } : { minWidth: "200px", overflowY: 'hidden', overscrollBehaviorY: 'none', }}>
                      <Box sx={{ background: row?.status === "Menunggu Persetujuan" ? '#F0B10D26' : row?.status === "Disetujui" ? '#00B09826' : '#E9567526', display: "flex", alignItems: "center", padding: 0.5, overflowY: 'hidden', overscrollBehaviorY: 'none', borderRadius: (collapse?.openCollapse && (collapse?.selectedCollapse === row?.id)) ? "20px 20px 0px 0px" : 6 }}
                        onClick={() => {
                          if (access?.myRequest?.myRequestManage && row?.status === "Menunggu Persetujuan") {
                            setCollapse({
                              ...collapse,
                              openCollapse: !collapse?.openCollapse,
                              selectedCollapse: row?.id
                            })
                          }
                        }}
                      >
                        <Box className="mr-1">{statusView(row?.status)}</Box>
                        <Box>
                          <Typography
                            className={'font-semibold no-underline'}
                            style={{ color: row?.status === "Menunggu Persetujuan" ? "#F0B10D" : row?.status === "Disetujui" ? "#00B098" : "#E95675", fontSize: 12 }}
                          >
                            {row?.status || '-'}
                          </Typography>
                        </Box>
                        {access?.myRequest?.myRequestManage && row?.status === "Menunggu Persetujuan" &&
                          <Box>
                            <IconButton>
                              <KeyboardArrowDownIcon sx={{ fill: "#F0B10D", fontSize: "20px" }} />
                            </IconButton>

                          </Box>
                        }
                      </Box>
                      {access?.myRequest?.myRequestManage && row?.status === "Menunggu Persetujuan" &&
                        <Box sx={(collapse?.openCollapse && (collapse?.selectedCollapse === row?.id)) ? { position: "absolute", background: "white", minWidth: "201px" } : { display: "none" }}>
                          <Box sx={{ background: '#00B09826', display: "flex", alignItems: "center", padding: 0.5 }}
                            onClick={() => {
                              setOpenEditApprove(true)
                            }}
                          >
                            <Box className="mr-1">{statusView("Disetujui")}</Box>
                            <Box>
                              <Typography
                                className={'font-semibold no-underline'}
                                style={{ color: "#00B098", fontSize: 12 }}
                              >
                                {"Disetujui" || '-'}
                              </Typography>
                            </Box>
                            <Box width={35} />
                          </Box>
                          <Box sx={{ background: '#E9567526', display: "flex", alignItems: "center", padding: 0.5, borderRadius: "0px 0px 10px 10px" }}
                            onClick={() => {
                              setOpenEdit(true)
                              setSelectedEditRow(row)
                            }}
                          >
                            <Box className="mr-1">{statusView("Ditolak")}</Box>
                            <Box>
                              <Typography
                                className={'font-semibold no-underline'}
                                style={{ color: "#E95675", fontSize: 12 }}
                              >
                                {"Ditolak" || '-'}
                              </Typography>
                            </Box>
                            <Box width={35} />
                          </Box>
                        </Box>
                      }
                    </Box>
                  </TableCardRow>
                </TableCard>
              )
            }
          }
        ]}
      />
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          disableOuterClick
          variant={error?.severity || 'error'}
          open={errorUpdate}
          title={'Periksa internet atau server anda'}
          message={error?.errorDetail?.message || ''}
          onClickOuterDialog={() => setErrorUpdate(true)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              setErrorUpdate(false)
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
          open={errorUpdate}
          title={error?.errorDetail?.title || error?.message || 'Error'}
          message={error?.errorDetail?.message || ''}
          onClickOuterDialog={() => setErrorUpdate(true)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              setErrorUpdate(false)
              if (error?.code === 403 || error?.message === "you're not allowed to access") {
                router?.replace("/404")
              }
            }
          }}
        />
      }
      {
        access?.myRequest?.myRequestManage && openEdit === true &&
        <CreateOrEditMyRequestDialog
          {...props}
          router={router}
          openCloseState={[openEdit, setOpenEdit]}
          isEdit={true}
          initEditValue={selectedEditRow!}
          callback={() => {
            refreshTable()
            setSelectedEditRow(null)
            setCollapse({
              openCollapse: false,
              selectedCollapse: ""
            })
          }}
        />
      }
      <ConfirmationDialog
        disableOuterClick
        variant={'success'}
        open={successUpdate}
        title={'Permintaan berhasil dihapus'}
        onClickOuterDialog={() => setSuccessUpdate(false)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => {
            refreshTable()
            setSuccessUpdate(false)
          },
        }}
      />
      <ConfirmationDialog
        disableOuterClick
        variant={'warning'}
        open={openEditApprove}
        title={`Anda yakin ingin menyetujui Permintaan?`}
        onClickOuterDialog={() => setOpenEditApprove(false)}
        primaryButtonProps={{
          label: 'Ya',
          onClick: async () => {
            const finalValues = {
              notes: "",
              status: "Disetujui"
            }
            try {
              // @ts-ignore
              const r = await props?.dispatch.ePlantation.myRequest.updateProcessMyRequest({ ...finalValues, id: collapse?.selectedCollapse! }).unwrap()
              setCollapse({
                openCollapse: false,
                selectedCollapse: ""
              })
              refreshTable()
              setSuccessUpdate(true)
              setOpenEditApprove(false)
            } catch (err) {
              setErrorUpdate(true)
            }
          },
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: () => setOpenEditApprove(false),
        }}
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
          const val = event.target.value as RequestTypeParams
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

const MyRequestToolbar: React.FC<ComponentProps> = props => {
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
      myRequestRead: useAccessValue(roleModules, Access.LISTREQUEST_READ),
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
