import React, { useContext } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import {
  RKTCreateEditContext, RKTCreateEditStateContextType
} from '@presentation/screens/app/schedule/rkt/rkt/_components/create-edit/context'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import { useSubActivityOptions } from '@domain/redux/e-plantation/sub-activity/hook'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Grid from '@mui/material/Grid'
import ListItemText from '@mui/material/ListItemText'

const Summary: React.FC<ComponentProps> = props => {
  const context = useContext<RKTCreateEditStateContextType>(RKTCreateEditContext)
  const q = props.router?.query as { organizationId: string, year?: string }
  const data = context.state
  const step1data = data.step1FormData
  const organization = props.db.ePlantation.organization.organizationDetail?.data
  const divisionOptions = useDivisionOptions({ organization: organization?.id || '' })
  const division = divisionOptions.find(d => d.id === step1data.divisionId)
  const subActivitiesOptions = useSubActivityOptions()
  const subActivity = subActivitiesOptions.find(s => s.id === step1data.subActivityId)
  const year = q?.year ? new Date(q.year) : new Date()

  return (
    <Box sx={{ paddingRight: 14, paddingLeft: 14 }}>
      <Paper className={'mx-0 my-6 p-2'} elevation={0} sx={{ backgroundColor: 'rgba(240, 177, 13, 0.15)', margin: 0 }}>
        <Grid container spacing={0} mt={2}>
          <Grid item xs={12} md={3} sx={{ textAlign: 'center' }}>
            <ListItemText
              primaryTypographyProps={{ variant: 'caption' }}
              secondaryTypographyProps={{
                variant: 'subtitle2', gutterBottom: true, color: "#000"
              }}
              primary="Organisasi"
              secondary={organization?.name || "-"}
            />
          </Grid>
          <Grid item xs={12} md={3} sx={{ textAlign: 'center' }}>
            <ListItemText
              primaryTypographyProps={{ variant: 'caption' }}
              secondaryTypographyProps={{
                variant: 'subtitle2', gutterBottom: true, color: "#000"
              }}
              primary="Divisi"
              secondary={division?.displayValue || "-"}
            />
          </Grid>
          <Grid item xs={12} md={3} sx={{ textAlign: 'center' }}>
            <ListItemText
              primaryTypographyProps={{ variant: 'caption' }}
              secondaryTypographyProps={{
                variant: 'subtitle2', gutterBottom: true, color: "#000"
              }}
              primary="Tahun"
              secondary={year.getFullYear() || "-"}
            />
          </Grid>
          <Grid item xs={12} md={3} sx={{ textAlign: 'center' }}>
            <ListItemText
              primaryTypographyProps={{ variant: 'caption' }}
              secondaryTypographyProps={{
                variant: 'subtitle2', gutterBottom: true, color: "#000"
              }}
              primary="Sub Aktivitas"
              secondary={subActivity?.displayValue || "-"}
            />
          </Grid>
        </Grid>
      </Paper>
    </Box>
  )
}

export default Summary