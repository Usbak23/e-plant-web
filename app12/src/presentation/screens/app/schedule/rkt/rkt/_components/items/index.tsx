import React, { useEffect, useState } from 'react';
import Typography from '@mui/material/Typography';
import Button from '@app/presentation/components/button';
import { ComponentProps } from '@app/model/ComponentProps';
import * as _ from "lodash"
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import { NormItemUpdate } from '@app/model/Rkt';
import routes from '@app/presentation/Routes';
import EmptyStateModule from '@app/presentation/components/empty-state';
import Access from '@domain/utils/accesses';
import { useAccessValue } from '@domain/utils/hooks/access';
import CustomInputForTable from '@presentation/screens/app/schedule/rkt/rkt/_components/CustomInputForTable'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog';
import { HTTPErrorType } from '@app/model/ResponseType';
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const __MONTHS__ = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']

const ItemsRKT: React.FC<ComponentProps> = (props) => {
  const statusNetwork = networkStatus()

  const [listRktItems, setListRktItems] = useState<NormItemUpdate[]>([])
  const [open, setOpen] = useState(false)
  const [success, setSuccess] = useState(false)
  const [errors, setErrors] = useState(false)
  const error = props.db.ePlantation.rkt.updateItemNormaStatus?.error as HTTPErrorType
  const q = props?.router?.query as { organizationId: string, year: string }
  const yearNumber = q?.year ? new Date(q?.year)?.getFullYear() : new Date()?.getFullYear()
  const itemDetail = props?.db?.ePlantation?.rkt?.itemDetailNormaStatus?.data
  const list = itemDetail && itemDetail?.length > 0 ? itemDetail?.map(r => {
    const cont: any = {}
    cont.itemMasterId = r?.itemMaster?.id
    cont.itemMasterName = r?.itemMaster?.name
    cont.unitBudget = r?.rktItems!?.length > 0 ? r?.rktItems![0]?.unitBudget : 0
    cont.dataEveryMonth = r?.rktItems!?.length > 0 ? r?.rktItems![0]?.dataEveryMonth?.filter(res => (res?.qty || 0) > 0) : []
    return cont
  }) : []
  const handleRowInputChangeUnitBudget = (value: string, itemMaster: any) => {
    let valueNumber = value === "" ? 0 : Math.round(parseFloat(value) * 1000) / 1000
    if (valueNumber <= 0) {
      valueNumber = 0
    }
    setListRktItems((prevRowsState: any) => {
      const itemMasterIds = prevRowsState.map((r: any) => r.itemMasterId)
      // Update current value
      if (itemMasterIds.includes(itemMaster.itemMasterId)) {
        return prevRowsState.map((rowState: any) => {
          if (rowState.itemMasterId === itemMaster.itemMasterId) {
            return {
              ...rowState,
              unitBudget: valueNumber
            }
          }
          return rowState
        })

        // Init value
      } else {
        return [...prevRowsState, {
          unitBudget: valueNumber,
        }]
      }
    })

  }
  const handleRowInputChange = (value: string, itemMaster: any, month: number) => {
    let valueNumber = value === "" ? 0 : Math.round(parseFloat(value) * 1000) / 1000
    if (valueNumber <= 0) {
      valueNumber = 0
    }
    setListRktItems((prevRowsState: any) => {
      const itemMasterIds = prevRowsState.map((r: any) => r.itemMasterId)
      // Update current value
      if (itemMasterIds.includes(itemMaster.itemMasterId)) {
        return prevRowsState.map((rowState: any) => {
          if (rowState.itemMasterId === itemMaster.itemMasterId) {
            const thisDataEveryMonth = rowState?.dataEveryMonth || []
            const unitBudgetValue = rowState?.unitBudget || 0
            const monthIds = thisDataEveryMonth.map((d: any) => d.month)
            const totalMonth = monthIds.includes(month) ?
              thisDataEveryMonth
                .filter((m: any) => m.month !== month)
                .reduce((prev: any, current: any) => prev + (current?.qty || 0), 0) + valueNumber
              :
              valueNumber + thisDataEveryMonth.reduce((prev: any, current: any) => prev + (current?.qty || 0), 0)
            const isBelowEqualUnitBudget = totalMonth <= unitBudgetValue
            return {
              ...rowState,
              dataEveryMonth: (!monthIds.includes(month)) && isBelowEqualUnitBudget ?
                [...thisDataEveryMonth?.filter((m: any) => (m?.qty || 0) > 0), {
                  month: month,
                  qty: isBelowEqualUnitBudget ? valueNumber : 0,
                }]
                :
                thisDataEveryMonth?.map((thisMonthData: any) => {
                  if (month === thisMonthData?.month) {
                    return {
                      ...thisMonthData,
                      qty: isBelowEqualUnitBudget ? valueNumber : 0,
                    }
                  }
                  return thisMonthData
                })
            }
          }
          return rowState
        })

        // Init value
      } else {
        return [...prevRowsState, {
          dataEveryMonth: [{
            month: month,
            qty: valueNumber,
          }],
        }]
      }
    })

  }
  const TableHeader: React.FC<ComponentProps> = props => {
    return (
      <TableHead>
        <TableRow>
          <TableCell align={'left'} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Nama Alat</TableCell>
          <TableCell align={'left'} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5' }} className={'whitespace-nowrap'}>Budget Unit/Tahun</TableCell>
          {__MONTHS__.map(m => (
            <TableCell key={m} align={'center'} sx={{ border: `0.5px solid #fff`, background: '#E5E5E5', whiteSpace: "pre", minWidth: 100 }}>{m}</TableCell>
          ))}
        </TableRow>
      </TableHead>
    )
  }
  useEffect(() => {
    props?.dispatch?.ePlantation?.rkt?.itemDetailNorma({ organizationId: q?.organizationId, year: yearNumber })
  }, [])
  useEffect(() => {
    if (list)
      setListRktItems(list)
  }, [itemDetail])
  return (
    <div className="mx-4">
      <div className='my-4'>
        {listRktItems?.length > 0 &&
          <div style={{ float: "right" }}><Button style={{ background: "#F0B10D" }} className="px-14" onClick={() => {
            setOpen(true)
          }}>Simpan Alat</Button></div>
        }
        <div><Typography variant={'h1'}>Alat</Typography></div>
      </div>
      {listRktItems?.length > 0 ?
        <div style={{ overflow: 'auto' }}>
          <TableContainer component={Paper}>
            <Table aria-label="caption table" size={'small'}>
              <TableHeader {...props} />
              <TableBody>
                {
                  listRktItems?.map((r, i) => {
                    return (<TableRow key={i + "items"}>
                      <TableCell sx={{ border: `0.5px solid #E5E5E5`, background: '#F6F6F6' }}>{r?.itemMasterName}</TableCell>
                      <TableCell sx={{ border: `0.5px solid #E5E5E5`, background: 'white' }}>
                        <CustomInputForTable
                          onInputChange={(value) => handleRowInputChangeUnitBudget(value, r)}
                          value={r?.unitBudget}
                          placeholder={'eg. 0'}
                          type={'number'}
                        />
                      </TableCell>
                      {__MONTHS__.map((month, monthIndex) => {
                        const monthIndexPlusOne = monthIndex + 1
                        const thisMonthData = (r?.dataEveryMonth || []).find(m => m?.month === monthIndexPlusOne)
                        return (
                          <TableCell sx={{ border: `0.5px solid #E5E5E5`, background: "white" }} className={'whitespace-nowrap'} key={month}>
                            <CustomInputForTable
                              onInputChange={(value) => handleRowInputChange(value, r, monthIndexPlusOne)}
                              value={thisMonthData && thisMonthData?.qty}
                              placeholder={'eg. 0'}
                              type={'number'}
                            />
                          </TableCell>
                        )
                      })}
                    </TableRow>)
                  }
                  )
                }
              </TableBody>
            </Table>
          </TableContainer>
        </div>
        :
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
          <EmptyStateModule {...props} moduleName='' orgName='' />
        </div>
      }
      <ConfirmationDialog
        disableOuterClick
        variant={'warning'}
        open={open}
        title={'Anda yakin ingin menyimpan RKT Alat?'}
        onClickOuterDialog={() => setOpen(false)}
        primaryButtonProps={{
          label: 'Ya',
          onClick: async () => {
            await props?.dispatch?.ePlantation?.rkt?.updateItemNorma({ ...{ itemMaster: listRktItems }, organizationId: q?.organizationId, year: yearNumber }).unwrap()
              .then(() => {
                setSuccess(true)
              })
              .catch((e) => {
                setErrors(true)
              })
          }
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: () => { setOpen(false) }
        }}
      />
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          disableOuterClick
          variant={error?.severity || 'error'}
          open={errors}
          title={'Periksa internet atau server anda'}
          message={error?.errorDetail?.message || '-'}
          onClickOuterDialog={() => setErrors(false)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => { setErrors(false) }
          }}
        />
        :
        <ConfirmationDialog
          disableOuterClick
          variant={error?.severity || 'error'}
          open={errors}
          title={error?.errorDetail?.title || 'Error'}
          message={error?.errorDetail?.message || '-'}
          onClickOuterDialog={() => setErrors(false)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => { setErrors(false) }
          }}
        />
      }
      <ConfirmationDialog
        disableOuterClick
        variant={'success'}
        open={success}
        title={'RKT Alat berhasil disimpan!'}
        onClickOuterDialog={() => setSuccess(false)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => {
            setSuccess(false)
            props.router.push(`${routes.rkt}/${q?.organizationId}/?year=${q?.year}&status=draft`)
          }
        }}
      />
    </div>
  )
}


const ItemsRKTFinal: React.FC<ComponentProps> = (props) => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    schedule: {
      rktRead: useAccessValue(roleModules, Access.RKT_READ),
    },
  }
  useEffect(() => {
    if (access?.schedule?.rktRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.schedule?.rktRead])

  return (
    access?.schedule?.rktRead ?
      <ItemsRKT {...props} />
      :
      <></>
  )
}

export default ItemsRKTFinal