import React, { useContext, useEffect, useState } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import Container from '@mui/material/Container'
import {
  RawMaterialType, RMHistoryAcceptancePagingParams,
  RMHistoryAcceptanceType,
  RMHistoryPurchasePagingParams,
  RMHistoryPurchaseType
} from '@app/model/RawMaterial'
import Button from '@components/button'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid'
import { rupiah } from '@presentation/utils/data'
import {
  CalendarIcon,
  DivisionAreaIcon,
  JumlahBlockIcon,
  OrganisasiNameIcon,
  SPHIcon,
  TotalPokokIcon,
  MaterialTypeIcon
} from '@components/icons'
import ListItemAvatar from '@mui/material/ListItemAvatar'
import ConfirmationDialog from '@components/confirmation-dialog'
import { HTTPErrorType } from '@app/model/ResponseType'
import routes from '@presentation/Routes'
import CreateOrEditRawMaterialDialog
  from '@presentation/screens/app/master/raw-materials/_components/create-or-edit-dialog'
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import HistoryPurchased from '@presentation/screens/app/master/raw-materials/raw-material/history-purchased'
import HistoryAcceptance from '@presentation/screens/app/master/raw-materials/raw-material/history-acceptance'
import RMHistoryPurchaseTableContext, { RMHistoryPurchaseTableContextType } from '@presentation/screens/app/master/raw-materials/raw-material/history-purchased/context'
import { TableState, useRefreshTable } from '@domain/utils/hooks/material-table'
import RMHistoryAcceptanceTableContext
  from '@presentation/screens/app/master/raw-materials/raw-material/history-acceptance/context'
import _ from 'lodash'
import Tooltip, { tooltipClasses, TooltipProps } from "@mui/material/Tooltip";
import { styled } from '@mui/material/styles';
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const BootstrapTooltip = styled(({ className, ...props }: TooltipProps) => (
  <Tooltip {...props} arrow classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.arrow}`]: {
    color: theme.palette.common.black,
  },
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: theme.palette.common.black,
  },
  textAlign: 'center'
}));

const AddStockButton: React.FC<ComponentProps> = props => {
  const [add, openDialogAdd] = useState(false)
  const db = props.db
  const q = props.router.query as { id: string }
  useEffect(() => {
    if (q?.id) {
      props.dispatch.ePlantation.rawMaterial.getRawMaterialDetail({ id: q.id })
    }
  }, [q?.id])
  const detail: RawMaterialType = db.ePlantation.rawMaterial?.rawMaterialDetail.data
  const refreshTableHistoryPurchase = useRefreshTable(RMHistoryPurchaseTableContext)
  return (
    <>
      <Button
        onClick={() => openDialogAdd(true)}
      >Tambah Stok</Button>
      <CreateOrEditRawMaterialDialog
        variant={'add-stock'}
        openCloseState={[add, openDialogAdd]}
        callback={() => {
          props.dispatch.ePlantation.rawMaterial.getRawMaterialDetail({ id: detail.id })
          refreshTableHistoryPurchase()
        }}
        initEditValue={detail}
        {...props}
      />
    </>
  )
}

const EditStockButton: React.FC<ComponentProps> = props => {
  const [edit, openDialogEdit] = useState(false)
  const db = props.db
  const q = props.router.query as { id: string }
  useEffect(() => {
    if (q?.id) {
      props.dispatch.ePlantation.rawMaterial.getRawMaterialDetail({ id: q.id })
    }
  }, [q?.id])
  const detail: RawMaterialType = db.ePlantation.rawMaterial?.rawMaterialDetail.data
  const refreshTableHistoryPurchase = useRefreshTable(RMHistoryPurchaseTableContext)
  const cardHeader = () => {
    props.dispatch.ePlantation.rawMaterial.getRawMaterialDetail({ id: props.router?.query?.id as string })
  }
  return (
    <>
      <Button
        variant={'outlined'}
        className={'ml-2'}
        onClick={() => openDialogEdit(true)}
      >Ubah</Button>
      <CreateOrEditRawMaterialDialog
        variant={'edit-material'}
        openCloseState={[edit, openDialogEdit]}
        callback={() => {
          props.dispatch.ePlantation.rawMaterial.getRawMaterialDetail({ id: detail.id })
          refreshTableHistoryPurchase()
          cardHeader()
        }}
        initEditValue={detail}
        {...props}
      />
    </>
  )
}

const DeleteStockButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const [del, openDialogDelete] = useState(false)
  const error = props.db.ePlantation.rawMaterial.deleteStatus?.error as HTTPErrorType
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  const db = props.db
  const detail: RawMaterialType = db.ePlantation.rawMaterial?.rawMaterialDetail.data
  const q = props.router.query as { id: string }
  useEffect(() => {
    if (q?.id) {
      props.dispatch.ePlantation.rawMaterial.getRawMaterialDetail({ id: q.id })
    }
  }, [q?.id])
  return (
    <>
      <Button
        color={'error'}
        className={'ml-2'}
        onClick={() => openDialogDelete(true)}
      >Hapus</Button>
      <ConfirmationDialog
        disableOuterClick
        open={del}
        title={'Anda yakin ingin menghapus Material?'}
        message={'Menghapus Material akan menghapus data di dalamnya dan tidak dapat dikembalikan.'}
        variant={'error'}
        onClickOuterDialog={() => openDialogDelete(true)}
        primaryButtonProps={{
          label: 'Hapus',
          onClick: async () => {
            try {
              await props.dispatch.ePlantation.rawMaterial.deleteRawMaterial({ id: detail?.id! }).unwrap()
              openDialogDelete(false)
              openCloseDeleteSuccess[1](true)
            } catch (e) {
              openDialogDelete(false)
              openCloseDeleteError[1](true)
            }
          }
        }}
        secondaryButtonProps={{
          label: 'Batal',
          variant: 'outlined',
          onClick(): void | Promise<void> {
            openDialogDelete(false)
          }
        }}
      />
      {
        statusNetwork === 'Offline' || error?.code === '409' ?
          <ConfirmationDialog
            disableOuterClick
            variant={error?.severity || 'error'}
            open={openCloseDeleteError[0]}
            title={error?.errorDetail?.title || statusNetwork === 'Offline' ? 'Periksa internet atau server anda' : 'Terjadi Kesalahan'}
            message={error?.errorDetail?.message || error?.message || ''}
            onClickOuterDialog={() => openCloseDeleteError[1](true)}
            primaryButtonProps={{
              label: 'Ok',
              onClick: () => {
                openCloseDeleteError[1](false)
              }
            }}
          />
          :
          <ConfirmationDialog
            disableOuterClick
            variant={error?.severity || 'error'}
            open={openCloseDeleteError[0]}
            title={error?.errorDetail?.title || 'Error'}
            message={error?.errorDetail?.message || 'Terjadi Kesalahan'}
            onClickOuterDialog={() => openCloseDeleteError[1](true)}
            primaryButtonProps={{
              label: 'Ok',
              onClick: () => {
                openCloseDeleteError[1](false)
              }
            }}
          />
      }

      <ConfirmationDialog
        disableOuterClick
        variant={'success'}
        open={openCloseDeleteSuccess[0]}
        title={'Material berhasil dihapus!'}
        onClickOuterDialog={() => openCloseDeleteSuccess[1](true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => {
            openCloseDeleteSuccess[1](false)
            props.router.push(routes.rawMaterials)
          }
        }}
      />
    </>
  )
}

const RawMaterialCard: React.FC<ComponentProps> = props => {
  const db = props.db
  const detail: RawMaterialType = db.ePlantation.rawMaterial?.rawMaterialDetail.data
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      materialManage: useAccessValue(roleModules, Access.MATERIAL_MANAGE),
      materialPurchaseManage: useAccessValue(roleModules, Access.MATERIAL_PURCHASE_MANAGE),
    },
  }
  return (
    <div
      className={'p-4 md:p-8 rounded'}
      style={{
        backgroundColor: '#f0f0f0',
      }}
    >
      <div className={'flex'}>
        <Typography className={'flex-grow'} variant={'h3'} component={'h2'}>{detail?.name || '-'}</Typography>
        <div>
          {access?.master?.materialPurchaseManage &&
            <AddStockButton {...props} />
          }
          {access?.master?.materialManage &&
            <>
              <EditStockButton {...props} />
              <DeleteStockButton {...props} />
            </>
          }
        </div>
      </div>
      <Grid container spacing={3} className="mt-1">
        <Grid item xs={12} md={3} className={'flex'}>
          <ListItemAvatar>
            <OrganisasiNameIcon
              style={{ width: 40, height: 40 }}
            />
          </ListItemAvatar>
          <div>
            <Typography variant={'subtitle1'}>Kode</Typography>
            <Typography variant={'subtitle2'}>{detail?.code || '-'}</Typography>
          </div>
        </Grid>
        <Grid item xs={12} md={3} className={'flex'}>
          <ListItemAvatar>
            <SPHIcon
              style={{ width: 40, height: 40 }}
            />
          </ListItemAvatar>
          <div>
            <Typography variant={'subtitle1'}>Kategori Material</Typography>
            <Typography variant={'subtitle2'}>{detail?.type || '-'}</Typography>
          </div>
        </Grid>
        <Grid item xs={12} md={3} className={'flex'}>
          <ListItemAvatar>
            <JumlahBlockIcon style={{ width: 40, height: 40 }} />
          </ListItemAvatar>
          <div>
            <Typography variant={'subtitle1'}>Lokasi</Typography>
            <Typography variant={'subtitle2'}>{detail?.location || '-'}</Typography>
          </div>
        </Grid>
        <Grid item xs={12} md={3} className={'flex'}>
          <ListItemAvatar>
            <DivisionAreaIcon style={{ width: 40, height: 40 }} />
          </ListItemAvatar>
          <div>
            <Typography variant={'subtitle1'}>Organisasi</Typography>
            <Typography variant={'subtitle2'}>{detail?.organization?.name || '-'}</Typography>
          </div>
        </Grid>
        <Grid item xs={12} md={3} className={'flex'}>
          <ListItemAvatar>
            <TotalPokokIcon style={{ width: 40, height: 40 }} />
          </ListItemAvatar>
          <div>
            <Typography variant={'subtitle1'}>Total stok saat ini</Typography>
            <Typography variant={'subtitle2'}>{detail?.totalStock || '-'}</Typography>
          </div>
        </Grid>
        <Grid item xs={12} md={3} className={'flex'}>
          <ListItemAvatar>
            <SPHIcon style={{ width: 40, height: 40 }} />
          </ListItemAvatar>
          <div>
            <Typography variant={'subtitle1'}>Satuan</Typography>
            <Typography variant={'subtitle2'}>{detail?.uom?.name || '-'}</Typography>
          </div>
        </Grid>
        <Grid item xs={12} md={3} className={'flex'}>
          <ListItemAvatar>
            <CalendarIcon style={{ width: 40, height: 40 }} />
          </ListItemAvatar>
          <div>
            <Typography variant={'subtitle1'}>Harga per Satuan</Typography>
            <BootstrapTooltip title="Harga per satuan adalah harga akumulasi total pembelian dibagi total unit" placement="right-start" arrow>
              <Typography variant={'subtitle2'} sx={{ display: 'flex', flexDirection: 'column' }} >
                {detail?.unitPrice}
              </Typography>
            </BootstrapTooltip>
          </div>
        </Grid>
        <Grid item xs={12} md={3} />
      </Grid>
    </div>
  )
}


const RawMaterialHistoryTabs: React.FC<ComponentProps> = props => {
  const [value, setValue] = React.useState(0);

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };
  return (
    <>
      <Tabs value={value} onChange={handleChange} className={'my-6'}>
        <Tab label="Riwayat Pembelian" sx={{ fontSize: '16px' }} {...a11yProps(0)} />
        <Tab label="Riwayat Penerimaan" sx={{ fontSize: '16px' }} {...a11yProps(1)} />
      </Tabs>
      <TabPanel value={value} index={0}>
        <HistoryPurchased {...props} />
      </TabPanel>
      <TabPanel value={value} index={1}>
        <HistoryAcceptance {...props} />
      </TabPanel>
    </>
  )
}


const RawMaterialScreen: React.FC<ComponentProps> = props => {
  const db = props.db
  const detail: RawMaterialType = db.ePlantation.rawMaterial?.rawMaterialDetail.data
  const [state1, updateContext1] = React.useState<TableState<RMHistoryPurchaseType, Partial<RMHistoryPurchasePagingParams>>>({ refreshKey: 0 })
  const [state2, updateContext2] = React.useState<TableState<RMHistoryAcceptanceType, Partial<RMHistoryAcceptancePagingParams>>>({ refreshKey: 0 })

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      materialRead: useAccessValue(roleModules, Access.MATERIAL_READ),
    },
  }
  useEffect(() => {
    if (access?.master?.materialRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.master?.materialRead])

  /**
   * Perform clean up after using context
   */
  useEffect(() => {
    return () => {
      updateContext1({ refreshKey: 0 })
      updateContext2({ refreshKey: 0 })
    }
  }, [])

  if (!detail) {
    return (
      <Container maxWidth={false}>
        <div
          className={'p-4 md:p-8 rounded'}
          style={{
            backgroundColor: '#f0f0f0',
          }}
        >
          <div className='justify-center'>
            <Typography>Tidak ada Data</Typography>
          </div>
        </div>
      </Container>
    )
  }

  return (
    access?.master?.materialRead ?
      <RMHistoryPurchaseTableContext.Provider value={{ state: state1, updateContext: updateContext1 }}>
        <RMHistoryAcceptanceTableContext.Provider value={{ state: state2, updateContext: updateContext2 }}>
          <Container maxWidth={false}>
            <RawMaterialCard {...props} />
            {detail && <RawMaterialHistoryTabs {...props} />}
          </Container>
        </RMHistoryAcceptanceTableContext.Provider>
      </RMHistoryPurchaseTableContext.Provider>
      :
      <></>
  )
}

export default RawMaterialScreen

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}
function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && children}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}