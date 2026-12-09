import React, { useContext, useState } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import Container from '@mui/material/Container'
import RMHistoryPurchaseTableContext, { RMHistoryPurchaseTableContextType } from '@presentation/screens/app/master/raw-materials/raw-material/history-purchased/context'
import {
  RawMaterialType, RMHistoryAcceptancePagingParams,
  RMHistoryAcceptanceType,
  RMHistoryPurchasePagingParams,
  RMHistoryPurchaseType
} from '@app/model/RawMaterial'
import { createQueryTable, useRefreshTable } from '@domain/utils/hooks/material-table'
import { getRMHistoryPurchasePaging } from '@domain/redux/e-plantation/raw-material/history-purchase/actions'
import { HTTPErrorType } from '@app/model/ResponseType'
import Table from '@components/table'
import TableCard from '@components/table-card'
import TableCardRow from '@components/table-card-row'
import Typography from '@mui/material/Typography'
import { rupiah } from '@presentation/utils/data'
import IconButton from '@mui/material/IconButton'
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import RMHistoryAcceptanceTableContext, { RMHistoryAcceptanceTableContextType } from '@presentation/screens/app/master/raw-materials/raw-material/history-acceptance/context'
import { getRMHistoryAcceptancePaging } from '@domain/redux/e-plantation/raw-material/history-acceptance/actions'
import Button from '@components/button'
import UpdateAcceptanceDialog
  from '@presentation/screens/app/master/raw-materials/raw-material/history-acceptance/_components/UpdateAcceptanceDialog'
import ConfirmationDialog from '@components/confirmation-dialog'
import parseInt from 'lodash/parseInt'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const RMHistoryAcceptanceTable: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const q = props.router.query as { id: string }
  const context = useContext<RMHistoryAcceptanceTableContextType>(RMHistoryAcceptanceTableContext)
  const db = props.db
  const detail: RawMaterialType = db.ePlantation.rawMaterial?.rawMaterialDetail.data
  const [selectedRow, selectRow] = useState<RMHistoryAcceptanceType | null>(null)
  const [edit, openDialogEdit] = useState(false)
  const [add, openDialogAdd] = useState(false)
  const [del, openDialogDelete] = useState(false)
  const refreshTable = useRefreshTable(RMHistoryAcceptanceTableContext)
  const query = createQueryTable<RMHistoryAcceptanceType, RMHistoryAcceptancePagingParams>({
    page: context.state.params?.page || 0,
    limit: context.state.params?.limit || 10,
    rawMaterialId: q.id,
    // @ts-ignore
  }, getRMHistoryAcceptancePaging)

  // const calculateUnitPrice = () => {
  //   if (!detail?.totalStock) return 'Rp -'

  //   if (detail?.rawMaterialHistories && Array.isArray(detail)) {
  //     // @ts-ignore
  //     const totalPurchasePrice = detail?.rawMaterialHistories.reduce((prev, curr) => prev + curr?.price, 0)
  //     const { totalStock } = detail
  //     const result = parseInt((totalPurchasePrice / totalStock).toString())
  //     if (isNaN(result)) {
  //       return 'Rp -'
  //     }
  //     return `${rupiah.format(result)}`
  //   }
  // }
  // const cardData = () => {
  //   props.dispatch.ePlantation.rawMaterial.getRawMaterialDetail({ id: props.router.query?.id as string }).then((res) => {
  //     if (res.payload) {
  //       () => {
  //         res.payload.data.response
  //       }
  //     }
  //   })
  // }

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      materialAcceptanceManage: useAccessValue(roleModules, Access.MATERIAL_ACCEPTANCE_MANAGE),
    },
  }

  const cardData = () => {
    props.dispatch.ePlantation.rawMaterial.getRawMaterialDetail({ id: props.router.query?.id as string })
  }

  const error = props.db.ePlantation.rawMaterial.historyAcceptance?.deleteStatus?.error as HTTPErrorType
  const openCloseDeleteError = React.useState(false)
  const openCloseDeleteSuccess = React.useState(false)
  React.useEffect(() => {
  }, [selectedRow])
  return (
    <>
      <Table
        Context={RMHistoryAcceptanceTableContext}
        data={query}
        columns={[
          {
            render(row: RMHistoryAcceptanceType) {
              return (
                <TableCard>
                  <TableCardRow col={1}>
                    <Typography variant={'subtitle2'}>Penerima</Typography>
                    <Typography className={'font-semibold'}>{row?.consignee?.name || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>No. Purchase Order</Typography>
                    <Typography className={'font-semibold'}>{row?.purchaseOrder || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>Jumlah Pembelian</Typography>
                    <Typography className={'font-semibold'}>{row?.qty || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>Jumlah Diterima</Typography>
                    <Typography className={'font-semibold'}>{row?.qtyAccepted || '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>Tanggal Pembelian</Typography>
                    <Typography className={'font-semibold'}>{row?.date ? (new Date(row?.date)).toLocaleDateString('ID-id') : '-'}</Typography>
                  </TableCardRow>
                  <TableCardRow col={2}>
                    <Typography variant={'subtitle2'}>Tanggal Penerimaan</Typography>
                    <Typography className={'font-semibold'}>{row?.dateAccepted ? (new Date(row?.dateAccepted)).toLocaleDateString('ID-id') : '-'}</Typography>
                  </TableCardRow>
                  {access?.master?.materialAcceptanceManage &&
                    <TableCardRow col={1}>
                      <div className={'flex flex-grow justify-end'}>
                        {row?.dateAccepted && (row?.qtyAccepted ?? 0) > 0 ?
                          <>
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
                          </> :
                          <Button
                            sx={{
                              color: '#F0B10D',
                              backgroundColor: 'rgba(240, 177, 13, 0.15)',
                            }}
                            onClick={() => {
                              selectRow(row)
                              openDialogAdd(true)
                            }}
                          >Terima Sekarang</Button>
                        }
                      </div>
                    </TableCardRow>
                  }
                </TableCard>
              )
            }
          }
        ]}
      />
      {access?.master?.materialAcceptanceManage &&
        <>
          <UpdateAcceptanceDialog
            variant={'add-acceptance'}
            rawMaterial={detail}
            openCloseState={[add, openDialogAdd]}
            initEditValue={selectedRow!}
            callback={() => {
              refreshTable()
              if (q.id) {
                cardData()
              }
            }}
            {...props}
          />
          <UpdateAcceptanceDialog
            variant={'edit-acceptance'}
            rawMaterial={detail}
            openCloseState={[edit, openDialogEdit]}
            initEditValue={selectedRow!}
            callback={() => {
              refreshTable()
              if (q.id) {
                cardData()
              }
            }}
            {...props}
          />
        </>
      }
      {/* <ConfirmationDialog
        disableOuterClick
        open={del}
        title={'Anda yakin ingin menghapus Riwayat Penerimaan?'}
        message={'Menghapus Material akan menghapus data di dalamnya dan tidak dapat dikembalikan.'}
        variant={'error'}
        onClickOuterDialog={() => openDialogDelete(true)}
        primaryButtonProps={{
          label: 'Hapus',
          onClick: async () => {
            try {
              await props.dispatch.ePlantation.rawMaterial.historyAcceptance.deleteRMHistoryAcceptance({ id: selectedRow?.id! }).unwrap()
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
          onClick: () => {
            refreshTable()
            if (q?.id) {
              cardData()
            }
            openCloseDeleteSuccess[1](false)
            selectRow(null)
          }
        }}
      />
    </>
  )
}

const HistoryAcceptance: React.FC<ComponentProps> = props => {
  return (
    <>
      <Container maxWidth={false}>
        <RMHistoryAcceptanceTable {...props} />
      </Container>
    </>
  )
}

export default HistoryAcceptance