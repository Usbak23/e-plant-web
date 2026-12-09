import React, {useEffect, useRef} from 'react'
import {Box, Container, Grid, Paper, Typography} from '@mui/material'
import {ComponentProps} from '@app/model/ComponentProps'
import CircularProgress from '@mui/material/CircularProgress';
import routes from '@presentation/Routes'
import Button from '@components/button'
import ConfirmationDialog from '@components/confirmation-dialog'
import {HTTPErrorType} from '@app/model/ResponseType'
import TabbedDetail from '@presentation/screens/app/master/employees/employee/tabbed-detail'
import EmployeeDetailProfile from '@presentation/screens/app/master/employees/employee/_components/EmployeeInformation'
import CreateOrEditEmployeeDialog from '@presentation/screens/app/master/employees/_components/create-or-edit-dialog'
import {EmployeeListParams, EmployeeType} from '@app/model/Employee';
import CircularIndeterminate from '@app/presentation/components/loading/loading';
import Access from '@domain/utils/accesses';
import {useAccessValue} from '@domain/utils/hooks/access';
import ReactToPrint, {useReactToPrint} from 'react-to-print';
import {PrintScreen} from '@presentation/screens/app/master/employees/employee/print/index'
import {NetworkStatus as networkStatus} from '@app/presentation/utils/helper'

const DeleteEmployeeButton: React.FC<ComponentProps> = props => {
  const statusNetwork = networkStatus()

  const [open, setConfirmation] = React.useState(false)
  const [success, setDialogSuccess] = React.useState(false)
  const [errorDelete, setDialogError] = React.useState(false)
  const error = props.db.ePlantation.employee.deleteStatus.error as HTTPErrorType

  const handleDelete = async () => {
    const q = props.router.query as {id: string}
    try {
      await props.dispatch.ePlantation.employee.deleteEmployee({id: q.id}).unwrap()
      setDialogSuccess(true)
      setConfirmation(false)
    } catch (e) {
      setDialogError(true)
      setConfirmation(false)
    }
  }
  const handleCancel = () => {
    props.dispatch.ePlantation.employee.clearStateDeleteEmployee()
    setConfirmation(false)
  }
  return (
    <div>
      <Button color={'error'} variant={'contained'} onClick={() => setConfirmation(true)}>Hapus</Button>
      <ConfirmationDialog
        disableOuterClick
        open={open}
        variant={'error'}
        title={'Apakah Anda yakin akan menghapus Karyawan?'}
        message={'Menghapus karyawan akan menghapus data di dalamnya dan tidak dapat dikembalikan.'}
        onClickOuterDialog={() => setConfirmation(true)}
        primaryButtonProps={{
          label: 'Hapus',
          onClick: handleDelete
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: handleCancel,
        }}
      />
      <ConfirmationDialog
        disableOuterClick
        open={success}
        variant="success"
        title={'Karyawan berhasil dihapus!'}
        onClickOuterDialog={() => setDialogSuccess(true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick(): void | Promise<void> {
            setDialogSuccess(false)
            handleCancel()
            props.router.push(routes.employees)
          }
        }}
      />
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          open={errorDelete}
          title={'Periksa internet atau server anda'}
          variant={error?.severity || 'error'}
          onClickOuterDialog={() => setDialogError(true)}
          primaryButtonProps={{
            label: 'Ok',
            onClick(): void | Promise<void> {
              setDialogError(false)
              if (error?.code === 403 || error?.message === "you're not allowed to access") {
                props?.router?.replace("/404")
              }
            }
          }}
        />
        :
        <ConfirmationDialog
          open={errorDelete}
          title={error?.message || 'Error'}
          variant={error?.severity || 'error'}
          onClickOuterDialog={() => setDialogError(true)}
          primaryButtonProps={{
            label: 'Ok',
            onClick(): void | Promise<void> {
              setDialogError(false)
              if (error?.code === 403 || error?.message === "you're not allowed to access") {
                props?.router?.replace("/404")
              }
            }
          }}
        />
      }
    </div>
  )
}

const EmployeeInformation: React.FC<ComponentProps> = props => {
  const {loading, error, data} = props.db.ePlantation.employee.employeeDetail
  const openCloseState = React.useState(false)
  const detailEmployee = () => {
    props.dispatch.ePlantation.employee.getEmployeeDetail({userId: props.router.query?.userId as string})
  }

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      employeeManage: useAccessValue(roleModules, Access.EMPLOYEE_MANAGE),
    },
  }

  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    // @ts-ignore
    content: () => componentRef.current,
  });
  const isSuperAdmin = props?.db?.user?.currentUser?.data?.role?.isSuperAdmin
  function getAccess(superAdmin: any) {
    if (isSuperAdmin) {
      return true
    } else if (superAdmin === isSuperAdmin) {
      if (access?.master?.employeeManage) {
        return true
      } else {
        return false
      }
    }
  }
  return (
    <Paper className={'mx-0 my-10 p-8'} elevation={0} sx={{backgroundColor: '#f0f0f0', margin: 0}}>
      <div className={'flex-col md:flex-row flex'}>
        <Typography variant={'h3'} component={'h2'}>Informasi Karyawan</Typography>
        <div className={'flex-grow'} />
        <Button
          variant={'outlined'}
          onClick={handlePrint}
        >Cetak Data</Button>
        <Box mr={1} />
        {getAccess(data?.role?.isSuperAdmin) &&
          <>
            <Button
              variant={'outlined'}
              onClick={() => openCloseState[1](true)}
            >
              Ubah
            </Button>
            <Box mr={1} />
            <DeleteEmployeeButton {...props} />
          </>
        }
      </div>
      <EmployeeDetailProfile {...props} />
      {access?.master?.employeeManage &&
        <CreateOrEditEmployeeDialog
          openCloseState={openCloseState}
          isEdit
          initEditValue={data!}
          {...props}
          callback={() => {
            detailEmployee()
          }}
        />
      }
      <div style={{display: "none"}}>
        <PrintScreen ref={componentRef} {...props} />
      </div>
    </Paper>
  )
}

const EmployeeScreen: React.FC<ComponentProps> = props => {
  const query = props.router.query as {userId: string}
  const {loading} = props.db.ePlantation.employee.employeeDetail
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      employeeRead: useAccessValue(roleModules, Access.EMPLOYEE_READ),
    },
  }
  useEffect(() => {
    if (access?.master?.employeeRead === false) {
      props?.router?.replace("/404")
    }
  }, [access?.master?.employeeRead])


  return (
    access?.master?.employeeRead ?
      <Container maxWidth={false} >
        {/* {
          loading ?
            <Box style={{alignItems: "center", display: "flex", justifyContent: "center"}
            } >
              <CircularIndeterminate />
            </Box >
            :
            (
            
            )
        } */}
        <>
          <EmployeeInformation {...props} />
          <TabbedDetail {...props} />
        </>
      </Container >
      :
      <></>
  )
}

export default EmployeeScreen