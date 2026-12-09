import React, { useState, useEffect, useContext } from 'react'
import { ComponentProps } from "@app/model/ComponentProps"
import {
  Box,
  Button,
  Container,
  IconButton,
  InputAdornment,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField
} from '@mui/material'
import { NormContextParams, NormMaterialDetailType, NormSubActivityType } from "@app/model/BaseAndNorm"
import parseInt from 'lodash/parseInt'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog';
import { Theme } from "@mui/material/styles";
import makeStyles from "@mui/styles/makeStyles";
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import CircularProgress from '@mui/material/CircularProgress'
import { rupiah } from '@app/presentation/utils/data';
import SelectBox from '@app/presentation/components/select-box';
import SearchIcon from '@mui/icons-material/Search';
import EmptyStateModule from '@app/presentation/components/empty-state';
import { useMaterialType } from '@domain/redux/e-plantation/raw-material/hook';
import BaseAndNormTableContext, { BaseAndNormTableContextType } from '../../context';
import { TableState } from '@domain/utils/hooks/material-table';
import Access from '@domain/utils/accesses';
import { useAccessValue } from '@domain/utils/hooks/access';
import CreateOrEditNormMaterial from './_components/create-edit-dialog';

export const useStyles = makeStyles((theme: Theme) => ({
  td: { borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },
  th: { borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },
  borderRightCustom: {
    "& .MuiOutlinedInput-input": {
      borderRight: "1px solid rgb(194, 193, 193)"
    }
  },
}))

const NormMaterialFilter: React.FC<ComponentProps> = props => {
  const context = useContext<BaseAndNormTableContextType>(BaseAndNormTableContext)
  const c = useStyles()
  const q = props?.router?.query as { organizationId: string, year: string }
  const openCloseState = useState(false)
  const [typeMaterial, selectMaterial] = useState("Pupuk")
  const [open, setOpen] = openCloseState
  const optionMaterialType = useMaterialType()
  async function getListNormMaterial() {
    props?.dispatch?.ePlantation?.baseAndNorm?.getNormMaterialList({ organizationId: q?.organizationId, year: parseInt(q?.year) })?.unwrap()
  }
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      baseAndNormManage: useAccessValue(roleModules, Access.BASE_AND_NORM_MANAGE),
    },
  }

  useEffect(() => {
    context.updateContext({
      ...context?.state,
      refreshKey: context.state.refreshKey + 1,
      params: {
        ...context.state?.params,
        typeMaterial: typeMaterial
      }
    })
  }, [typeMaterial])

  return (
    <Box className='flex'>
      <Box className='mr-3 flex-auto'>
        <TextField
          fullWidth={true}
          InputLabelProps={{ shrink: true }}
          type={"text"}
          className={c.borderRightCustom}
          placeholder={"Masukkan Kata Kunci"}
          onChange={(e) => {
            const val = e?.target?.value as string
            context?.updateContext({
              ...context.state,
              params: {
                ...context?.state?.params,
                search: val
              }
            })
          }}
          InputProps={{
            endAdornment: <InputAdornment position="end">
              <SearchIcon />
            </InputAdornment>,
          }}
          required

        />
      </Box>
      <Box className='mr-3 flex-1'>
        <SelectBox
          id={'typeMaterial'}
          onChange={(e) => {
            const val = e?.target?.value as string
            selectMaterial(val)
          }}
          value={typeMaterial}
          options={optionMaterialType}
          placeholder={'Pilih Kategori Material'}
        />
      </Box>
      {access?.master?.baseAndNormManage &&
        <Box className='mt-5'>
          <Button onClick={() => setOpen(true)} disabled={context?.state?.params?.typeMaterial === ''}>Tambah Norma Material</Button>
          <CreateOrEditNormMaterial {...props} openCloseState={openCloseState} callback={getListNormMaterial} />
        </Box>
      }
    </Box>
  )
}

const DeleteNormMaterialButton: React.FC<
  ComponentProps & {
    data: NormMaterialDetailType
    openCloseError: [boolean, (data: boolean) => void]
    openCloseSuccess: [boolean, (data: boolean) => void]
    callback: () => void
  }
> = ({ dispatch, data, ...props }) => {
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    dispatch.ePlantation.baseAndNorm?.clearStateDeleteNormMaterial()
  }
  const handleDelete = async () => {
    try {
      await dispatch.ePlantation.baseAndNorm.deleteNormMaterial({ id: data.id || '' }).unwrap()
      props.openCloseSuccess[1](true)
      handleClose()
      props?.callback()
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
        title={`Anda yakin ingin menghapus Norma Material?`}
        message={
          'Menghapus Norma Material akan menghapus data di dalamnya dan tidak dapat dikembalikan.'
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

const NormMaterialList: React.FC<ComponentProps> = props => {
  const s = useStyles()
  const context = useContext<BaseAndNormTableContextType>(BaseAndNormTableContext)
  const isContext = context?.state?.params?.search !== '' || context?.state?.params?.typeMaterial !== ''
  const openCloseDeleteError = useState(false)
  const openCloseDeleteSuccess = useState(false)
  const [open, setOpenDialog] = React.useState(false)
  const [selectedRow, setSelectedRow] = React.useState<NormMaterialDetailType | null>(null)
  const q = props?.router?.query as { organizationId: string, year: string }
  const { data, loading } = props.db?.ePlantation?.baseAndNorm?.listNormMaterial
  const filteredData = data?.material?.filter((r) => context?.state?.params?.typeMaterial === "" ? (r?.rawMaterial?.name?.toLowerCase()?.includes((context?.state?.params?.search || "")?.toLowerCase())) : (r?.rawMaterial?.type === context?.state?.params?.typeMaterial && r?.rawMaterial?.name?.toLowerCase()?.includes((context?.state?.params?.search || "")?.toLowerCase())))
  const finalData = isContext ? filteredData : data?.material
  function getListNormMaterial() {
    props?.dispatch?.ePlantation?.baseAndNorm?.getNormMaterialList({ organizationId: q?.organizationId, year: parseInt(q?.year) })?.unwrap()
  }
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      baseAndNormManage: useAccessValue(roleModules, Access.BASE_AND_NORM_MANAGE),
    },
  }
  useEffect(() => {
    getListNormMaterial()
  }, [q?.organizationId, q?.year, context?.state?.params?.typeMaterial])
  return (
    <Container>
      <NormMaterialFilter {...props} />
      {context?.state?.params?.typeMaterial !== '' && finalData!?.length > 0 ?
        <TableContainer component={Paper} className="my-5">
          <Table sx={{ minWidth: 650 }} size="small" aria-label="simple table" style={{ position: "relative" }}>
            <TableHead >
              <TableRow sx={{ background: "#E5E5E5", }}>
                <TableCell className={s.th} rowSpan={2}>Material</TableCell>
                <TableCell className={s.th} rowSpan={2}>Satuan Unit</TableCell>
                <TableCell className={s.th} rowSpan={2}>Unit/Ha</TableCell>
                {
                  context?.state?.params?.typeMaterial === 'Pupuk' &&
                  <>
                    <TableCell className={s.th} rowSpan={2}>Until/Unit</TableCell>
                    <TableCell className={s.th} rowSpan={2}>Unit/Pokok</TableCell>
                  </>
                }
                <TableCell className={s.th} rowSpan={2}>Harga/Unit</TableCell>
                {access?.master?.baseAndNormManage &&
                  <TableCell className={s.th} rowSpan={2} width={10}>Aksi</TableCell>
                }
              </TableRow>
            </TableHead>
            <TableBody >
              {
                finalData?.map((row: any, i: any) => {
                  return (
                    <TableRow
                      key={row?.id! + `${i}`}
                      sx={{ borderWidth: 0.5, borderColor: "#E5E5E5" }}
                    >
                      <TableCell className={s.td} >{row?.rawMaterial?.name}</TableCell>
                      <TableCell className={s.td} >{row?.rawMaterial?.uom?.name}</TableCell>
                      <TableCell className={s.td} >{row?.qty}</TableCell>
                      {
                        context?.state?.params?.typeMaterial === 'Pupuk' &&
                        <>
                          <TableCell className={s.td} >{row?.unit}</TableCell>
                          <TableCell className={s.td} >{row?.unitPokok}</TableCell>
                        </>
                      }
                      <TableCell className={s.td} >{rupiah.format(row?.price)}</TableCell>
                      {access?.master?.baseAndNormManage &&
                        <TableCell className={s.td} >
                          <div className="flex">
                            <div style={{ flex: 1 }}>
                              <IconButton
                                onClick={() => {
                                  setSelectedRow(row)
                                  setOpenDialog(true)
                                }}
                              >
                                <CreateOutlinedIcon />
                              </IconButton>
                            </div>
                            <div style={{ flex: 1 }}>
                              <DeleteNormMaterialButton
                                {...props}
                                router={props.router}
                                data={row}
                                openCloseError={openCloseDeleteError}
                                openCloseSuccess={openCloseDeleteSuccess}
                                callback={getListNormMaterial}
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
                loading === true && (
                  <TableRow style={{ position: "absolute", top: "50%", left: "50%" }}>
                    <TableCell className={'text-center'} colSpan={12} >
                      <CircularProgress sx={{
                        position: 'absolute',
                      }}
                      />
                    </TableCell>
                  </TableRow>
                )
              }
            </TableBody>
          </Table>
        </TableContainer>
        :
        <EmptyStateModule orgName='Norma Material' moduleName='' {...props} />
      }
      {access?.master?.baseAndNormManage &&
        <CreateOrEditNormMaterial
          {...props}
          openCloseState={[open!, setOpenDialog!]}
          isEdit={true}
          isDetail={true}
          initEditValue={selectedRow!}
          callback={() => {
            getListNormMaterial()
            setSelectedRow(null)
          }}
        />
      }
    </Container>
  )
}



const NormMaterial: React.FC<ComponentProps> = props => {
  const [state, updateContext] = React.useState<
    TableState<NormSubActivityType, Partial<NormContextParams>>
  >({
    refreshKey: 0,
  })

  useEffect(() => {
    return () => {
      updateContext({ refreshKey: 0 })
    }
  }, [])

  return (
    <BaseAndNormTableContext.Provider value={{ state, updateContext }}>
      <Container>
        <Box>
          <NormMaterialList {...props} />
        </Box>
      </Container>
    </BaseAndNormTableContext.Provider>
  )
}

export default NormMaterial