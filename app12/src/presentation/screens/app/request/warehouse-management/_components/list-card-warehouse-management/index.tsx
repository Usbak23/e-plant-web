import React, { useState, useEffect, useContext, ChangeEvent, MouseEvent } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import { createQueryTable, TableState, useRefreshTable } from '@domain/utils/hooks/material-table';
import { DivisionAreaIcon, CalendarIcon, OrganisasiPinkIcon } from '@app/presentation/components/icons';
import Paper from '@mui/material/Paper'
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from "@mui/material/ListItemText"
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import Container from '@mui/material/Container'
import CheckIcon from '@mui/icons-material/Check'
import PopoverIconButton from '@components/popover-icon-button'
import ConfirmationDialog from '@components/confirmation-dialog'
import ListItemAvatar from '@mui/material/ListItemAvatar';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import makeStyles from '@mui/styles/makeStyles';
import { getDateTimeWithMonths, months } from '@app/presentation/utils/data';
import WarehouseManagementTableContext, { WarehouseManagementTableContextType } from '../../context';
import { WarehouseApproveFormData, WarehouseManagementType, WarehousePagingParams } from '@app/model/WarehouseManagement';
import { getWarehouseManagementPaging } from '@domain/redux/e-plantation/warehouse-management/actions';
import Table from '@components/table'
import TableCard from '@components/table-card'
import TableCardRow from '@components/table-card-row'
import Link from '@components/link'
import routes from '@app/presentation/Routes';
import IconButton from '@mui/material/IconButton'
import Popover from '@mui/material/Popover'
import MenuList from '@mui/material/MenuList';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import { AxiosResponse } from 'axios'
import { HTTPErrorType, RESTAPIResponse } from '@app/model/ResponseType'
import { useTypeRequestOptions, useTypeRequestWarehouseOptions } from '@domain/redux/e-plantation/warehouse-management/hook';
import SelectBox from "@app/presentation/components/select-box";
import NorthEastSharpIcon from '@mui/icons-material/NorthEastSharp';
import { Theme } from '@mui/material/styles'
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import SearchBox, { AdvancedSearch } from '@components/search-box'
import CreateOrEditUntilanDialog from '../create-or-edit-untilan';
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import Access from "@domain/utils/accesses"
import { useAccessValue } from "@domain/utils/hooks/access"

const useStyles = makeStyles((theme: Theme) => ({
  widthAvatar: {
    minWidth: 53
  },
  isStandarize: {
    [theme.breakpoints.up('md')]: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: "2px"
    },
    [theme.breakpoints.down('md')]: {
      marginTop: "7px"
    }
  },
  isStandarizeCheckIcon: {
    [theme.breakpoints.up('md')]: {
      marginLeft: '0.15rem'
    },
    [theme.breakpoints.down('md')]: {
      marginLeft: '1px'
    }
  },
  isStandarizeBox: {
    [theme.breakpoints.up('md')]: {
      padding: '8px'
    },
    [theme.breakpoints.down('md')]: {
      padding: '0px'
    }
  }
}))

const WarehouseManagementScreen: React.FC<ComponentProps> = props => {
  const classes = useStyles()
  const q = props.router.query as { divisionId: string, year: string, month: string }
  const data = props.db.ePlantation?.division?.divisionDetail?.data
  return (
    <div className={'grid'}>
      <Paper className={'mx-0 mt-10 mb-4 p-8'} elevation={0} sx={{ backgroundColor: '#f0f0f0', margin: 0 }}>
        <Grid container spacing={0} mt={0} className={'whitespace-nowrap'}>
          <Grid item xs={12} md={3}>
            <Box p={1} display={'flex'} alignItems={'flex-start'}>
              <ListItemAvatar className={classes.widthAvatar}>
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
                  secondary={data?.organization?.name || ''}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display={'flex'} alignItems={'flex-start'}>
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
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Nama Divisi"
                  secondary={data?.name || ''}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display={'flex'} alignItems={'flex-start'}>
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
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Bulan"
                  secondary={q?.month || ''}
                />
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box p={1} display={'flex'} alignItems={'flex-start'}>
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
                  primaryTypographyProps={{ variant: 'subtitle2', gutterBottom: true, color: "#000" }}
                  secondaryTypographyProps={{
                    variant: 'caption', fontStyle: 'italic'
                  }}
                  primary="Tahun"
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

interface DropdownOptionsProps extends ComponentProps {
  data: WarehouseManagementType
  selectRow: (row: WarehouseManagementType | null) => void
  openDialogAdd: (open: boolean) => void
  openDialogErr: (open: boolean) => void
  openDialogApprove: (open: boolean) => void
  setMode?: any
}

const DropdownOptions: React.FC<DropdownOptionsProps> = ({ dispatch, data, ...props }) => {
  const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(null);

  const normMaterial = props.db.ePlantation.baseAndNorm.listNormMaterial.data
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
    props.selectRow(data)
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);
  const id = open ? data.id : undefined;
  useEffect(() => {
    props?.setMode((data?.bpus && (data?.bpus?.length === 0)) ? 'add-untilan' : 'update-untilan')
  }, [data])

  return (
    <>
      <IconButton
        sx={{
          borderRadius: '4px',
          backgroundColor: '#f4f4f4',
        }}
        aria-describedby={id}
        onClick={handleClick}
      >
        <MoreVertIcon style={{ color: '#0f0f0f' }} />
      </IconButton>
      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <MenuList className={'p-2'}>
          {
            ((data?.materialType === "Pupuk")) &&
            <MenuItem onClick={async () => {
              const res: AxiosResponse<RESTAPIResponse<WarehouseManagementType>> = await dispatch.ePlantation.warehouseManagement.getWarehouseManagementDetail({ id: data.id! }).unwrap()
              const canAddUntilan = normMaterial?.material?.find((r) => res?.data?.response?.material?.id === r?.rawMaterial?.id)
              props.selectRow(res.data?.response!)
              if (canAddUntilan) {
                props.openDialogAdd(true)
              } else {
                props.openDialogErr(true)
              }
            }}>
              <ListItemIcon>
                <AddOutlinedIcon fontSize={'small'} />
              </ListItemIcon>
              <Typography variant={'inherit'}>{(data?.bpus && (data?.bpus?.length === 0)) ? 'Tambah ' : 'Ubah '}Untilan</Typography>
            </MenuItem>
          }
          <MenuItem onClick={() => props.openDialogApprove(true)}>
            <ListItemIcon>
              <NorthEastSharpIcon fontSize="small" />
            </ListItemIcon>
            <Typography variant={'inherit'}>Keluarkan Barang</Typography>
          </MenuItem>
        </MenuList>

      </Popover>

    </>
  )
}

const WarehouseManagementTable: React.FC<ComponentProps> = ({ router, ...props }) => {
  const statusNetwork = networkStatus()
  const [openErr, setOpenErr] = useState(false)

  const context = useContext<WarehouseManagementTableContextType>(WarehouseManagementTableContext)
  const refreshTable = useRefreshTable(WarehouseManagementTableContext)
  const classes = useStyles()
  const [selectedRow, selectRow] = useState<WarehouseManagementType | null>(null)
  const [add, openDialogAdd] = useState(false)
  const [approve, openDialogApprove] = useState(false)
  const [mode, setMode] = useState<any>('add-untilan')
  const error = props.db.ePlantation?.warehouseManagement?.createApprovalStatus?.error as HTTPErrorType
  const openCloseApproveError = useState(false)
  const openCloseApproveSuccess = useState(false)
  const q = router?.query as { divisionId: string, year: string, month: string }
  const monthParam = q?.month === undefined ? '' : (months.indexOf(q?.month) + 1 < 10 ? `0${months.indexOf(q?.month) + 1}` : `${months.indexOf(q?.month) + 1}`)
  const orgId = props.db.ePlantation.division.divisionDetail.data
  const payloadWarehouseManagementPaging: any = {
    page: context?.state?.params?.page || 0,
    limit: context?.state?.params?.limit || 10,
    month: monthParam,
    year: context?.state?.params?.year || q?.year,
    divisionId: q?.divisionId || '',
    status: context?.state?.params?.status || '',
    sort: context.state.params?.sort,
    managementWarehouseName: context.state.params?.managementWarehouseName,
    requestNumber: context.state.params?.requestNumber,
    userName: context.state.params?.userName
  }
  Object.keys(payloadWarehouseManagementPaging)?.forEach(key => {
    if (payloadWarehouseManagementPaging[key] === '') {
      delete payloadWarehouseManagementPaging[key]
    }
  })

  const query = createQueryTable<WarehouseManagementType, WarehousePagingParams>(
    payloadWarehouseManagementPaging,
    getWarehouseManagementPaging
  )
  useEffect(() => {
    if (orgId)
      //@ts-ignore
      props.dispatch.ePlantation.baseAndNorm.getNormMaterialList({ organizationId: orgId?.organization?.id, year: context?.state?.params?.year || q?.year })
  }, [orgId])

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    warehouse: {
      warehouseManage: useAccessValue(roleModules, Access.WAREHOUSE_MANAGE),
    },
  }

  return (
    <React.Fragment>
      <Table
        // @ts-ignore
        Context={WarehouseManagementTableContext}
        data={query}
        columns={[
          {
            render(row: WarehouseManagementType) {
              return (
                <TableCard
                  style={{ display: 'flex', justifyContent: 'space-between' }}
                >
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>Nomor Permintaan</Typography>
                    <Link
                      href={routes.warehouseManagement + `/${q?.divisionId}/${row?.id}/?year=${q?.year}&month=${q?.month}`}
                      className={'font-semibold no-underline'}
                      color={'#F0B10D'}>
                      {row?.requestNumber || '-'}
                    </Link>
                  </TableCardRow>
                  <TableCardRow col={2.125}>
                    <Typography variant={'subtitle2'}>Permintaan</Typography>
                    <Typography
                      className={'font-semibold no-underline'}
                    >
                      {row?.name || '-'}
                    </Typography>
                  </TableCardRow>
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>Tanggal</Typography>
                    <Typography
                      className={'font-semibold no-underline'}
                    >
                      {getDateTimeWithMonths(row?.date) || '-'}
                    </Typography>
                  </TableCardRow>
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>Tipe Permintan</Typography>
                    <Typography
                      className={'font-semibold no-underline'}
                    >
                      {row?.requestType || '-'}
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
                  <TableCardRow col={1.875}>
                    {access?.warehouse?.warehouseManage &&
                      <div className='flex'>
                        <div className={'flex-grow'} />
                        {
                          row?.status === 'Dikeluarkan' ?
                            <div className={classes.isStandarize}>
                              <Box
                                component="div"
                                sx={{
                                  display: 'inline',
                                  color:
                                    '#00B098',
                                  bgcolor: ' rgba(0, 176, 152, 0.15)',
                                  borderColor: ' rgba(0, 176, 152, 0.15)',
                                  border: '1px solid transparant',
                                  borderRadius: "30px",
                                  fontSize: '0.875rem',
                                  fontWeight: '500',
                                }}
                                className={classes.isStandarizeBox}
                              >
                                <Box className={classes.isStandarizeCheckIcon}>
                                  <CheckCircleIcon style={{ fontSize: 20, color: "#00B098" }} sx={{ margin: '0 .125rem' }} />
                                  {
                                    'Telah Dikeluarkan'
                                  }
                                </Box>
                              </Box>
                            </div>
                            :
                            <DropdownOptions
                              {...props}
                              router={router}
                              data={row}
                              selectRow={selectRow}
                              openDialogAdd={openDialogAdd}
                              openDialogErr={setOpenErr}
                              openDialogApprove={openDialogApprove}
                              setMode={setMode}
                            />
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
      {access?.warehouse?.warehouseManage && selectedRow &&
        <CreateOrEditUntilanDialog
          variant={mode}
          openCloseState={[add, openDialogAdd]}
          warehouseId={selectedRow?.id}
          router={router}
          callback={() => {
            refreshTable()
            selectRow(null)
          }}
          initEditValue={selectedRow!}
          {...props}
        />
      }
      < ConfirmationDialog
        disableOuterClick
        open={approve}
        title={"Anda yakin ingin mengeluarkan barang"}
        message={"Mengeluarkan barang akan mengubah stock barang pada material dan tidak dapat dikembalikan."}
        variant={'error'}
        onClickOuterDialog={() => openDialogApprove(true)}
        primaryButtonProps={{
          label: "Keluarkan",
          onClick: async () => {
            try {
              const values: WarehouseApproveFormData = {
                managementWarehouseId: selectedRow?.id,
                status: "Dikeluarkan",
                notes: ""
              }
              await props.dispatch.ePlantation.warehouseManagement.createApproval(values).unwrap()
              openDialogApprove(false)
              openCloseApproveSuccess[1](true)
            } catch (e) {
              openDialogApprove(false)
              openCloseApproveError[1](true)
            }
          }
        }}
        secondaryButtonProps={{
          label: 'Batal',
          variant: 'outlined',
          onClick(): void | Promise<void> {
            openDialogApprove(false)
          }
        }}
      />
      {statusNetwork === 'Offline' ?
        < ConfirmationDialog
          disableOuterClick
          variant={error?.severity || 'error'}
          open={openCloseApproveError[0]}
          title={'Periksa internet atau server anda'}
          message={error?.errorDetail?.message || error?.message || 'Terjadi Kesalahan'}
          onClickOuterDialog={() => openCloseApproveError[1](true)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              openCloseApproveError[1](false)
              selectRow(null)
            }
          }}
        />
        :
        < ConfirmationDialog
          disableOuterClick
          variant={error?.severity || 'error'}
          open={openCloseApproveError[0]}
          title={error?.errorDetail?.title || 'error'}
          message={error?.errorDetail?.message || error?.message || 'Terjadi Kesalahan'}
          onClickOuterDialog={() => openCloseApproveError[1](true)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              openCloseApproveError[1](false)
              selectRow(null)
            }
          }}
        />
      }
      < ConfirmationDialog
        disableOuterClick
        variant={'success'}
        open={openCloseApproveSuccess[0]}
        title={'Barang berhasil dikeluarkan!'}
        onClickOuterDialog={() => openCloseApproveSuccess[1](true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => {
            refreshTable()
            openCloseApproveSuccess[1](false)
            selectRow(null)
          }
        }}
      />
      <ConfirmationDialog
        disableOuterClick
        variant={'warning'}
        open={openErr}
        title={'Material ini belum ada di basis norma material.'}
        message='Tambahkan terlebih dahulu untuk dapat mengisi untilan'
        onClickOuterDialog={() => setOpenErr(false)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => {
            setOpenErr(false)
          }
        }}
      />
    </React.Fragment >
  )
}

const FitlerTypeRequest: React.FC<ComponentProps> = props => {

  const [typeRequest, selectTypeRequest] = React.useState<string | undefined | null>(null)
  const optionRequest = useTypeRequestWarehouseOptions()
  const q = props.router?.query as { divisionId: string, year: string, month: string }
  const monthParam = q?.month === undefined ? '' : (months.indexOf(q?.month) + 1 < 10 ? `0${months.indexOf(q?.month) + 1}` : `${months.indexOf(q?.month) + 1}`)

  const context = React.useContext<WarehouseManagementTableContextType>(WarehouseManagementTableContext)

  useEffect(() => {
    context.updateContext({
      ...context.state,
      refreshKey: context.state.refreshKey + 1,
      params: {
        ...context.state?.params,
        status: typeRequest
      }
    })
  }, [typeRequest])

  return (
    <>
      <SelectBox
        sx={{ height: '34px' }}
        id={'typeRequest'}
        name={'typeRequest'}
        onChange={(e) => {
          const v = e.target.value as string
          selectTypeRequest(v)
        }}
        value={typeRequest}
        placeholder={'Pilih Status Permintaan'}
        options={optionRequest}
      />
    </>
  )

}



const SearchWarehouseManagement: React.FC<ComponentProps> = props => {
  const context = useContext<WarehouseManagementTableContextType>(WarehouseManagementTableContext)
  const refreshTable = useRefreshTable(WarehouseManagementTableContext)
  const [activeLabel, setActiveLabel] = useState('')
  const [advancedSearches, setAdvancedSearches] = React.useState<AdvancedSearch[]>([
    { label: 'Nomor Permintaan', value: null },
    { label: 'Permintaan', value: null },
    { label: 'Pengaju', value: null }
  ])

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    context.updateContext({
      ...context.state,
      params: {
        ...context.state?.params,
        requestNumber: (activeLabel === 'Nomor Permintaan') || (activeLabel === '') ? event.target.value : '',
        managementWarehouseName: activeLabel === 'Permintaan' ? event.target.value : '',
        userName: activeLabel === 'Pengaju' ? event.target.value : '',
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
        requestNumber: advancedSearches.find((advanced) => advanced.label === 'Nomor Permintaan')?.value!,
        managementWarehouseName: advancedSearches.find((advanced) => advanced.label === 'Permintaan')?.value!,
        userName: advancedSearches.find((advanced) => advanced.label === 'Pengaju')?.value!,
      }
    })
  }, [advancedSearches])

  return (
    <SearchBox
      onInputChange={handleChange}
      onClickSearch={handleSearch}
      activeLabel={activeLabel}
      isItemDetail={true}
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


const SortingButton: React.FC<ComponentProps> = props => {
  const context = useContext<WarehouseManagementTableContextType>(WarehouseManagementTableContext)
  const selected = context.state?.params?.sort
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{ color: 'inherit' }}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  return (
    <PopoverIconButton active={Boolean(selected)}>
      {({ anchorEl, setAnchorEl, handleClose }) => {
        const handleClickItem = (sort: WarehousePagingParams['sort']) => {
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
                onClick={() => handleClickItem('managementWarehouse_createdAt:desc')}
                sx={{
                  backgroundColor: selected === 'managementWarehouse_createdAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'managementWarehouse_createdAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Terakhir Dibuat</Typography>
                {selected === 'managementWarehouse_createdAt:desc' ? CheckList : null}
              </MenuItem>
              <MenuItem
                onClick={() => handleClickItem('managementWarehouse_updatedAt:desc')}
                sx={{
                  backgroundColor: selected === 'managementWarehouse_updatedAt:desc' ? '#f5ecd3' : 'transparent',
                  color: selected == 'managementWarehouse_updatedAt:desc' ? `#F0B10D` : 'inherit',
                }}
              >
                <Typography sx={{ color: 'inherit' }}>Terakhir Diubah</Typography>
                {selected === 'managementWarehouse_updatedAt:desc' ? CheckList : null}
              </MenuItem>
            </div>
          </div>
        )
      }}
    </PopoverIconButton>
  )
}


const WarehouseManagementToolbar: React.FC<ComponentProps> = props => {
  return (
    <Box
      className={'my-1 flex flex-col md:flex-row items-start md:items-center'}
    >
      <Box mr={30} />
      <Box sx={{ flex: "auto", marginRight: 1, marginTop: "-20px" }}>
        <FitlerTypeRequest {...props} />
      </Box>
      <SearchWarehouseManagement {...props} />
      <Box mr={1} />
      <SortingButton {...props} />
    </Box>
  )
}


const ListCardWarehouseManagement: React.FC<ComponentProps> = props => {
  const [state, updateContext] = useState<TableState<WarehouseManagementType, Partial<WarehousePagingParams>>>({ refreshKey: 0 })
  const q = props?.router?.query as { divisionId: string, year: string, month: string }

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    warehouse: {
      warehouseRead: useAccessValue(roleModules, Access.WAREHOUSE_READ),
    },
  }
  useEffect(() => {
    if (access?.warehouse?.warehouseRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.warehouse?.warehouseRead])
  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])

  return (
    <WarehouseManagementTableContext.Provider value={{ state, updateContext }}>
      <Container maxWidth={false}>
        <WarehouseManagementScreen {...props} />
        <WarehouseManagementToolbar {...props} />
        {
          q?.divisionId && q?.month && q?.year &&
          <WarehouseManagementTable {...props} />
        }
      </Container>
    </WarehouseManagementTableContext.Provider>
  )
}

export default ListCardWarehouseManagement