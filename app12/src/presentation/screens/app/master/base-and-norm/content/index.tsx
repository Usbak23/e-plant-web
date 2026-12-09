import React, { useState, useEffect } from 'react'
import { ComponentProps } from "@app/model/ComponentProps"
import Container from "@mui/material/Container"
import { TableState } from '@domain/utils/hooks/material-table'
import { NormContextParams, NormDetailType } from '@app/model/BaseAndNorm'
import BaseAndNormTableContext from '@presentation/screens/app/master/base-and-norm/context'
import makeStyles from '@mui/styles/makeStyles'
import { Box, Tab, Tabs, Typography } from '@mui/material'
import NormGeneral from './norm-general'
import NormSubActivity from './norm-subactivity'
import NormMaterial from './norm-material'
import NormItem from './norm-item'
import EmployeeTransportationBase from './employee-transportation'
import EmployeeWageDeductionBase from './wage-deduction'
import EmployeeWagesBase from './wages'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'

type Theme = any
const useStyles = makeStyles((theme: Theme) => ({
  default_tabStyle: {
    background: '#E5E5E5',
    color: 'black !important'
  },
  active_tabStyle: {
    background: '#24272B',
    color: 'white !important',
  }
}))

const TabbedArray = ["Norma Umum", "Upah Karyawan", "Potongan Karyawan", "Norma Sub Aktivitas", "Norma Material", "Norma Alat dan Perlengkapan", "Biaya Angkutan"]

const BaseAndNormTabbed: React.FC<ComponentProps> = props => {
  const [askDialog, setAskDialog] = useState<{ status: boolean, nextVal: string }>({ status: false, nextVal: '' })
  const classes = useStyles()
  const q = props?.router?.query as { year: string, tab: string }
  const [value, setValue] = useState(q?.tab ? q?.tab : "Norma Umum");
  const org = props?.db?.ePlantation?.organization?.organizationDetail?.data
  const handleChange = (event: React.SyntheticEvent, newValue: any) => {
    if (value == 'Upah Karyawan' && newValue != 'Upah Karyawan') {
      setAskDialog(prev => {
        return {
          ...prev,
          status: true,
          nextVal: newValue
        }
      })
    } else {
      setValue(newValue);
    }

  };
  return (
    <Container maxWidth={false}>
      <Box className={'my-4'}>
        <Typography variant={'h2'}>Basis - {org ? org?.name : ""} - {q?.year}</Typography>
      </Box>
      <Box className='flex items-center justify-center'>
        <Tabs
          variant='fullWidth'
          value={value}
          onChange={handleChange}
          sx={{
            paddingBottom: 5
          }}
          TabIndicatorProps={{
            style: {
              display: 'none'
            }
          }}
        >
          {TabbedArray?.map((r, i) => (
            <Tab
              key={r + i}
              className={value === r ? classes.active_tabStyle : classes.default_tabStyle}
              value={r}
              label={r}
              sx={{
                fontSize: 15,
                border: '1px solid #111',
                borderRadius: 8,
                padding: '0px 20px',
                marginRight: 3,
              }}
            />
          ))}
        </Tabs>
      </Box>
      {value === "Norma Umum" && <NormGeneral {...props} />}
      {value === 'Upah Karyawan' && <EmployeeWagesBase {...props} />}
      {value === 'Potongan Karyawan' && <EmployeeWageDeductionBase {...props} />}
      {value === "Norma Sub Aktivitas" && <NormSubActivity {...props} />}
      {value === "Norma Material" && <NormMaterial {...props} />}
      {value === "Norma Alat dan Perlengkapan" && <NormItem {...props} />}
      {value === "Biaya Angkutan" && <EmployeeTransportationBase {...props} typeId={1} />}
      <ConfirmationDialog
        disableOuterClick
        variant={'warning'}
        open={askDialog.status}
        title={`Jika anda ke tab lain, perubahan yang belum disimpan akan dikembalikan ke bentuk semula`}
        onClickOuterDialog={() => { }}
        primaryButtonProps={{
          label: 'Yakin',
          onClick: () => {
            setValue(askDialog.nextVal)
            setAskDialog(r => {
              return {
                ...r,
                status: false,
                nextVal: ''
              }
            })
          }
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: () => {
            setAskDialog(r => {
              return {
                ...r,
                status: false,
                nextVal: ''
              }
            })
          },
        }}
      />
    </Container >
  )
}


const BaseAndNormContent: React.FC<ComponentProps> = props => {
  const [state, updateContext] = useState<TableState<NormDetailType, Partial<NormContextParams>>>({ refreshKey: 0 })
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      baseAndNormRead: useAccessValue(roleModules, Access.BASE_AND_NORM_READ),
    },
  }
  useEffect(() => {
    if (access?.master?.baseAndNormRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.master?.baseAndNormRead])

  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])

  return (
    access?.master?.baseAndNormRead ?
      <BaseAndNormTableContext.Provider value={{ state, updateContext }}>
        <Container maxWidth={false}>
          <BaseAndNormTabbed {...props} />
        </Container>
      </BaseAndNormTableContext.Provider>
      :
      <></>
  )

}

export default BaseAndNormContent