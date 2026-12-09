import {ComponentProps} from '@app/model/ComponentProps'
import React from 'react'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import {rupiah} from '@presentation/utils/data'

const KeyValue: React.FC<{field: string, value: string | number | any}> = props => {
  return (
    <Grid container spacing={3}>
      <Grid item xs={12} md={8}>
        {props.field}
      </Grid>
      <Grid item xs={12} md={4}>
        {props.value}
      </Grid>
    </Grid>
  )
}

const CostsTab: React.FC<ComponentProps> = props => {
  const detail = props.db.ePlantation.employee.employeeDetail?.data
  const cost = detail?.costEmployee
  const unit = detail?.typeEmployee?.category === 'Panen' ? 'Kg' : 'Ha'
  return (
    <>
      <Grid container spacing={3}>
        <Grid item xs={12} md={12}>
          <Typography className={'font-semibold'} variant={'h3'}>Upah Karyawan Harian Tetap</Typography>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <KeyValue field={'Upah harian'} value={rupiah.format(cost?.wages || 0)} />
          <KeyValue field={`Kuantitas Minumum (${unit})`} value={cost?.qtyMin || '-'} />
          <KeyValue field={`Premi per (${unit})`} value={'-'} />
        </Grid>
        <Grid item xs={12} md={6} />

        <Grid item xs={12} md={12}>
          <Typography className={'font-semibold'} variant={'h3'}>Potongan Mutu Ancak</Typography>
        </Grid>

        <Grid item xs={12} md={6}>
          <KeyValue field={`Matang tidak dipanen (Rp/${unit})`} value={rupiah.format(cost?.ripeFruitNotHarvested || 0)} />
          <KeyValue field={`Buah Matahari (Rp/${unit})`} value={rupiah.format(cost?.sunFruit || 0)} />
          <KeyValue field={`Brondolan di piringan & pasar pikul (Rp/${unit})`} value={rupiah.format(cost?.looseOnThePlate || 0)} />
        </Grid>
        <Grid item xs={12} md={6}>
          <KeyValue field={`Brondolan di TPH (Rp/${unit})`} value={rupiah.format(cost?.looseOnTph || 0)} />
          <KeyValue field={`Pelepah Sengkleh (Rp/${unit})`} value={rupiah.format(cost?.brokenMidrib || 0)} />
          <KeyValue field={`Pelepan Dipiringan (Rp/${unit})`} value={rupiah.format(cost?.midribOnThePlate || 0)} />
        </Grid>

        <Grid item xs={12} md={12}>
          <Typography className={'font-semibold'} variant={'h3'}>Potongan Mutu Buah</Typography>
        </Grid>
        <Grid item xs={12} md={6}>
          <KeyValue field={`Buah Mentah (Rp/${unit})`} value={rupiah.format(cost?.rawFruit || 0)} />
          <KeyValue field={`Buah Busuk (Rp/${unit})`} value={rupiah.format(cost?.rottenFruit || 0)} />
          <KeyValue field={`Buah Lewat (Rp/${unit})`} value={rupiah.format(cost?.overripeFruit || 0)} />
        </Grid>
        <Grid item xs={12} md={6}>
          <KeyValue field={`Gagang Panjang (Rp/${unit})`} value={rupiah.format(cost?.longHandle || 0)} />
          <KeyValue field={`Brondolan tidak dikutip (Rp/${unit})`} value={rupiah.format(cost?.looseFruitNotQuoted || 0)} />
        </Grid>

      </Grid>
    </>
  )
}

export default CostsTab