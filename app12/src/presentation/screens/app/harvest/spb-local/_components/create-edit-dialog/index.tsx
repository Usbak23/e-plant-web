import React, { useEffect, useMemo, useRef, useState } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import MainDialog, { MainDialogProps } from '@app/presentation/components/main-dialog'
import TextField from '@mui/material/TextField'
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Autocomplete from '@mui/material/Autocomplete'
import CircularProgress from '@mui/material/CircularProgress'
import Alert from '@mui/material/Alert'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner'
import AddIcon from '@mui/icons-material/Add'
import { FieldArray, Form, Formik, FormikHelpers } from 'formik'
import { System } from '@domain/services/System'
import * as Yup from 'yup'
import ScanQRDialog, { ScanQRResult } from '@app/presentation/components/scan-qr-dialog'
import { Theme } from '@mui/material/styles'
import makeStyles from '@mui/styles/makeStyles'

const useStyles = makeStyles((theme: Theme) => ({
  customDisable: {
    "& .MuiOutlinedInput-root": { color: '#515151', background: "#E5E5E5" },
    "& .MuiInputBase-input.Mui-disabled": { "-webkit-text-fill-color": "rgba(0, 0, 0, 0.38)", color: '#515151', background: "#E5E5E5", borderRadius: 'inherit' },
    "& .MuiFormLabel-root.Mui-disabled": { color: "#24272B" },
    "& .MuiSvgIcon-root": { display: "none !important" },
    "& .MuiOutlinedInput-notchedOutline": { border: 'none' }
  },
  scroolbar: { overflowY: 'auto', overscrollBehaviorY: 'auto' },
  labelBlack: {
    "& .MuiInputLabel-root": { color: "#24272B !important" },
    "& .MuiFormLabel-root": { color: "#24272B !important" },
  }
}))

interface SpbLocalItem {
  tphId: string
  blockId: string
  blockCode: string
  tphName: string
  plantingYear: string
  janjang: number | ''
  sisaJanjang: number
  bpbksDate: string
}

interface SpbLocalFormData {
  gardenTonnageId: string
  items: SpbLocalItem[]
}

// 'YYYY-MM-DD' -> 'DD/MM'
const toShortDate = (date?: string) => (date ? `${date.slice(8, 10)}/${date.slice(5, 7)}` : '')

// 'YYYY-MM-DD' one month earlier, formatted with local date parts
const oneMonthBefore = (date: string) => {
  const d = new Date(`${date}T00:00:00`)
  d.setMonth(d.getMonth() - 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

interface MonitoringTphOption {
  tphId: string
  blockId: string
  blockCode: string
  tphName: string
  plantingYear: string
  sisaJanjang: number
  date: string
}

export interface CreateEditSpbLocalDialogProps extends ComponentProps {
  openCloseState: MainDialogProps['openCloseState']
  callback?: () => void
  initEditValue?: any
}

const CreateEditSpbLocalDialog: React.FC<CreateEditSpbLocalDialogProps> = ({ initEditValue, db, router, dispatch, ...props }) => {
  const classes = useStyles()
  const query = router.query as { divisionId: string; date: string }
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [scanQROpen, setScanQROpen] = useState(false)
  const [gardenTonnageOptions, setGardenTonnageOptions] = useState<any[]>([])
  const [gardenTonnageLoading, setGardenTonnageLoading] = useState(false)
  const [monitoringTphData, setMonitoringTphData] = useState<MonitoringTphOption[]>([])
  const [tphPickerOpen, setTphPickerOpen] = useState(false)
  const [selectedTph, setSelectedTph] = useState<MonitoringTphOption | null>(null)

  const isEdit = Boolean(initEditValue)
  const isCompleted = isEdit &&
    initEditValue?.gardenTonnage?.status !== 'draft' && (
      initEditValue?.gardenTonnage?.status === 'submitted' ||
      Number(initEditValue?.gardenTonnage?.grossWeight) > 0
    )
  const title = isEdit ? 'Ubah SPB Local' : 'Tambah SPB Local'

  const detailDivision = db.ePlantation.division.divisionDetail.data

  const initialValue: SpbLocalFormData = useMemo(() => ({
    gardenTonnageId: initEditValue?.gardenTonnage?.id || initEditValue?.gardenTonnageId || '',
    items: initEditValue?.items?.map((item: any) => ({
      tphId: item.tph?.id || item.tphId || '',
      blockId: item.block?.id || item.blockId || '',
      blockCode: item.block?.code || item.blockCode || '',
      tphName: item.tph?.name || item.tph?.code || item.tphName || '',
      plantingYear: item.block?.plantingYear ? (typeof item.block.plantingYear === 'string' ? item.block.plantingYear : JSON.stringify(item.block.plantingYear)) : item.plantingYear || '',
      janjang: item.janjang || 0,
      sisaJanjang: (item.janjang || 0),
      bpbksDate: item.bpbksDate || initEditValue?.date || '',
    })) || [],
  }), [initEditValue])

  const [selectedGardenTonnage, setSelectedGardenTonnage] = useState<any>(null)

  // Set selected gardenTonnage for edit mode
  useEffect(() => {
    if (isEdit && initEditValue?.gardenTonnage && gardenTonnageOptions.length > 0) {
      const found = gardenTonnageOptions.find((opt: any) => opt.id === initEditValue.gardenTonnage.id)
      setSelectedGardenTonnage(found || initEditValue.gardenTonnage)
    }
  }, [isEdit, initEditValue, gardenTonnageOptions])

  const validationSchema = Yup.object({
    gardenTonnageId: Yup.string().required('Tonase Kebun wajib dipilih'),
    items: Yup.array().min(1, 'Minimal 1 item TPH').of(
      Yup.object().shape({
        janjang: Yup.number()
          .typeError('Jumlah Janjang wajib diisi')
          .moreThan(0, 'Jumlah Janjang harus lebih dari 0')
          .required('Jumlah Janjang wajib diisi')
          .test('max-sisa', 'Jumlah Janjang tidak boleh melebihi Sisa Janjang', function (value) {
            return (value || 0) <= this.parent.sisaJanjang
          }),
      })
    ),
  })

  // Load garden tonnage draft options
  useEffect(() => {
    if (props.openCloseState[0] && detailDivision?.organization?.id && query.date) {
      setGardenTonnageLoading(true)
      System.instance.ePlantation.gardenTonnage.getDraftOptions({
        organizationId: detailDivision.organization.id,
        date: query.date,
      }).then((res: any) => {
        const options = res?.data?.response || res?.data?.data || []
        setGardenTonnageOptions(Array.isArray(options) ? options : [])
      }).catch(() => setGardenTonnageOptions([]))
        .finally(() => setGardenTonnageLoading(false))
    }
  }, [props.openCloseState[0], detailDivision?.organization?.id, query.date])

  // Load monitoring TPH data
  useEffect(() => {
    if (props.openCloseState[0] && query.divisionId && query.date) {
      // Remaining janjang from the last month up to the SPB date, so fruit across a month
      // boundary (e.g. truck loaded on the 31st and the 1st) can still be picked
      System.instance.ePlantation.monitoringTph.list({
        divisionId: query.divisionId,
        dateFrom: oneMonthBefore(query.date),
        dateTo: query.date,
        limit: 9999,
      }).then((res: any) => {
        const list = res?.data?.response?.docs || res?.data?.response || res?.data?.data || []
        const mapped: MonitoringTphOption[] = (Array.isArray(list) ? list : []).map((item: any) => ({
          tphId: item.tph?.id || item.tphId || item.id || '',
          blockId: item.block?.id || item.blockId || '',
          blockCode: item.block?.code || item.blockCode || '',
          tphName: item.tph?.name || item.tph?.code || item.tphName || '',
          plantingYear: item.plantingYear || '',
          sisaJanjang: item.sisaJanjang ?? item.remainingJanjang ?? 0,
          date: item.date || '',
        }))
        setMonitoringTphData(mapped)
      }).catch(() => setMonitoringTphData([]))
    }
  }, [props.openCloseState[0], query.divisionId, query.date])

  const handleSubmit = async (values: SpbLocalFormData, actions: FormikHelpers<SpbLocalFormData>) => {
    try {
      if (isCompleted) {
        alert('SPB Local pada kendaraan ini tidak dapat diubah karena Tonase Kebun sudah dilengkapi')
        return
      }
      const payload = {
        gardenTonnageId: values.gardenTonnageId,
        divisionId: query.divisionId,
        date: query.date,
        items: values.items.map((item) => ({
          tphId: item.tphId,
          blockId: item.blockId,
          plantingYear: item.plantingYear,
          janjang: Number(item.janjang),
          bpbksDate: item.bpbksDate,
        })),
      }
      if (isEdit) {
        await System.instance.ePlantation.spbLocal.update({ ...payload, id: initEditValue.id })
      } else {
        await System.instance.ePlantation.spbLocal.create(payload)
      }
      props.openCloseState[1](false)
      actions.resetForm()
      if (props.callback) props.callback()
    } catch (e) {
      console.error(e)
    } finally {
      actions.setSubmitting(false)
    }
  }

  const handleAddFromTphPicker = (tph: MonitoringTphOption, push: (obj: any) => void) => {
    push({
      tphId: tph.tphId,
      blockId: tph.blockId,
      blockCode: tph.blockCode,
      tphName: tph.tphName,
      plantingYear: tph.plantingYear,
      janjang: tph.sisaJanjang,
      sisaJanjang: tph.sisaJanjang,
      bpbksDate: tph.date,
    })
    setSelectedTph(null)
    setTphPickerOpen(false)
  }

  return (
    <Formik
      initialValues={initialValue}
      onSubmit={handleSubmit}
      validationSchema={validationSchema}
      enableReinitialize
    >
      {({ values, errors, touched, setFieldValue, handleChange, handleBlur, isSubmitting, resetForm }) => (
        <MainDialog
          openCloseState={props.openCloseState}
          title={title}
          submitButtonLabel={title}
          buttonRef={buttonRef}
          maxWidth="sm"
          closeButtonProps={{ onClick: () => { props.openCloseState[1](false); resetForm() } }}
          submitButtonProps={{
            disabled: isSubmitting || isCompleted,
            startIcon: isSubmitting ? <CircularProgress size={20} /> : undefined,
          }}
        >
          <Form noValidate className={classes.scroolbar}>
            {isCompleted && (
              <Box mb={2}>
                <Alert severity="warning">
                  SPB Local pada kendaraan ini tidak dapat diubah karena Tonase Kebun sudah dilengkapi.
                </Alert>
              </Box>
            )}
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Organisasi"
                  value={detailDivision?.organization?.name || ''}
                  disabled
                  className={`${classes.customDisable} ${classes.labelBlack}`}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Divisi"
                  value={detailDivision?.name || ''}
                  disabled
                  className={`${classes.customDisable} ${classes.labelBlack}`}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Tanggal *"
                  value={query.date || ''}
                  disabled
                  className={`${classes.customDisable} ${classes.labelBlack}`}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>

              {/* Garden Tonnage Autocomplete */}
              <Grid item xs={12} md={6}>
                <Autocomplete
                  options={gardenTonnageOptions}
                  loading={gardenTonnageLoading}
                  getOptionLabel={(opt: any) => {
                    const label = opt.poNumber && opt.item ? `${opt.poNumber} - ${opt.item.serialNumber || opt.item.name}` : opt.poNumber || ''
                    // Draft carried over from an earlier day (truck staying overnight)
                    const isCarriedOver = opt.date && query.date && String(opt.date).slice(0, 10) < query.date
                    return isCarriedOver ? `${label} — draft sejak ${toShortDate(String(opt.date))}` : label
                  }}
                  isOptionEqualToValue={(opt: any, val: any) => opt.id === val?.id}
                  value={selectedGardenTonnage || gardenTonnageOptions.find((o: any) => o.id === values.gardenTonnageId) || null}
                  onChange={(_, newVal: any) => { setFieldValue('gardenTonnageId', newVal?.id || ''); setSelectedGardenTonnage(newVal) }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Kendaraan (Tonase Kebun) *"
                      required
                      placeholder="Pilih Tonase Kebun"
                      className={classes.labelBlack}
                      InputLabelProps={{ shrink: true }}
                      error={touched.gardenTonnageId && Boolean(errors.gardenTonnageId)}
                      helperText={touched.gardenTonnageId && errors.gardenTonnageId}
                      InputProps={{
                        ...params.InputProps,
                        endAdornment: (
                          <>
                            {gardenTonnageLoading ? <CircularProgress size={20} /> : null}
                            {params.InputProps.endAdornment}
                          </>
                        ),
                      }}
                    />
                  )}
                />
              </Grid>

              {/* Items FieldArray */}
              <Grid item xs={12}>
                <FieldArray name="items">
                  {({ push, remove }) => (
                    <>
                      {/* Action buttons */}
                      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                        <Button
                          variant="outlined"
                          startIcon={<AddIcon />}
                          onClick={() => setTphPickerOpen(true)}
                        >
                          Tambah
                        </Button>
                        <Button
                          variant="outlined"
                          startIcon={<QrCodeScannerIcon />}
                          onClick={() => setScanQROpen(true)}
                        >
                          Scan
                        </Button>
                      </Box>

                      {/* TPH Picker inline */}
                      {tphPickerOpen && (
                        <Box sx={{ mb: 2 }}>
                          <Autocomplete
                            open
                            options={monitoringTphData}
                            getOptionLabel={(opt) => `${opt.blockCode} - ${opt.tphName} (Sisa: ${opt.sisaJanjang})`}
                            value={selectedTph}
                            onChange={(_, newVal) => {
                              if (newVal) handleAddFromTphPicker(newVal, push)
                            }}
                            onClose={() => setTphPickerOpen(false)}
                            renderInput={(params) => (
                              <TextField {...params} label="Pilih TPH" placeholder="Cari blok/TPH..." autoFocus InputLabelProps={{ shrink: true }} />
                            )}
                          />
                        </Box>
                      )}

                      {/* ScanQR Dialog */}
                      <ScanQRDialog
                        openCloseState={[scanQROpen, setScanQROpen]}
                        dispatch={dispatch}
                        onScanSuccess={(data: ScanQRResult) => {
                          // Oldest harvest date with remaining janjang first
                          const matchingTph = monitoringTphData
                            .filter((t) => t.tphId === data.tphId && t.sisaJanjang > 0)
                            .sort((a, b) => String(a.date).localeCompare(String(b.date)))[0]
                          push({
                            tphId: data.tphId,
                            blockId: data.blockId,
                            blockCode: data.blockCode,
                            tphName: data.tphName || data.tphCode,
                            plantingYear: data.plantingYear?.[0]?.toString() || '',
                            janjang: matchingTph?.sisaJanjang ?? 0,
                            sisaJanjang: matchingTph?.sisaJanjang ?? 0,
                            bpbksDate: matchingTph?.date ? String(matchingTph.date).slice(0, 10) : query.date,
                          })
                        }}
                      />

                      {/* Validation error for items array */}
                      {typeof errors.items === 'string' && (
                        <Box sx={{ color: 'error.main', fontSize: 12, mb: 1 }}>*{errors.items}</Box>
                      )}

                      {/* Item rows */}
                      {values.items.map((item, index) => (
                        <Box key={index} sx={{ mb: 2, p: 2, backgroundColor: '#F0F0F0', borderRadius: 2 }}>
                          <Grid container spacing={2}>
                            <Grid item xs={12} md={4}>
                              <TextField size="small" fullWidth label="Blok *" value={item.blockCode} disabled className={`${classes.customDisable} ${classes.labelBlack}`} InputLabelProps={{ shrink: true }} />
                            </Grid>
                            <Grid item xs={12} md={4}>
                              <TextField size="small" fullWidth label="Tahun Tanam *" value={(() => { try { const v = JSON.parse(item.plantingYear || '[]'); return Array.isArray(v) ? v.join(', ') : v } catch { return item.plantingYear } })()} disabled className={`${classes.customDisable} ${classes.labelBlack}`} InputLabelProps={{ shrink: true }} />
                            </Grid>
                            <Grid item xs={12} md={4}>
                              <TextField size="small" fullWidth label="TPH *" value={item.tphName} disabled className={`${classes.customDisable} ${classes.labelBlack}`} InputLabelProps={{ shrink: true }} />
                            </Grid>
                            <Grid item xs={12} md={5}>
                              <TextField
                                size="small"
                                fullWidth
                                label="Jumlah Janjang *"
                                type="number"
                                value={item.janjang}
                                name={`items.${index}.janjang`}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                className={classes.labelBlack}
                                InputLabelProps={{ shrink: true }}
                                // @ts-ignore
                                error={touched.items?.[index]?.janjang && Boolean((errors.items as any)?.[index]?.janjang)}
                                // @ts-ignore
                                helperText={touched.items?.[index]?.janjang && (errors.items as any)?.[index]?.janjang}
                                // @ts-ignore
                                onWheel={(e) => e.target.blur()}
                              />
                            </Grid>
                            <Grid item xs={12} md={5}>
                              <TextField size="small" fullWidth label="Sisa Janjang *" value={item.sisaJanjang - (Number(item.janjang) || 0)} disabled className={`${classes.customDisable} ${classes.labelBlack}`} InputLabelProps={{ shrink: true }} />
                            </Grid>
                            <Grid item xs={12} md={2} sx={{ display: 'flex', alignItems: 'center' }}>
                              <IconButton onClick={() => remove(index)} size="small" color="error">
                                <DeleteOutlineOutlinedIcon />
                              </IconButton>
                            </Grid>
                          </Grid>
                        </Box>
                      ))}
                    </>
                  )}
                </FieldArray>
              </Grid>
            </Grid>
            <button type="submit" ref={buttonRef} className="hidden">Submit</button>
          </Form>
        </MainDialog>
      )}
    </Formik>
  )
}

export default CreateEditSpbLocalDialog
