import React, { useState, useEffect } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import { Box, Card, CardContent, Typography, Grid, CircularProgress, TextField, IconButton } from '@mui/material'
import { LocalizationProvider, DatePicker } from '@mui/lab'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import SelectBox from '@app/presentation/components/select-box'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import { useAccessValue } from '@domain/utils/hooks/access'
import Access from '@domain/utils/accesses'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import router from 'next/router'
import routes from '@presentation/Routes'


const ProduksiDashboardScreen: React.FC<ComponentProps> = (props) => {
  const [organizationId, setOrganizationId] = useState('')
  const [divisionId, setDivisionId] = useState('')
  const [startDate, setStartDate] = useState<Date | null>(new Date())
  const [loading, setLoading] = useState(false)

  const organizationOptions = useOrganizationOptions({})
  const divisionOptions = useDivisionOptions({ organization: organizationId })
  
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const hasAccess = useAccessValue(roleModules, Access.REPORT_BJR_PER_BLOCK)

  useEffect(() => {
    if (hasAccess && organizationOptions.length > 0) {
      if (!organizationId && organizationOptions.length > 0) {
        setOrganizationId(organizationOptions[0].value)
      }
    }
  }, [hasAccess, organizationOptions])
  
  useEffect(() => {
    if (hasAccess && organizationId) {
      fetchProduksiDashboard()
    }
  }, [organizationId, divisionId, startDate, hasAccess])

  const fetchProduksiDashboard = async () => {
    if (!organizationId || !hasAccess) return
    
    setLoading(true)
    try {
      const response = await props?.dispatch?.ePlantation?.dashboard?.getProduksiDashboard({
        organizationId,
        divisionId: divisionId || '',
        year: startDate?.getFullYear()?.toString() || new Date().getFullYear().toString(),
        options: {
          headers: {
            'Authorization': `Bearer ${props?.db?.user?.currentUser?.data?.token}`
          }
        }
      })
    } catch (err) {
      console.error('Error fetching Produksi Dashboard:', err)
    } finally {
      setLoading(false)
    }
  }

  const produksiDashboardData = props?.db?.ePlantation?.dashboard?.produksiDashboard?.data
  const displayData = produksiDashboardData
  const isLoading = loading || props?.db?.ePlantation?.dashboard?.produksiDashboard?.loading

  if (!hasAccess) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h6" color="error">
          Anda tidak memiliki akses untuk melihat dashboard Produksi
        </Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton 
          onClick={() => router.push(routes.dashboard)}
          sx={{ mr: 2 }}
        >
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          Dashboard Produksi
        </Typography>
      </Box>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={3}>
              <SelectBox
                id="organizationId"
                name="organizationId"
                value={organizationId}
                onChange={(e) => {
                  setOrganizationId(e.target.value as string)
                  setDivisionId('')
                }}
                label="Organisasi"
                options={organizationOptions}
                placeholder="Pilih Organisasi"
              />
            </Grid>
            
            <Grid item xs={12} md={3}>
              <SelectBox
                id="divisionId"
                name="divisionId"
                value={divisionId}
                onChange={(e) => setDivisionId(e.target.value as string)}
                label="Divisi"
                options={divisionOptions}
                placeholder="Pilih Divisi"
                disabled={!organizationId}
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Tahun"
                  value={startDate}
                  onChange={setStartDate}
                  renderInput={(params) => (
                    <TextField {...params} fullWidth size="small" />
                  )}
                />
              </LocalizationProvider>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {isLoading ? (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Produksi Bulanan
                </Typography>
                {displayData?.find((item: any) => item.slug === 'produksi-monthly')?.data?.iframe ? (
                  <Box sx={{ height: 400, width: '100%' }}>
                    <iframe
                      src={displayData.find((item: any) => item.slug === 'produksi-monthly').data.iframe}
                      width="100%"
                      height="100%"
                      frameBorder="0"
                      style={{ border: 'none' }}
                    />
                  </Box>
                ) : (
                  <Box sx={{ p: 2, textAlign: 'center' }}>
                    <Typography color="textSecondary">
                      {organizationId ? 'Data Produksi Bulanan tidak tersedia untuk filter yang dipilih' : 'Silakan pilih organisasi untuk melihat data Produksi Bulanan'}
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Produksi Tahunan
                </Typography>
                {displayData?.find((item: any) => item.slug === 'produksi-yearly')?.data?.iframe ? (
                  <Box sx={{ height: 400, width: '100%' }}>
                    <iframe
                      src={displayData.find((item: any) => item.slug === 'produksi-yearly').data.iframe}
                      width="100%"
                      height="100%"
                      frameBorder="0"
                      style={{ border: 'none' }}
                    />
                  </Box>
                ) : (
                  <Box sx={{ p: 2, textAlign: 'center' }}>
                    <Typography color="textSecondary">
                      {organizationId ? 'Data Produksi Tahunan tidak tersedia untuk filter yang dipilih' : 'Silakan pilih organisasi untuk melihat data Produksi Tahunan'}
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  )
}

export default ProduksiDashboardScreen