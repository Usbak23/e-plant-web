import React, { useContext, useEffect, useState } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import {
  RawMaterialPagingParams,
  RawMaterialType, RMHistoryPurchasePagingParams,
  RMHistoryPurchaseType
} from '@app/model/RawMaterial'
import { rupiah } from '@presentation/utils/data'
import { createQueryTable, TableState, useRefreshTable } from '@domain/utils/hooks/material-table'
import RMHistoryPurchaseTableContext, { RMHistoryPurchaseTableContextType } from '@presentation/screens/app/master/raw-materials/raw-material/history-purchased/context'
import Container from '@mui/material/Container';
import RawMaterialTableContext from '@presentation/screens/app/master/raw-materials/context'
import { getRMHistoryPurchasePaging } from '@domain/redux/e-plantation/raw-material/history-purchase/actions'
import { HTTPErrorType } from '@app/model/ResponseType'
import Table from '@app/presentation/components/table';
import TableCard from '@components/table-card'
import TableCardRow from '@app/presentation/components/table-card-row';
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import ConfirmationDialog from '@components/confirmation-dialog'
import CreateOrEditRawMaterialDialog
  from '@presentation/screens/app/master/raw-materials/_components/create-or-edit-dialog'
import Access from '@domain/utils/accesses';
import { useAccessValue } from '@domain/utils/hooks/access';
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const StickyFooter: React.FC<ComponentProps> = props => {
  const db = props.db
  const q = props.router.query as { id: string }
  const [detailData, setDetailData] = useState<RawMaterialType>()
  useEffect(() => {
    if (q?.id) {
      props.dispatch.ePlantation.rawMaterial.getRawMaterialDetail({ id: q?.id }).then((response) => {
        if (response.payload) {
          setDetailData(response.payload.data?.response)
        }
      })
    }
  }, [q?.id])
  const detail: RawMaterialType = db.ePlantation.rawMaterial?.rawMaterialDetail.data
  return (
    <AppBar position="fixed" color="primary" sx={{ top: 'auto', bottom: 0, backgroundColor: '#fff' }} elevation={1}>
      <Toolbar>
        <Box ml={10} />
        <Typography variant={'h2'} className={'mr-20'}>Total</Typography>
        <Typography variant={'h2'} className={'mr-20'}>{detail?.puchaseStock} {detail?.uom?.name}</Typography>
        <Typography variant={'h2'}>{rupiah.format(detail?.totalPricePurchase || 0)}</Typography>
      </Toolbar>
    </AppBar>
  )
}

const RMHistoryPurchasedTable: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const q = props.router.query as { id: string }
  const db = props.db
  const detail: RawMaterialType = db.ePlantation.rawMaterial?.rawMaterialDetail.data
  const context = useContext<RMHistoryPurchaseTableContextType>(RMHistoryPurchaseTableContext)
  const [selectedRow, selectRow] = useState<RMHistoryPurchaseType | null>(null)
  const [edit, openDialogEdit] = useState(false)
  const [del, openDialogDelete] = useState(false)
  const refreshTable = useRefreshTable(RMHistoryPurchaseTableContext)
  const query = createQueryTable<RMHistoryPurchaseType, RMHistoryPurchasePagingParams>({
    page: context.state.params?.page || 0,
    limit: context.state.params?.limit || 10,
    rawMaterialId: q.id,
  }, getRMHistoryPurchasePaging)
  const cardData = props.db.ePlantation?.rawMaterial.historyPurchase.historyPurchasePaging.data
  const error = props.db.ePlantation.rawMaterial.historyPurchase?.deleteStatus?.error as HTTPErrorType
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      materialPurchaseManage: useAccessValue(roleModules, Access.MATERIAL_PURCHASE_MANAGE),
    },
  }

  const detailData = () => {
    props.dispatch.ePlantation.rawMaterial.getRawMaterialDetail({ id: q?.id }).unwrap()
  }

  return (
    <>
      <Table
        Context={RMHistoryPurchaseTableContext}
        data={query}
        columns={[
          {
            render(row: RMHistoryPurchaseType) {
              return (
                <TableCard>
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>Penginput</Typography>
                    <Typography className={'font-semibold'}>{row?.user?.name || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>No. Purchase Order</Typography>
                    <Typography className={'font-semibold'}>{row?.purchaseOrder || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>Jumlah</Typography>
                    <Typography className={'font-semibold'}>{row?.qty || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>Harga pembelian</Typography>
                    <Typography className={'font-semibold'}>{rupiah.format(row?.price || 0)}</Typography>
                  </TableCardRow>
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>Harga satuan</Typography>
                    <Typography className={'font-semibold'}>{rupiah.format(row?.unitPrice || 0)}</Typography>
                  </TableCardRow>
                  <TableCardRow col={1}>
                    <Typography variant={'subtitle2'}>Tanggal Pembelian</Typography>
                    <Typography className={'font-semibold'}>{row?.date ? (new Date(row?.date)).toLocaleDateString('ID-id') : '-'}</Typography>
                  </TableCardRow>
                  {access?.master?.materialPurchaseManage && !row?.dateAccepted &&
                    <TableCardRow col={1}>
                      <div className={'flex flex-grow justify-end'}>
                        <IconButton
                          onClick={() => {
                            selectRow(row)
                            openDialogEdit(true)
                          }}
                        >
                          <CreateOutlinedIcon />
                        </IconButton>
                        {/* <IconButton onClick={() => {
                        selectRow(row)
                        openDialogDelete(true)
                      }}>
                        <DeleteOutlineOutlinedIcon />
                      </IconButton> */}
                      </div>
                    </TableCardRow>
                  }
                </TableCard>
              )
            }
          }
        ]}
      />
      {access?.master?.materialPurchaseManage &&
        <CreateOrEditRawMaterialDialog
          variant={'update-stock'}
          openCloseState={[edit, openDialogEdit]}
          callback={() => {
            refreshTable()
            detailData()
            selectRow(null)
          }}
          historyPurchased={selectedRow!}
          initEditValue={detail!}
          {...props}
        />
      }
      {/* <ConfirmationDialog
        disableOuterClick
        open={del}
        title={'Anda yakin ingin menghapus Riwayat Pembelian?'}
        message={'Menghapus Riwayat Pembelian akan menghapus data di dalamnya dan tidak dapat dikembalikan.'}
        variant={'error'}
        onClickOuterDialog={() => openDialogDelete(true)}
        primaryButtonProps={{
          label: 'Hapus',
          onClick: async () => {
            try {
              await props.dispatch.ePlantation.rawMaterial.historyPurchase.deleteRMHistoryPurchase({ id: selectedRow?.id! }).unwrap()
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
      /> */}
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          disableOuterClick
          variant={error?.severity || 'error'}
          open={openCloseDeleteError[0]}
          title={'Periksa internet atau server anda'}
          message={error?.message || 'Terjadi kesalahan'}
          onClickOuterDialog={() => openCloseDeleteError[1](true)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              openCloseDeleteError[1](false)
              selectRow(null)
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
          title={error?.code || 'Error'}
          message={error?.message || 'Terjadi kesalahan'}
          onClickOuterDialog={() => openCloseDeleteError[1](true)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              openCloseDeleteError[1](false)
              selectRow(null)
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
        title={'Berhasil Hapus'}
        onClickOuterDialog={() => openCloseDeleteSuccess[1](true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: async () => {
            await props.dispatch.ePlantation.rawMaterial.getRawMaterialDetail({ id: q.id }).unwrap()
            refreshTable()
            openCloseDeleteSuccess[1](false)
            selectRow(null)
          }
        }}
      />
    </>
  )
}

const HistoryPurchased: React.FC<ComponentProps> = props => {
  // const q = props.router.query as { id: string }
  // useEffect(() => {
  //   props.dispatch.ePlantation.rawMaterial.getRawMaterialDetail({ id: q.id }).unwrap()
  // }, [q.id])

  return (
    <>
      <Container maxWidth={false}>
        <RMHistoryPurchasedTable {...props} />
      </Container>
      <StickyFooter {...props} />
    </>
  )
}

export default HistoryPurchased