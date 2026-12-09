import { ComponentProps } from '@app/model/ComponentProps'
import Button from '@mui/material/Button'
import React, { useContext, useState } from 'react'
import routes from '@presentation/Routes'
import ConfirmationDialog from '@components/confirmation-dialog'
import { HTTPErrorType } from '@app/model/ResponseType'
import RktTableContext, { RktTableContextType } from '@app/presentation/screens/app/schedule/rkt/rkt/_components/list-locked-submitted/context'

export const NormaButton: React.FC<ComponentProps> = ({ router, ...props }) => {
  const q = router.query as { organizationId: string, year?: string }
  return (
    <Button className={'whitespace-nowrap px-4'} onClick={() => router.push({
      pathname: routes.getOrganizationRKTNormaUrl(q.organizationId),
      query: {
        year: q?.year
      }
    })}>
      Norma
    </Button>
  )
}

export const ReportButton: React.FC<ComponentProps> = ({ router, ...props }) => {
  const q = router.query as { organizationId: string, year: string }
  return (
    <Button className={'whitespace-nowrap px-8'} onClick={() => router.push(`${routes.getOrganizationRKTReportUrl(q.organizationId)}?year=${q?.year}`)}>
      Lihat RKT
    </Button>
  )
}

export const CreateRKTButton: React.FC<ComponentProps> = ({ router, ...props }) => {
  const q = router.query as { organizationId: string, year?: string }
  const year = q?.year ? new Date(q.year) : new Date()
  return (
    <>
      <Button onClick={() => router.push({
        pathname: routes.rkt + '/' + q.organizationId + '/create',
        query: {
          year: year.toJSON()
        }
      })} className={'whitespace-nowrap px-8'}>
        Tambah RKT
      </Button>
    </>
  )
}

export const LockedButton: React.FC<ComponentProps> = props => {
  const [open, setOpen] = useState(false)
  const [openDialog, setOpenDialog] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState(false)
  const context = useContext<RktTableContextType>(RktTableContext)
  const q = props?.router?.query as { organizationId: string, year: string }
  const year = q?.year ? new Date(q?.year)?.getFullYear() : new Date().getFullYear()
  const lockStatus = props?.db?.ePlantation?.rkt?.lockStatus?.error as HTTPErrorType
  const rktItem = props?.db?.ePlantation?.rkt?.getRktPagingStatus?.data?.rktItem
  const listRkt = props?.db?.ePlantation?.rkt?.getRktPagingStatus?.data?.docs
  const isLockDisable = rktItem?.enableLock
  const isLock = listRkt?.length > 0 ? listRkt[0]?.lockRkt : false
  async function lockRKT() {
    try {
      await props?.dispatch?.ePlantation?.rkt?.lock({ organizationId: q?.organizationId, year: year, lock: isLock === true ? false : true })
      setOpen(false)
      setSuccess(true)
    } catch (e) {
      setError(true)
    }
  }
  return (
    <>
      {listRkt?.length > 0 &&
        <Button style={{ background: "#F0B10D" }} className={'whitespace-nowrap px-4'} onClick={() => {
          if (isLockDisable) {
            setOpen(true)
          } else {
            setOpenDialog(true)
          }
        }}>
          {isLock === true ? "Buka Kunci" : "Kunci"}
        </Button>
      }
      <ConfirmationDialog
        disableOuterClick
        variant={'warning'}
        open={open}
        title={isLock === true ? 'Anda yakin ingin membuka data RKT?' : `Anda yakin ingin menyetujui data RKT?`}
        message={
          isLock === true ?
            'Membuka RKT dapat mengubah ataupun menghapus data didalamnya.'
            :
            'Menyetujui RKT akan mengunci data di dalamnya dan tidak dapat diubah ataupun di hapus.'
        }
        onClickOuterDialog={() => setOpen(false)}
        primaryButtonProps={{
          label: 'Setujui',
          onClick: lockRKT,
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: () => setOpen(false),
        }}
      />
      <ConfirmationDialog
        disableOuterClick
        variant={'success'}
        open={success}
        title={`RKT berhasil ${isLock === true ? 'dibuka' : 'dikunci'}!`}
        onClickOuterDialog={() => {
          setSuccess(false)
        }}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => {
            context?.updateContext({
              ...context?.state,
              refreshKey: context?.state?.refreshKey + 1
            })
            setSuccess(false)
          }
        }}
      />
      <ConfirmationDialog
        disableOuterClick
        variant={'warning'}
        open={openDialog}
        title={`Anda tidak dapat mengunci RKT`}
        message='Terdapat RKT yang belum disetujui. Setujui RKT untuk melanjutkan.'
        onClickOuterDialog={() => {
          setOpenDialog(false)
        }}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => {
            setOpenDialog(false)
          }
        }}
      />
    </>
  )
}