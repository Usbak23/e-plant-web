import React, { Fragment, useContext, useEffect, useState } from 'react'
import { ComponentProps } from "@app/model/ComponentProps";
import BaseTransportationEmployeeContext, { BaseTransportationEmployeeType } from "./context";
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button';
import _, { parseInt } from 'lodash';
import { TableState } from '@domain/utils/hooks/material-table';
import { BaseTransportaionDetail, BaseTransportTationContextParams } from '@app/model/BaseAndNorm';
import {
  InputAdornment, TableContainer, TextField, Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  IconButton,
} from '@mui/material';
import { useStyles, useStyles as useStylesEmployee } from '../norm-material';
import SearchIcon from '@mui/icons-material/Search';
import SelectBox from '@app/presentation/components/select-box';
import { useTransportationType } from '@domain/redux/e-plantation/base-and-norm/hook';
// import CreateOrEditEmployeeTransportationDialog from './_components/create-edit-dialog-employee-transportation';
import CreateOrEditEmployeeTransportationDialog from './_components/createte-edit-dialog-transport'
import EmptyStateModule from '@app/presentation/components/empty-state';
import { rupiah } from '@app/presentation/utils/data';
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import CircularProgress from '@mui/material/CircularProgress'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog';
import { useAccessValue } from '@domain/utils/hooks/access';
import Access from '@domain/utils/accesses';

export interface BaseTransportationProps extends ComponentProps {
  typeId?: number
}

const EmployeeTransportation: React.FC<ComponentProps> = props => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const isAllowedToMutate = useAccessValue(roleModules, Access.BASE_AND_NORM_MANAGE)
  const c = useStylesEmployee()
  const q = props.router?.query as { organizationId: string, year: string }
  const [stateTypeId, setStateTypeId] = useState(0)
  const optionType = useTransportationType()
  const context = useContext<BaseTransportationEmployeeType>(BaseTransportationEmployeeContext)
  const [error, setError] = useState(false)

  const [success, setSuccess] = useState(false)
  const openCloseState = useState(false)
  const [open, setOpen] = openCloseState
  const detail = props.db?.ePlantation?.baseAndNorm?.detailBaseTransportationEmployee?.data
  async function getDetailTransportationEmployee() {
    await props?.dispatch?.ePlantation?.baseAndNorm?.getBaseTransportationEmployeeDetail({ organizationId: q?.organizationId, year: parseInt(q?.year) })
  }

  function getListBaseTransportaionEmp() {
    props?.dispatch?.ePlantation?.baseAndNorm?.getBseTransportationEmployeeList({ organizationId: q?.organizationId, year: _.toNumber(q?.year) })?.unwrap()
  }


  useEffect(() => {
    // getDetailTransportationEmployee()
    getListBaseTransportaionEmp()
  }, [q?.organizationId, q?.year, context?.state?.params?.typeId])

  return (
    <Box className='flex'>
      <Box className='mr-3 flex-auto'>
        <TextField
          fullWidth={true}
          InputLabelProps={{ shrink: true }}
          type={'text'}
          className={c.borderRightCustom}
          placeholder={'Masukan Kata Kunci'}
          onChange={(e) => {
            const value = e?.target?.value as string
            context?.updateContext({
              ...context?.state,
              params: {
                ...context?.state?.params,
                search: value
              }
            })
          }}
          InputProps={{
            endAdornment: <InputAdornment position='end'>
              <SearchIcon />
            </InputAdornment>
          }}
        />
      </Box>
      <Box className={'mr-3 flex-1'}>
        <SelectBox
          id={'typeId'}
          onChange={(e) => {
            const val = e?.target?.value as unknown as number
            setStateTypeId(val)
            context.updateContext({
              ...context.state,
              params: {
                ...context.state?.params,
                typeId: val
              }
            })
          }}
          value={stateTypeId}
          options={optionType}
          placeholder={'Pilih jenis Angkutan'}
        />
      </Box>
      {
        isAllowedToMutate && (
          <Box className='mt-5'>
          <Button onClick={() => setOpen(true)} disabled={stateTypeId?.toString() === '' || context?.state?.params?.typeId === 0}>Tambah Biaya Angkutan</Button>
          {/* <CreateOrEditEmployeeTransportationDialog {...props} openCloseState={openCloseState} typeId={stateTypeId} /> */}
          <CreateOrEditEmployeeTransportationDialog callback={() => {
            // getDetailTransportationEmployee()
            getListBaseTransportaionEmp()
          }} {...props} openCloseState={openCloseState} typeId={stateTypeId} />
        </Box>
        )
      }

    </Box>
  )
}

const TransportationBaseList: React.FC<BaseTransportationProps> = props => {
  const c = useStyles()
  const q = props?.router?.query as { organizationId: string, year: string }
  const context = useContext<BaseTransportationEmployeeType>(BaseTransportationEmployeeContext)
  const isContext = context?.state?.params?.search !== '' || context?.state?.params?.typeId !== 0
  const [open, setOpenDialog] = useState(false)
  const openCloseDeleteError = useState(false)
  const openCloseDeleteSuccess = useState(false)
  const [selectedRow, setSelectedRow] = useState<BaseTransportaionDetail | null>(null)
  const { data, loading } = props?.db?.ePlantation?.baseAndNorm?.listBaseTransportationEmployee
  function getListBaseTransportaionEmp() {
    props?.dispatch?.ePlantation?.baseAndNorm?.getBseTransportationEmployeeList({ organizationId: q?.organizationId, year: _.toNumber(q?.year) })?.unwrap()
  }

  async function getDetailTransportationEmployee() {
    await props?.dispatch?.ePlantation?.baseAndNorm?.getBaseTransportationEmployeeDetail({ organizationId: q?.organizationId, year: parseInt(q?.year) })
  }

  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const isAllowedToMutate = useAccessValue(roleModules, Access.BASE_AND_NORM_MANAGE)

  const filteredData = data?.transportation?.filter((e) => {
    if (!context?.state?.params?.search) {
      return context?.state?.params?.typeId === e?.type
    } else if (context?.state?.params?.search) {
      return context?.state?.params?.typeId === e?.type && (
        context?.state?.params?.search ? e?.subActivity?.name?.toLowerCase().includes(context?.state?.params?.search?.toLocaleLowerCase() || '') : true
      )
    }
    return context?.state?.params?.typeId === e?.type
  })

  useEffect(() => {
    getListBaseTransportaionEmp()
    getDetailTransportationEmployee()
  }, [q?.organizationId, q?.year, context?.state?.params?.typeId, context?.state?.params?.year, context?.state?.params?.organizationId])

  return (
    <Container>
      <EmployeeTransportation {...props} />
      {
        context?.state?.params?.typeId !== undefined && filteredData?.length! > 0 ?
          <TableContainer component={Paper} className="my-5">
            <Table sx={{ minWidth: 650 }} size="small" aria-label="simple table" style={{ position: "relative" }}>
              <TableHead>
                <TableRow sx={{ background: "#E5E5E5", }}>
                  <TableCell className={c.th} rowSpan={2}>Sub Aktivitas</TableCell>
                  {
                    context?.state?.params?.typeId === 1 &&
                    <Fragment>
                      <TableCell className={c.th} rowSpan={2}>Gaji</TableCell>
                      <TableCell className={c.th} rowSpan={2}>Uang Saku</TableCell>
                      <TableCell className={c.th} rowSpan={2}>Premi</TableCell>
                    </Fragment>
                  }
                  {
                    context?.state?.params?.typeId === 2 &&
                    <Fragment>
                      <TableCell className={c.th} rowSpan={2}>Biaya Rp/Kg</TableCell>
                    </Fragment>
                  }
                  {
                    isAllowedToMutate && (
                      <TableCell className={c.th} rowSpan={2} width={10}>Aksi</TableCell>
                    )
                  }

                </TableRow>
              </TableHead>
              <TableBody>
                {
                  filteredData?.map((row: BaseTransportaionDetail, i: number) => {
                    return (
                      <TableRow
                        key={row?.id! + `${i}`}
                        sx={{ borderWidth: 0.5, borderColor: "#E5E5E5" }}
                      >
                        <TableCell className={c.td} >{row?.subActivity?.name || '-'}</TableCell>
                        {
                          context?.state?.params?.typeId === 1 &&
                          <Fragment>
                            <TableCell className={c.td} >{rupiah.format(row?.wages || 0)}</TableCell>
                            <TableCell className={c.td} >{rupiah.format(row?.allowance || 0)}</TableCell>
                            <TableCell className={c.td} >{rupiah.format(row?.premi || 0)}</TableCell>
                          </Fragment>
                        }
                        {
                          context?.state?.params?.typeId === 2 &&
                          <Fragment>
                            <TableCell className={c.td} >{rupiah.format(row?.rupiahPerKg || 0)}</TableCell>
                          </Fragment>
                        }
                        {
                          isAllowedToMutate && 
                          <TableCell className={c.td}>
                          <div className="flex">
                            <div style={{ flex: 1 }}>
                              <IconButton
                                onClick={async () => {
                                  setSelectedRow(row)
                                  setOpenDialog(true)
                                }}
                              >
                                <CreateOutlinedIcon />
                              </IconButton>
                            </div>
                            <div style={{ flex: 1 }}>
                              <DeleteTransportationBaseButton
                                {...props}
                                router={props.router}
                                data={row}
                                openCloseError={openCloseDeleteError}
                                openCloseSuccess={openCloseDeleteSuccess}
                                callback={getListBaseTransportaionEmp}
                              />
                            </div>
                          </div>
                        </TableCell>
                        }

                      </TableRow>
                    )
                  })
                }
                {
                  loading === true &&
                  <TableRow style={{ position: "absolute", top: "50%", left: "50%" }}>
                    <TableCell className={'text-center'} colSpan={12} >
                      <CircularProgress
                        sx={{
                          position: 'absolute',
                        }}
                      />
                    </TableCell>
                  </TableRow>
                }
              </TableBody>
            </Table>
          </TableContainer>
          :
          <EmptyStateModule orgName='Biaya Angkutan' moduleName='' {...props} />
      }
      <CreateOrEditEmployeeTransportationDialog
        {...props}
        openCloseState={[open!, setOpenDialog!]}
        isEdit={true}
        isDetail={true}
        initEditValue={selectedRow!}
        typeId={context?.state?.params?.typeId}
        callback={() => {
          getListBaseTransportaionEmp()
          setSelectedRow(null)
        }}
      />
    </Container>
  )

}


const DeleteTransportationBaseButton: React.FC<ComponentProps & {
  data: BaseTransportaionDetail
  openCloseError: [boolean, (data: boolean) => void]
  openCloseSuccess: [boolean, (data: boolean) => void]
  callback: () => void
}> = ({ dispatch, data, ...props }) => {
  const [open, setOpenDialog] = useState(false)
  const [dialogError, setDialogError] = props?.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    dispatch.ePlantation.baseAndNorm?.clearDeleteTransportation()
  }

  const handleDelete = async () => {
    try {
      await dispatch.ePlantation.baseAndNorm.deleteTransportation({ id: data?.id || '' })?.unwrap()
      props.openCloseSuccess[1](true)
      handleClose()
      props.callback()
    } catch (e) {
      setDialogError(true)
    }
  }

  return (
    <div>
      <IconButton onClick={() => setOpenDialog(true)}>
        <DeleteOutlineOutlinedIcon />
      </IconButton>
      <ConfirmationDialog
        disableOuterClick
        variant={'error'}
        open={open}
        title={'Anda yakin ingin menghapus Biaya Angkutan?'}
        message={
          'Menghapus Biaya Angkutan akan menghapus data di dalamnya dan tidak dapat dikembalikan.'
        }
        onClickOuterDialog={handleClose}
        primaryButtonProps={{
          label: 'Hapus',
          onClick: handleDelete,
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: handleClose,
        }}
      />
    </div>
  )
}


const EmployeeTransportationBase: React.FC<BaseTransportationProps> = props => {
  const context = useContext<BaseTransportationEmployeeType>(BaseTransportationEmployeeContext)
  const [state, updateContext] = useState<
    TableState<BaseTransportaionDetail, Partial<BaseTransportTationContextParams>>
  >({
    refreshKey: 0,
    params: {
      typeId: 0
    }
  })

  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])

  return (
    <BaseTransportationEmployeeContext.Provider value={{ state, updateContext }}>
      <Container>
        <Box>
          <TransportationBaseList {...props} typeId={0} />
        </Box>
      </Container>
    </BaseTransportationEmployeeContext.Provider >
  )

}

export default EmployeeTransportationBase