import { RkhTakeCareFormData } from "@app/model/RkhTakeCare"
import { TextField, Grid, InputAdornment } from "@mui/material";
import { FormikProps } from 'formik'
import React, { useEffect } from 'react'
import SelectBox from "@app/presentation/components/select-box";
import { useBlockOptions } from '@domain/redux/e-plantation/block/hook'
import { useSubActivityByNormBaseSubActivityOptions } from '@domain/redux/e-plantation/rkh/hook'
import { useBlockListByOptions } from "@domain/redux/e-plantation/rkhTakeCare/hook";
import { ComponentProps } from "@app/model/ComponentProps";
import isNaN from "lodash/isNaN";
import toNumber from "lodash/toNumber";
import isNull from "lodash/isNull";
import { makeStyles } from '@mui/styles'
import { Theme } from '@mui/material/styles'
import CircularProgress from "@mui/material/CircularProgress";
import { useSelector } from "react-redux";
import { RootState } from "@domain/redux/store";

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
    },
    "& .MuiOutlinedInput-notchedOutline": {
      border: 'none'
    },
    // backgroundColor: '#E5E5E5'
  },
}));

const RkhTakeCare: React.FC<{ formik: FormikProps<RkhTakeCareFormData> } & { isEdit?: boolean } & ComponentProps> = ({ formik, ...props }) => {
  const q = props.router.query as { divisionId: string, rkhId: string }
  const { values, errors, setFieldValue, ...formikProps } = formik
  const classes = useStyles();
  const dataList = props.db.ePlantation.block.blocksList.data
  const dataRkhDetail = props.db.ePlantation.rkh.rkhDetail.data
  const organizationId = dataRkhDetail?.rkh?.division?.organization?.id || ''
  const yearRKH = toNumber(dataRkhDetail?.rkh?.dateRkh?.split('-')[0])
  const loadingGetDetailRKHTakeCareNorm = useSelector((state: RootState) => state.ePlantation.rkh.rkhListNormSubActivity.loading)
  const divisionId = q?.divisionId
  const blockOptions = useBlockOptions({ division: divisionId })
  const [stateblockId, setStateBlockId] = React.useState<string | undefined>('')
  const [stateSubActivityId, setStateSubActivityId] = React.useState<string | undefined>('')
  const [stateHectaresTomorrow, setStateHectaresTomorrow] = React.useState<number | undefined>(0)
  const [staterealizationToThisDay, setStaterealizationToThisDay] = React.useState<any>(0)
  const subActivitiesOptions = useSubActivityByNormBaseSubActivityOptions({ organizationId: organizationId, year: yearRKH })
  const loadingGetDetailRKHTakeCare = useSelector((state: RootState) => state.ePlantation.rkhTakeCare.getRKHTakeCareDetail.loading)
  const blockList = useBlockListByOptions({ blockId: stateblockId!, rkhId: q?.rkhId!, subActivityId: stateSubActivityId! })
  useEffect(() => {
    if (q?.rkhId && stateSubActivityId !== '' && stateblockId !== '' && stateblockId !== undefined && stateSubActivityId !== undefined) {
      props.dispatch.ePlantation.rkh.getRkhBlockList({ blockId: stateblockId, rkhId: q.rkhId, subActivityId: stateSubActivityId! })
    }
  }, [q?.rkhId, stateblockId, stateSubActivityId])

  useEffect(() => {
    if (blockList) {
      formik.setFieldValue("realizationToThisDay", blockList)
    }
  }, [blockList])


  useEffect(() => {
    // props.dispatch.ePlantation.rkh.clearStateGetRkhBlockList()
  }, [])


  return (
    <div className={'my-8'}>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <SelectBox
            required
            id={'blockId'}
            name={'blockId'}
            placeholder={"Pilih Blok"}
            label={'Blok'}
            options={blockOptions}
            value={values.blockId}
            disabled={(props.isEdit) ? true : false}
            onChange={(event) => {
              const value = event.target.value as string
              const blockArea = dataList.filter((e) => e.id === value).map((e) => e.blockArea)?.toString()
              const blockAreaToNumber = toNumber(blockArea)
              if (event.target.value !== '') {
                formikProps.setValues({
                  ...values,
                  blockId: value,
                  blockArea: blockAreaToNumber
                })
                setStateSubActivityId('')
                setStateBlockId(value)
              } else {
                formikProps.setValues({
                  ...values,
                  blockId: '',
                  blockArea: ''
                })
                setStateBlockId('')
                setStateSubActivityId('')
              }
            }}
            onBlur={formikProps.handleBlur}
            className={(((props.isEdit) ? `${classes.customDisable}` : ''))}
            error={formikProps.touched.blockId && Boolean(errors.blockId)}
            helperText={formikProps.touched.blockId && errors.blockId}
            fullWidth
            endAdornment={
              <InputAdornment position="end" style={{ backgroundColor: '#E5E5E5' }}
                sx={{
                  animationDuration: '550ms',
                }}>
                {(loadingGetDetailRKHTakeCare || loadingGetDetailRKHTakeCareNorm) ? <CircularProgress color="inherit" size={20} /> : <></>}
              </InputAdornment>
            }
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <SelectBox
            required
            id={'subActivityId'}
            placeholder={"Pilih Sub Aktivitas"}
            name={'subActivityId'}
            label={'Sub Aktivitas'}
            disabled={(props.isEdit) ? true : false}
            // @ts-ignore
            options={subActivitiesOptions}
            value={values.subActivityId}
            onChange={(event) => {
              const val = event.target.value as string
              setStateSubActivityId(val)
              const realizationToThisDayData = blockList
              const realizationThisDay = !realizationToThisDayData ? 0 : realizationToThisDayData
              const hkPerHa = subActivitiesOptions && subActivitiesOptions.filter((row, index) => (row.id === val))?.map((row) => row.qty)?.toString()
              const tempTotalHk = (isNaN(values.hectaresTomorrow) ? 0 : parseFloat(values.hectaresTomorrow)) * parseFloat(hkPerHa)
              const parseTempTotalHk = isNaN(tempTotalHk) ? 0 : toNumber(tempTotalHk)
              const totalHa = isNaN(values.hectaresTomorrow) ? (0 + toNumber(realizationThisDay)) : (isNaN(values.hectaresTomorrow) ? 0 : values.hectaresTomorrow) + toNumber(realizationThisDay)
              formikProps.setValues({
                ...values,
                subActivityId: val,
                realizationToThisDay: blockList,
                hkPerHa: toNumber(hkPerHa),
                totalPlanHk: parseTempTotalHk,
                totalPlanHectare: isNaN(totalHa) ? 0 : totalHa,
              })
            }}
            onBlur={formikProps.handleBlur}
            error={formikProps.touched.subActivityId && Boolean(errors.subActivityId)}
            className={(((props.isEdit) ? `${classes.customDisable}` : ''))}
            endAdornment={
              <InputAdornment position="end" style={{ backgroundColor: '#E5E5E5' }}
                sx={{
                  animationDuration: '550ms',
                }}>
                {(loadingGetDetailRKHTakeCareNorm || loadingGetDetailRKHTakeCare) ? <CircularProgress color="inherit" size={20} /> : <></>}
              </InputAdornment>
            }
            helperText={formikProps.touched.subActivityId && errors.subActivityId}
            fullWidth
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            id={'blockArea'}
            name={'blockArea'}
            label="Luas Blok"
            className={classes.customDisable}
            InputLabelProps={{ shrink: true }}
            type={'number'}
            placeholder="Contoh: 2"
            value={values.blockArea}
            onBlur={formikProps.handleBlur}
            error={formikProps.touched.blockArea && Boolean(errors.blockArea)}
            helperText={formikProps.touched.blockArea && errors.blockArea}
            fullWidth
            required
            disabled
            InputProps={{
              endAdornment: (
                <InputAdornment position="end"
                  sx={{
                    animationDuration: '550ms',
                  }}
                  style={{ backgroundColor: '#E5E5E5' }}
                >
                  {
                    loadingGetDetailRKHTakeCare ?
                      <CircularProgress color="inherit" size={20} />
                      :
                      null
                  }
                </InputAdornment>

              )
            }}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            id={'realizationToThisDay'}
            name={'realizationToThisDay'}
            label="Realisasi s.d Hari Ini"
            className={classes.customDisable}
            InputLabelProps={{ shrink: true }}
            disabled
            required
            type={'number'}
            placeholder={'Contoh: 2'}
            value={values.realizationToThisDay}
            onBlur={formikProps.handleBlur}
            error={formikProps.touched.realizationToThisDay && Boolean(errors.realizationToThisDay)}
            helperText={formikProps.touched.realizationToThisDay && errors.realizationToThisDay}
            fullWidth
            InputProps={{
              endAdornment: (
                <InputAdornment position="end"
                  sx={{
                    animationDuration: '550ms',
                  }}
                  style={{ backgroundColor: '#E5E5E5' }}
                >
                  {
                    loadingGetDetailRKHTakeCare ?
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
          <TextField
            id={'hectaresTomorrow'}
            name={'hectaresTomorrow'}
            label="Ha Esok Hari"
            InputLabelProps={{ shrink: true }}
            required
            placeholder="Contoh: 2"
            value={values.hectaresTomorrow}
            disabled={loadingGetDetailRKHTakeCare}
            type={'number'}
            onChange={(event) => {
              const value = parseFloat(event.target.value)
              const haTomorrowsToNum = value
              const totalPlanHectare2 = isNaN(toNumber(values.realizationToThisDay)) ? 0 + (isNaN(haTomorrowsToNum) ? 0 : haTomorrowsToNum) : (isNull((toNumber(values.realizationToThisDay))) ? 0 : toNumber(values.realizationToThisDay)) + (isNaN(haTomorrowsToNum) ? 0 : haTomorrowsToNum)
              const value2 = value
              const tempHkperHaValue = values.hkPerHa
              const totalHk = (tempHkperHaValue === null ? 0 * (isNaN(haTomorrowsToNum) ? 0 : haTomorrowsToNum) : tempHkperHaValue * (isNaN(haTomorrowsToNum) ? 0 : haTomorrowsToNum))
              formikProps.setValues({
                ...values,
                hectaresTomorrow: value2,
                totalPlanHectare: toNumber(totalPlanHectare2),
                totalPlanHk: totalHk
              })
              setStateHectaresTomorrow(value2)
            }}
            onBlur={formikProps.handleBlur}
            error={formikProps.touched.hectaresTomorrow && Boolean(errors.hectaresTomorrow)}
            helperText={formikProps.touched.hectaresTomorrow && errors.hectaresTomorrow}
            fullWidth
            InputProps={{
              endAdornment: (
                <InputAdornment position="end"
                  sx={{
                    animationDuration: '550ms',
                  }}
                  style={{ backgroundColor: '#E5E5E5' }}
                >
                  {
                    loadingGetDetailRKHTakeCare ?
                      <CircularProgress color="inherit" size={20} />
                      :
                      null
                  }
                </InputAdornment>

              )
            }}
            // @ts-ignore
            onWheel={event => event.target.blur()}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            id={'totalPlanHectare'}
            name={'totalPlanHectare'}
            label="Total Ha"
            InputLabelProps={{ shrink: true }}
            required
            type={"number"}
            value={values.totalPlanHectare}
            onChange={formikProps.handleChange}
            onBlur={formikProps.handleBlur}
            error={formikProps.touched.totalPlanHectare && Boolean(errors.totalPlanHectare)}
            helperText={formikProps.touched.totalPlanHectare && errors.totalPlanHectare}
            fullWidth
            className={classes.customDisable}
            disabled
            InputProps={{
              endAdornment: (
                <InputAdornment position="end"
                  sx={{
                    animationDuration: '550ms',
                  }}
                  style={{ backgroundColor: '#E5E5E5' }}
                >
                  {
                    loadingGetDetailRKHTakeCare ?
                      <CircularProgress color="inherit" size={20} />
                      :
                      null
                  }
                </InputAdornment>

              )
            }}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            id={'hkPerHa'}
            name={'hkPerHa'}
            label="HK/Ha"
            InputLabelProps={{ shrink: true }}
            required
            value={values.hkPerHa}
            onChange={formikProps.handleChange}
            onBlur={formikProps.handleBlur}
            error={formikProps.touched.hkPerHa && Boolean(errors.hkPerHa)}
            helperText={formikProps.touched.hkPerHa && errors.hkPerHa}
            fullWidth
            className={classes.customDisable}
            disabled
            InputProps={{
              endAdornment: (
                <InputAdornment position="end"
                  sx={{
                    animationDuration: '550ms',
                  }}
                  style={{ backgroundColor: '#E5E5E5' }}
                >
                  {
                    loadingGetDetailRKHTakeCare ?
                      <CircularProgress color="inherit" size={20} />
                      :
                      null
                  }
                </InputAdornment>

              )
            }}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            id={'totalPlanHk'}
            name={'totalPlanHk'}
            label="Total HK"
            InputLabelProps={{ shrink: true }}
            required
            value={values.totalPlanHk}
            onChange={formikProps.handleChange}
            onBlur={formikProps.handleBlur}
            error={formikProps.touched.totalPlanHk && Boolean(errors.totalPlanHk)}
            helperText={formikProps.touched.totalPlanHk && errors.totalPlanHk}
            fullWidth
            className={classes.customDisable}
            disabled
            InputProps={{
              endAdornment: (
                <InputAdornment position="end"
                  sx={{
                    animationDuration: '550ms',
                  }}
                  style={{ backgroundColor: '#E5E5E5' }}
                >
                  {
                    loadingGetDetailRKHTakeCare ?
                      <CircularProgress color="inherit" size={20} />
                      :
                      null
                  }
                </InputAdornment>

              )
            }}
          />
        </Grid>
      </Grid>
    </div>
  )

}

export default RkhTakeCare
