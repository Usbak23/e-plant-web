import React, {useState, useEffect, useRef, useContext} from 'react'
import {ComponentProps} from "@app/model/ComponentProps"
import {Box, Button, Container, Grid, IconButton, InputAdornment, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography} from '@mui/material'
import {useFormik} from 'formik';
import {NormContextParams, NormFormData, NormItemDetailType, NormItemFormData, NormSubActivityType} from "@app/model/BaseAndNorm"
import parseInt from 'lodash/parseInt'
import toNumber from 'lodash/toNumber'
import * as Yup from 'yup'
import NumberFormat from "react-number-format"
import {HTTPErrorType} from '@app/model/ResponseType';
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog';
import {Theme} from "@mui/material/styles";
import makeStyles from "@mui/styles/makeStyles";
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import CircularProgress from '@mui/material/CircularProgress'
import {rupiah} from '@app/presentation/utils/data';
import SelectBox from '@app/presentation/components/select-box';
import {useTypeSubActivityRKT} from '@domain/redux/e-plantation/rkt/hook';
import SearchIcon from '@mui/icons-material/Search';
import EmptyStateModule from '@app/presentation/components/empty-state';
import MainDialog, {MainDialogProps} from '@app/presentation/components/main-dialog';
import {useSubActivityOptionsByCategory} from '@domain/redux/e-plantation/sub-activity/hook';
import {useCategoryOptions} from '@domain/redux/e-plantation/category-item/hook';
import {useMasterItemOptionsByCategory} from '@domain/redux/e-plantation/master-item/hook';
import BaseAndNormTableContext, {BaseAndNormTableContextType} from '../../context';
import {TableState} from '@domain/utils/hooks/material-table';
import Access from '@domain/utils/accesses';
import {useAccessValue} from '@domain/utils/hooks/access';
import {useSelector} from 'react-redux';
import {RootState} from '@domain/redux/store';
import {NetworkStatus as networkStatus} from '@app/presentation/utils/helper'

const useStyles = makeStyles((theme: Theme) => ({
  td: {borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center"},
  th: {borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center"},
  borderRightCustom: {
    "& .MuiOutlinedInput-input": {
      borderRight: "1px solid rgb(194, 193, 193)"
    }
  },
  customDisable: {
    "& .MuiInputBase-input.Mui-disabled": {
      "-webkit-text-fill-color": "rgba(0, 0, 0, 0.38)",
      color: '#515151',
      background: "#E5E5E5",
      borderRadius: 'inherit',
      variant: 'outlined'
    },
    "&  .MuiFormLabel-root.Mui-disabled": {
      color: "#24272B"
    },
    "& .MuiSvgIcon-root": {
      display: "none !important"
    },
    "& .MuiOutlinedInput-notchedOutline": {
      border: 'none'
    }
  },
  customArrow: {
    "& .MuiSvgIcon-root": {
      display: "none !important"
    },
  },
  customDisableArrow: {
    "& .MuiSvgIcon-root-MuiSelect-icon": {
      visibility: 'hidden'
    },
  },
  customColor: {
    background: '#E5E5E5'
  }
}))

const NormItemSchema = Yup.object().shape({
  categoryItemId: Yup.string().required('Kategori Item tidak boleh kosong'),
  itemMasterId: Yup.string().required('Master Item tidak boleh kosong'),
  qty: Yup.number().transform((value) => (isNaN(value) ? undefined : value)).nullable()
    .typeError("Unit/Tahun tidak boleh kosong")
    .required("Unit/Tahun tidak boleh kosong")
    .moreThan(0, "Unit/Tahun tidak boleh kosong"),
  price: Yup.number()
    .typeError("Harga/Unit tidak boleh kosong")
    .required("Harga/Unit tidak boleh kosong")
    .moreThan(0, "Harga/Unit tidak boleh kosong"),
});

export interface CreateOrEditNormItemType extends ComponentProps {
  isEdit?: boolean
  isDetail?: boolean
  initEditValue?: NormItemDetailType
  selectRowNull?: () => void
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
  callback?: () => void
}

const NormItemForm: React.FC<CreateOrEditNormItemType> = props => {
  const openCloseState = props?.openCloseState
  const c = useStyles()
  const statusNetwork = networkStatus()
  const masterItemEdit = props?.db?.ePlantation?.masterItem?.masterItemDetail?.data
  const buttonRef = useRef<HTMLButtonElement>(null)
  const q = props?.router?.query as {organizationId: string, year: string}
  const [enabled, setEnable] = useState(false)
  const [open, setOpenDialog] = props?.openCloseState
  const [status, setStatus] = useState({
    error: false,
    success: false
  })
  const createError = props.db.ePlantation.baseAndNorm.createNormItem.error as HTTPErrorType
  const updateError = props.db.ePlantation.baseAndNorm.updateNormItem.error as HTTPErrorType
  const getLoadingNormItemList = useSelector((state: RootState) => state.ePlantation.baseAndNorm.listNormItem?.loading)
  const getLoadingMasterItem = useSelector((state: RootState) => state.ePlantation.masterItem.masterItemDetail.loading)
  const initialValues: NormItemFormData = {
    categoryItemId: "",
    itemMasterId: "",
    qty: undefined,
    price: 0,
  }
  const formik = useFormik({
    initialValues: initialValues,
    onSubmit: async (values) => {
      try {
        const queryParams = {
          year: parseInt(q?.year) || 0,
          organizationId: q?.organizationId || '',
        }
        const val = {
          itemMasterId: values?.itemMasterId,
          qty: toNumber(values?.qty),
          price: toNumber(values?.price),
        }
        const finalValues = Object.assign(val, queryParams)
        props?.isEdit ? await props?.dispatch?.ePlantation?.baseAndNorm?.updateNormItem({id: props?.initEditValue?.id!, ...finalValues}).unwrap()
          .then(() => {
            setStatus({...status, success: true})
            formik?.resetForm()
            if (props?.callback)
              props?.callback()
          })
          .catch((e) => {
            setStatus({...status, error: true})
          })
          : await props?.dispatch?.ePlantation?.baseAndNorm?.createNormItem(finalValues).unwrap()
            .then(() => {
              setStatus({...status, success: true})
              if (props?.callback)
                props?.callback()
            })
            .catch((e) => {
              setStatus({...status, error: true})
            })
      } catch (e) {
        setStatus({...status, error: true})
      }
    },
    validationSchema: NormItemSchema
  });
  const handleCloseDialog = () => {
    setEnable(false)
    setOpenDialog(false)
    formik?.resetForm()
    props?.dispatch.ePlantation.baseAndNorm.clearStateCreateNormItem()
    props?.dispatch.ePlantation.baseAndNorm.clearStateUpdateNormItem()
    if (props?.selectRowNull)
      // @ts-ignore
      props?.selectRowNull()
  }
  const optionCategoryItem = useCategoryOptions()
  const optionItemMaster = useMasterItemOptionsByCategory(formik?.values?.categoryItemId)
  async function getDetailNorma() {
    try {
      props?.dispatch?.ePlantation?.baseAndNorm?.getNormDetail({
        organizationId: q?.organizationId,
        year: parseInt(q?.year)
      }).unwrap()
    } catch (e) {
    }
  }
  async function getDetailMasterItem() {
    try {
      if (props?.initEditValue?.itemMaster?.id) {
        const r = await props?.dispatch?.ePlantation?.masterItem?.getMasterItemDetail({id: props?.initEditValue?.itemMaster?.id})?.unwrap()
        if (r?.data?.response) {
          const res = r?.data?.response
          formik?.setFieldValue('categoryItemId', res?.categoryItem?.id)
        }
      }
      formik?.setFieldValue('itemMasterId', props?.initEditValue?.itemMaster?.id)
      formik?.setFieldValue('qty', props?.initEditValue?.qty)
      formik?.setFieldValue('price', props?.initEditValue?.price)
    } catch (e) {
    }
  }
  useEffect(() => {
    if (q?.year && q?.organizationId) {
      getDetailNorma()
    }
  }, [q?.organizationId, q?.year])
  useEffect(() => {
    getDetailMasterItem()
  }, [props?.initEditValue, props?.isEdit])
  return (
    <MainDialog
      openCloseState={openCloseState}
      title={`${props?.isEdit ? "Ubah" : "Tambah"} Norma Alat dan Perlengkapan`}
      submitButtonLabel={`${props?.isEdit ? "Ubah" : "Tambah"} Norma`}
      buttonRef={buttonRef}
      closeButtonProps={{
        onClick: () => {
          handleCloseDialog()
        }
      }}
      submitButtonProps={{
        disabled: formik.isSubmitting,
        startIcon: formik.isSubmitting ? <CircularProgress size={20} /> : <></>
      }}
    >

      <Container>
        <form onSubmit={formik.handleSubmit} noValidate>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <SelectBox
                id={'categoryItemId'}
                name={'categoryItemId'}
                onChange={(e) => {
                  const val = e?.target?.value as string
                  formik?.setFieldValue('categoryItemId', val)
                  formik?.setFieldValue('itemMasterId', '')
                }}
                onBlur={formik.handleBlur}
                value={formik?.values?.categoryItemId}
                label={'Kategori Item'}
                options={optionCategoryItem}
                placeholder={'Pilih Kategori Item'}
                error={formik.touched.categoryItemId && Boolean(formik.errors.categoryItemId)}
                helperText={formik.touched.categoryItemId && formik.errors.categoryItemId}
                required
                className={(getLoadingNormItemList || getLoadingMasterItem) ? `${c.customArrow}` : ''}
                endAdornment={
                  <InputAdornment position="end"
                    style={{backgroundColor: '#E5E5E5'}}
                    sx={{
                      animationDuration: '550ms',
                    }}
                  >
                    {
                      (getLoadingNormItemList || getLoadingMasterItem) ?
                        <CircularProgress size={20} color={'inherit'} className={(getLoadingNormItemList || getLoadingMasterItem) ? `${c.customDisableArrow}` : ''} />
                        :
                        null
                    }
                  </InputAdornment>
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <SelectBox
                id={'itemMasterId'}
                name={'itemMasterId'}
                className={props.isEdit ? `${(getLoadingNormItemList || getLoadingMasterItem) ? `${c.customArrow}` : !formik?.values?.categoryItemId ? `${c.customDisable} ${c.customColor}` : ''}` : !formik?.values?.categoryItemId ? `${c.customDisable} ${c.customColor}` : ''}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik?.values?.itemMasterId}
                label={'Master Item'}
                options={optionItemMaster}
                placeholder={'Pilih Master Item'}
                error={formik.touched.itemMasterId && Boolean(formik.errors.itemMasterId)}
                helperText={formik.touched.itemMasterId && formik.errors.itemMasterId}
                disabled={!formik?.values?.categoryItemId}
                required
                endAdornment={
                  <InputAdornment position="end"
                    style={{backgroundColor: '#E5E5E5'}}
                    sx={{
                      animationDuration: '550ms',
                    }}
                  >
                    {
                      (getLoadingNormItemList || getLoadingMasterItem) ?
                        <CircularProgress size={20} color={'inherit'} className={(getLoadingNormItemList || getLoadingMasterItem) ? `${c.customDisableArrow}` : ''} />
                        :
                        null
                    }
                  </InputAdornment>
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth={true}
                id={`qty`}
                name={`qty`}
                label={'Unit/Tahun'}
                InputLabelProps={{shrink: true}}
                type={"number"}
                placeholder={"Contoh : 3"}
                value={formik?.values?.qty}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                required
                error={formik.touched.qty && Boolean(formik?.errors.qty)}
                helperText={formik.touched.qty && formik?.errors.qty}
                // @ts-ignore
                onWheel={event => event.target.blur()}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end"
                      sx={{
                        animationDuration: '550ms',
                      }}
                      style={{backgroundColor: '#E5E5E5'}}
                    >
                      {
                        (getLoadingNormItemList || getLoadingMasterItem) ?
                          <CircularProgress size={20} color={'inherit'} />
                          :
                          null
                      }
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <NumberFormat
                customInput={TextField}
                variant="outlined"
                id={'price'}
                name={'price'}
                prefix="Rp. "
                value={formik.values.price}
                decimalSeparator=","
                thousandSeparator="."
                label={'Harga/Unit'}
                InputLabelProps={{shrink: true}}
                decimalScale={2}
                isNumericString={true}
                autoComplete="off"
                placeholder={"Contoh Rp.15.000"}
                onValueChange={val => formik.setFieldValue('price', val.value)}
                onBlur={formik.handleBlur}
                error={formik.touched.price && Boolean(formik.errors.price)}
                helperText={formik.touched.price && formik.errors.price}
                required
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end"
                      sx={{
                        animationDuration: '550ms',
                      }}
                      style={{backgroundColor: '#E5E5E5'}}
                    >
                      {
                        (getLoadingNormItemList || getLoadingMasterItem) ?
                          <CircularProgress size={20} color={'inherit'} />
                          :
                          null
                      }
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            <Grid item xs={12} md={6} />
          </Grid>
          <button type={'submit'} ref={buttonRef} className={'hidden'}>Submit</button>

        </form>
        {
          statusNetwork === "Offline" ?
            <ConfirmationDialog
              title={'Periksa internet atau server anda'}
              open={status.error}
              variant={createError?.severity || updateError?.severity || 'error'}
              onClickOuterDialog={() => {
                setEnable(false)
                setStatus({...status, error: false})
              }}
              primaryButtonProps={{
                label: 'Ok',
                onClick: () => {
                  setEnable(false)
                  setStatus({...status, error: false})
                  if ((createError?.code === 403 || updateError?.code === 403) || (createError?.message === "you're not allowed to access" || updateError?.message === "you're not allowed to access")) {
                    props?.router?.replace("/404")
                  }
                }
              }}
            />
            :
            <ConfirmationDialog
              open={status.error}
              title={createError?.message || updateError?.message || 'Error'}
              variant={createError?.severity || updateError?.severity || 'error'}
              onClickOuterDialog={() => {
                setEnable(false)
                setStatus({...status, error: false})
              }}
              primaryButtonProps={{
                label: 'Ok',
                onClick: () => {
                  setEnable(false)
                  setStatus({...status, error: false})
                  if ((createError?.code === 403 || updateError?.code === 403) || (createError?.message === "you're not allowed to access" || updateError?.message === "you're not allowed to access")) {
                    props?.router?.replace("/404")
                  }
                }
              }}
            />
        }
        <ConfirmationDialog
          open={status.success}
          title={"Norma Alat dan Perlengkapan berhasil disimpan!"}
          variant={'success'}
          onClickOuterDialog={() => {
            handleCloseDialog()
            setStatus({...status, success: false})
          }}
          primaryButtonProps={{
            label: 'Ok',
            onClick(): void | Promise<void> {
              handleCloseDialog()
              setStatus({...status, success: false})
            }
          }}
        />
      </Container>
    </MainDialog>
  )
}

const NormItemFilter: React.FC<ComponentProps> = props => {
  const context = useContext<BaseAndNormTableContextType>(BaseAndNormTableContext)
  const c = useStyles()
  const q = props?.router?.query as {organizationId: string, year: string}
  const openCloseState = useState(false)
  const [categotyItem, selectCategotyItem] = useState("")
  const [open, setOpen] = openCloseState
  const optionCategotyItem = useCategoryOptions()
  async function getListNormItem() {
    props?.dispatch?.ePlantation?.baseAndNorm?.getNormItemList({organizationId: q?.organizationId, year: parseInt(q?.year)})?.unwrap()
  }
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      baseAndNormManage: useAccessValue(roleModules, Access.BASE_AND_NORM_MANAGE),
    },
  }
  return (
    <Box className='flex'>
      <Box className='mr-3 flex-auto'>
        <TextField
          fullWidth={true}
          label={''}
          type={"text"}
          InputLabelProps={{shrink: true}}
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
          id={'categotyItem'}
          name={'categotyItem'}
          onChange={(event) => {
            const val = event.target.value as string
            selectCategotyItem(val)
            context?.updateContext({
              ...context.state,
              params: {
                ...context?.state?.params,
                categoryItem: val
              }
            })
          }}
          value={categotyItem}
          options={optionCategotyItem}
          placeholder={'Pilih Kategori Item'}
        />
      </Box>
      {access?.master?.baseAndNormManage &&
        <Box className='mt-5'>
          <Button onClick={() => setOpen(true)}>Tambah Norma Alat dan Perlengkapan</Button>
          <NormItemForm {...props} openCloseState={openCloseState} callback={getListNormItem} />
        </Box>
      }
    </Box>
  )
}

const DeleteNormItemButton: React.FC<
  ComponentProps & {
    data: NormItemDetailType
    openCloseError: [boolean, (data: boolean) => void]
    openCloseSuccess: [boolean, (data: boolean) => void]
    callback: () => void
  }
> = ({dispatch, data, ...props}) => {
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    dispatch.ePlantation.baseAndNorm?.clearStateDeleteNormItem()
  }
  const handleDelete = async () => {
    try {
      await dispatch.ePlantation.baseAndNorm.deleteNormItem({id: data.id || ''}).unwrap()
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
        title={`Anda yakin ingin menghapus Alat ${data.itemMaster?.name}?`}
        message={
          'Menghapus Alat akan menghapus data di dalamnya dan tidak dapat dikembalikan.'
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

const NormItemList: React.FC<ComponentProps> = props => {
  const s = useStyles()
  const context = useContext<BaseAndNormTableContextType>(BaseAndNormTableContext)
  const isContext = context?.state?.params?.search !== '' || context?.state?.params?.categoryItem !== ''
  const openCloseDeleteError = useState(false)
  const openCloseDeleteSuccess = useState(false)
  const [open, setOpenDialog] = React.useState(false)
  const [selectedRow, selectRow] = React.useState<any>()
  const q = props?.router?.query as {organizationId: string, year: string}
  const {data, loading} = props.db?.ePlantation?.baseAndNorm?.listNormItem
  const filteredData = data?.item?.filter((r) => context?.state?.params?.categoryItem === "" ? r?.itemMaster?.name?.toLowerCase()?.includes((context?.state?.params?.search || "")?.toLowerCase()) : (r?.itemMaster?.categoryItem?.id === context?.state?.params?.categoryItem && r?.itemMaster?.name?.toLowerCase()?.includes((context?.state?.params?.search || "")?.toLowerCase())))
  const finalData = isContext ? filteredData : data?.item
  async function getListNormItem() {
    props?.dispatch?.ePlantation?.baseAndNorm?.getNormItemList({organizationId: q?.organizationId, year: parseInt(q?.year)})?.unwrap()
  }
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      baseAndNormManage: useAccessValue(roleModules, Access.BASE_AND_NORM_MANAGE),
    },
  }
  useEffect(() => {
    getListNormItem()
  }, [q?.organizationId, q?.year])
  return (
    <Container>
      <NormItemFilter {...props} />
      {finalData!?.length > 0 ?
        <TableContainer component={Paper} className="my-5">
          <Table sx={{minWidth: 650}} size="small" aria-label="simple table" style={{position: "relative"}}>
            <TableHead >
              <TableRow sx={{background: "#E5E5E5", }}>
                <TableCell className={s.th} rowSpan={2}>Nama Alat</TableCell>
                <TableCell className={s.th} rowSpan={2}>Budget Unit/Tahun</TableCell>
                <TableCell className={s.th} rowSpan={2}>Harga/Unit</TableCell>
                {access?.master?.baseAndNormManage &&
                  <TableCell className={s.th} rowSpan={2} width={10}>Aksi</TableCell>
                }
              </TableRow>
            </TableHead>
            <TableBody >
              {
                finalData?.map((row: any, i: any) => (
                  <TableRow
                    key={row?.id! + `${i}`}
                    sx={{borderWidth: 0.5, borderColor: "#E5E5E5"}}
                  >
                    <TableCell className={s.td} >{row?.itemMaster?.name}</TableCell>
                    <TableCell className={s.td} >{row?.qty}</TableCell>
                    <TableCell className={s.td} >{rupiah.format(row?.price)}</TableCell>
                    {access?.master?.baseAndNormManage &&
                      <TableCell className={s.td} >
                        <div className="flex">
                          <div style={{flex: 1}}>
                            <IconButton
                              onClick={async () => {
                                selectRow(row)
                                setOpenDialog(true)
                              }}
                            >
                              <CreateOutlinedIcon />
                            </IconButton>
                          </div>
                          <div style={{flex: 1}}>
                            <DeleteNormItemButton
                              {...props}
                              router={props.router}
                              data={row}
                              openCloseError={openCloseDeleteError}
                              openCloseSuccess={openCloseDeleteSuccess}
                              callback={getListNormItem}
                            />
                          </div>
                        </div>
                      </TableCell>
                    }
                  </TableRow>
                ))
              }
              {
                loading === true && (
                  <TableRow style={{position: "absolute", top: "50%", left: "50%"}}>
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
        <EmptyStateModule orgName='Norma Alat dan Perlengkapan' moduleName='' {...props} />
      }
      {access?.master?.baseAndNormManage &&
        <NormItemForm
          {...props}
          openCloseState={[open, setOpenDialog]}
          isEdit={true}
          isDetail={true}
          initEditValue={selectedRow!}
          selectRowNull={
            () => {
              selectRow(null)
            }
          }
          callback={() => {
            getListNormItem()
            selectRow(null)
          }}
        />
      }
    </Container>
  )
}



const NormItem: React.FC<ComponentProps> = props => {
  const [state, updateContext] = React.useState<
    TableState<NormSubActivityType, Partial<NormContextParams>>
  >({
    refreshKey: 0, params: {
      typeSubActivity: "",
      search: "",
      categoryItem: ""
    }
  })
  return (
    // @ts-ignore
    <BaseAndNormTableContext.Provider value={{state, updateContext}}>
      <Container>
        <Box>
          <NormItemList {...props} />
          {/* <NormItemForm {...props} /> */}
        </Box>
      </Container>
    </BaseAndNormTableContext.Provider>
  )
}

export default NormItem