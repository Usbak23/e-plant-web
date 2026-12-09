import { ComponentProps } from "@app/model/ComponentProps"
import Container from "@mui/material/Container";
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import SectionTable from './_components/section-table'
import React, { useContext, useEffect, useState } from 'react'
import parseInt from 'lodash/parseInt'
import { KHLKHTType, WageDeductionContextParams } from "@app/model/BaseAndNorm";
import { TableState } from "@domain/utils/hooks/material-table";
import WageDeductionTableContext, { WageDeductionTableContextType } from "./context"
import ConfirmationDialog from "@app/presentation/components/confirmation-dialog";
import Access from "@domain/utils/accesses";
import { useAccessValue } from "@domain/utils/hooks/access";
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'


const EmployeeWageDeduction: React.FC<ComponentProps> = props => {
  const q = props?.router?.query as { organizationId: string, year: string }
  const status = networkStatus()
  const context = useContext<WageDeductionTableContextType>(WageDeductionTableContext)
  const contextData = context?.state?.params
  const [error, setError] = React.useState(false)
  const [success, setSuccess] = React.useState(false)
  const [open, setOpen] = useState(false)
  const createError = props.db.ePlantation.baseAndNorm.createBaseEmployeeWageDeduction.error
  const detailWageDeduction = props?.db?.ePlantation?.baseAndNorm?.detailBaseEmployeeWageDeduction?.data

  const subActivitiesAll = props.db.ePlantation.rkt.getRktPagingStatus?.data?.docs?.map((e: any) => {
    return {
      id: e?.subActivity?.id,
      value: e?.subActivity?.id,
      displayValue: e?.subActivity?.name
    }
  }) || []

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      baseAndNormManage: useAccessValue(roleModules, Access.BASE_AND_NORM_MANAGE),
    },
  }

  async function getDetailWageDeduction() {
    await props?.dispatch?.ePlantation?.baseAndNorm?.getBaseEmployeeWageDeductionDetail({ organizationId: q?.organizationId, year: parseInt(q?.year) })?.unwrap()
  }

  async function handleSubmit() {
    const finalValues = {
      year: parseInt(q?.year),
      organizationId: q?.organizationId,
      ...contextData
    }
    await props?.dispatch?.ePlantation?.baseAndNorm?.createBaseEmployeeWageDeduction(finalValues)?.unwrap()
      .then((res) => {
        setSuccess(true)
      })
      .catch((err) => {
        setError(true)
      })
    getDetailWageDeduction()
    handleClose()
  }
  function handleClose() {
    setOpen(false)
  }

  useEffect(() => {
    getDetailWageDeduction()
  }, [q?.organizationId, q?.year])

  useEffect(() => {
    context?.updateContext({
      ...context?.state,
      params: {
        ...context?.state?.params,
        khl: detailWageDeduction?.khl,
        kht: detailWageDeduction?.kht,
        jobber: detailWageDeduction?.jobber
      }
    })
  }, [detailWageDeduction])

  const subActivities = [...new Map(subActivitiesAll.map((item: any) =>
    [item['id'], item])).values()];

  return (
    <Container maxWidth={false}>
      <Box style={{ borderRadius: 22, padding: 14, marginBottom: 30 }}>
        <SectionTable
          {...props}
          title="Karyawan Harian Lepas"
          withSummary
        />
        <SectionTable
          {...props}
          title="Karyawan Harian Tetap"
          withSummary
        />
        <SectionTable
          {...props}
          title="Karyawan Borongan"
          withSummary
        />
        {access?.master?.baseAndNormManage &&
          <div className={'flex-col md:flex-row flex'}>
            <div className={'flex-grow'} />
            <Button sx={{
              background: "#24272B", '&:hover': {
                background: '#24272B'
              }
            }}
              onClick={() => {
                setOpen(true)
              }}>
              {'Simpan Potongan Karyawan'}
            </Button>
          </div>
        }
      </Box>
      <ConfirmationDialog
        disableOuterClick
        variant={'warning'}
        open={open}
        title={`Anda yakin ingin simpan perubahan potongan karyawan?`}
        onClickOuterDialog={() => { }}
        primaryButtonProps={{
          label: 'Yakin',
          onClick: handleSubmit,
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: handleClose,
        }}
      />
      {
        status === "Offline" ?
          <ConfirmationDialog
            open={error}
            title={'Periksa internet atau server anda'}
            variant={createError?.severity || 'error'}
            onClickOuterDialog={() => setError(false)}
            primaryButtonProps={{
              label: 'Ok',
              onClick: () => {
                setError(false)
                if ((createError?.code === 403) || (createError?.message === "you're not allowed to access")) {
                  props?.router?.replace("/404")
                }
              }
            }}
          />
          :
          <ConfirmationDialog
            open={error}
            title={createError?.message || 'Error'}
            variant={createError?.severity || 'error'}
            onClickOuterDialog={() => setError(false)}
            primaryButtonProps={{
              label: 'Ok',
              onClick: () => {
                setError(false)
                if ((createError?.code === 403) || (createError?.message === "you're not allowed to access")) {
                  props?.router?.replace("/404")
                }
              }
            }}
          />
      }
      <ConfirmationDialog
        open={success}
        title={'Potongan Karyawan berhasil disimpan!'}
        variant={'success'}
        onClickOuterDialog={() => setSuccess(true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick(): void | Promise<void> {
            setSuccess(false)
          }
        }}
      />
    </Container>
  )
}

const EmployeeWageDeductionBase: React.FC<ComponentProps> = props => {
  const [state, updateContext] = React.useState<
    TableState<KHLKHTType, Partial<WageDeductionContextParams>>
  >({
    refreshKey: 0
  })
  return (
    <WageDeductionTableContext.Provider value={{ state, updateContext }}>
      <EmployeeWageDeduction {...props} />
    </WageDeductionTableContext.Provider>
  )
}

export default EmployeeWageDeductionBase