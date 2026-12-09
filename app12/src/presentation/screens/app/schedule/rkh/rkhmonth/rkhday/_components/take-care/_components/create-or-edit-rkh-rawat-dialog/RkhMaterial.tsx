import { ComponentProps } from "@app/model/ComponentProps"
import React, { useState, useEffect } from 'react'
import { RkhTakeCareFormData } from "@app/model/RkhTakeCare"
import { FormikProps } from "formik"
import Grid from '@mui/material/Grid'
import SelectBox from "@app/presentation/components/select-box"
import Paper from '@mui/material/Paper'
import TextField from "@mui/material/TextField";
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import { MaterialTakeCareType } from "@app/model/RkhTakeCare"
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import IconButton from '@mui/material/IconButton'
import { rupiah } from '@presentation/utils/data'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Alert from '@mui/material/Alert';
import { useRawMaterialOptionsByOrganization } from "@domain/redux/e-plantation/raw-material/hook"
import AlertTitle from '@mui/material/AlertTitle';
import toNumber from 'lodash/toNumber'

import NumberFormat from 'react-number-format'
import { makeStyles } from '@mui/styles'
import { Theme } from '@mui/material/styles'

const useStyles = makeStyles((theme: Theme) => ({
  customDisable: {
    "& .MuiOutlinedInput-root": {
      color: '#515151',
      background: "#E5E5E5",
    },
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
    }
  },
}));



const RkhMaterial: React.FC<{ formik: FormikProps<RkhTakeCareFormData> } & { isEdit?: boolean } & ComponentProps> = ({ formik, ...props }) => {
  const { values, errors, ...formikProps } = formik
  const paramsId = props.router.query as { divisionId: string }
  const divisionId = paramsId?.divisionId
  const classes = useStyles();
  useEffect(() => {
    if (divisionId) {
      props.dispatch.ePlantation.division.getDivisionDetail({ id: divisionId })
    }
  }, [divisionId])
  const organizationId = props.db.ePlantation.division.divisionDetail.data?.organization?.id as string
  const rawMaterialsOptionsByOrganization = useRawMaterialOptionsByOrganization(organizationId)
  const [rkhMaterials, setRkhMaterials] = useState<MaterialTakeCareType>({
    id: '',
    rawMaterial: {
      id: '',
      name: '',
    },
    qty: 0,
    cost: 0,
  })

  const ErrorAlert = (
    <Grid item xs={12}>
      <Alert severity="error">
        <AlertTitle>Error</AlertTitle>
        Mohon periksa kembali form Anda — <strong>data tidak valid!</strong>
      </Alert>
    </Grid>
  )

  const [selectedMaterialId, setSelectMaterialId] = useState<string | undefined>('')
  const [rkhMaterialItems, setRkhMaterialItems] = useState<MaterialTakeCareType[]>(values.material || [])
  useEffect(() => {
    values.material = rkhMaterialItems
  }, [rkhMaterialItems])

  const calculateMaterialCost = () => {
    if (rkhMaterialItems) {
      let price = 0
      rkhMaterialItems.map((e) => {
        if ((e.cost !== undefined || e.cost !== null) && (e.qty !== undefined || e.cost !== null)) {
          price += e.cost * e.qty
        }
      })
      return `${rupiah.format(price)}`
    }
    return `${rupiah.format(0)}`
  }

  const calculateMaterialQty = () => {
    if (rkhMaterialItems) {
      let qtyMaterial = 0
      rkhMaterialItems.map((e) => {
        if ((e.cost !== undefined || e.cost !== null) && (e.qty !== undefined || e.cost !== null)) {
          qtyMaterial += e.qty
        }
      })
      return `${qtyMaterial}`
    }
    return `${0}`
  }

  const dataDetail = props.db.ePlantation.rawMaterial?.rawMaterialDetail?.data
  useEffect(() => {
    if (selectedMaterialId) {
      props.dispatch.ePlantation.rawMaterial.getRawMaterialDetail({ id: selectedMaterialId as string }).unwrap()
    }
  }, [selectedMaterialId])
  return (
    <div className={'my-8'}>
      <Grid container spacing={3}>
        <Grid item xs={12} md={12}>
          <Box>
            <Paper elevation={0} sx={{ backgroundColor: 'white', margin: 0, borderRadius: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', background: "#F0F0F0", borderRadius: 3, marginBottom: 2 }}>
                <Grid container sx={{ margin: 2 }} spacing={2} style={{ paddingRight: '16px', paddingBottom: '16px' }}>
                  <Grid item xs={12} md={12}>
                    <SelectBox
                      id={'rawMaterialId'}
                      name={`rawMaterialId`}
                      label={'Material'}
                      placeholder={'Pilih Bahan Baku'}
                      value={values.rawMaterialId}
                      // @ts-ignore
                      options={rawMaterialsOptionsByOrganization}
                      onChange={(event) => {
                        const val = event.target.value as string
                        const nameRawMaterial = rawMaterialsOptionsByOrganization && rawMaterialsOptionsByOrganization.filter((row, i) => row.id === val).map((row) => row.displayValue).toString()
                        const detailDataPrice = rawMaterialsOptionsByOrganization && rawMaterialsOptionsByOrganization.filter((row, index) => row.id === val).map((row) => row.unitPrice)?.toString()
                        const dataPrice = toNumber(detailDataPrice)
                        if (val !== '') {
                          formikProps.setValues({
                            ...values,
                            rawMaterialId: val,
                            cost: dataPrice
                          })
                          setRkhMaterials({ ...rkhMaterials, id: val, rawMaterial: { id: val, name: nameRawMaterial }, cost: dataPrice })
                          setSelectMaterialId(val)
                        } else {
                          formikProps.setValues({
                            ...values,
                            rawMaterialId: '',
                            cost: ''
                          })
                          setRkhMaterials({ ...rkhMaterials, id: '', rawMaterial: { id: '', name: '' }, cost: 0 })
                          setSelectMaterialId('')
                        }
                      }}
                      onBlur={formikProps.handleBlur}
                    // @ts-ignore
                    />
                  </Grid>
                  <Grid item xs={12} md={12}>
                    <TextField
                      id={'qty'}
                      name={'qty'}
                      type={'number'}
                      label={'Kuantitas'}
                      InputLabelProps={{ shrink: true }}
                      placeholder="Contoh: 12"
                      InputProps={{ inputProps: { min: 0 } }}
                      value={values.qty}
                      onChange={(val) => {
                        const value = parseInt(val.target.value)
                        formikProps.setValues({
                          ...values,
                          qty: value
                        })
                        setRkhMaterials({ ...rkhMaterials, qty: parseInt(val.target.value) })
                      }}
                      onBlur={formikProps.handleBlur}
                      // @ts-ignore
                      onWheel={event => event.target.blur()}
                    />
                  </Grid>
                  {/* <Grid item xs={12} md={6}>
                    <NumberFormat
                      customInput={TextField}
                      variant="outlined"
                      name="price"
                      prefix="Rp. "
                      decimalSeparator=","
                      thousandSeparator="."
                      label={'Biaya per Material (Rp)'}
                      InputLabelProps={{ shrink: true }}
                      decimalScale={2}
                      autoComplete="off"
                      placeholder={"Contoh: 100.000"}
                      value={values.cost}
                      disabled
                      className={classes.customDisable}
                      onBlur={formikProps.handleBlur}
                      required
                    />
                  </Grid> */}
                  {
                    values.qty > dataDetail?.stock &&
                    (
                      <Grid item xs={12} md={12} sx={{ marginTop: -2 }}>
                        <small style={{ color: "#E95675" }}>{
                          'kuantitas tidak boleh lebih dari total stok material yang tersedia'}</small>
                      </Grid>
                    )
                  }
                  <Grid item xs={12}>
                    <div style={{ display: "flex", justifyContent: "end" }}>
                      <Button
                        disabled={!values.qty || !values.rawMaterialId || (values?.qty > dataDetail?.stock)}
                        onClick={() => {
                          setRkhMaterialItems([...rkhMaterialItems, rkhMaterials])
                          formik.setValues({
                            ...values,
                            rawMaterialId: '',
                            cost: '',
                            qty: '',
                          })
                        }}>Tambah Material</Button>
                    </div>
                  </Grid>
                </Grid>
              </Box>
            </Paper>
          </Box>
        </Grid>
        <Grid item xs={12}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', background: '#F0F0F0', borderRadius: 3, padding: '15px 20px' }}>
            <Box>
              Total Kuantitas Material : <b>{calculateMaterialQty()}</b>
            </Box>
          </Box>
        </Grid>
        <Grid item xs={12}>
          {rkhMaterialItems?.length > 0 && rkhMaterialItems?.map((row, index) => {
            return (
              <Grid key={index} container spacing={3} className={'mb-2 mt-2'}>
                <Grid item xs={12}>
                  <Card>
                    <CardContent>
                      <Grid container spacing={3}>
                        <Grid item xs={5}>
                          <div>Material</div>
                          <div>{row?.rawMaterial?.name}</div>
                        </Grid>
                        <Grid item xs={5}>
                          <div>Kuantitas</div>
                          <div>{row?.qty || '-'}</div>
                        </Grid>
                        {/* <Grid item xs={3}>
                          <div>Biaya Material</div>
                          <div>{rupiah.format(row?.cost || 0)}</div>
                        </Grid>
                        <Grid item xs={3}>
                          <div>Total biaya</div>
                          <div>{rupiah.format(toNumber((row.cost && row.qty) && (row?.cost * row?.qty)))}</div>
                        </Grid> */}
                        <Grid item xs={2}>
                          <div className="flex">
                            <div className={'flex-grow'} />
                            <IconButton onClick={() => {
                              const newMaterial = rkhMaterialItems.filter((x, ind) => ind !== index)
                              setRkhMaterialItems(newMaterial)
                            }}>
                              <DeleteOutlineOutlinedIcon />
                            </IconButton>
                          </div>
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            )
          })}
        </Grid>
      </Grid>
    </div>
  )
}

export default RkhMaterial