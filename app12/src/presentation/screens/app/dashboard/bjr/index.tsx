import React, { useState, useEffect } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import { Box, Card, CardContent, Typography, Grid, CircularProgress, TextField, Button, IconButton } from '@mui/material'
import { LocalizationProvider, DatePicker } from '@mui/lab'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import SelectBox from '@app/presentation/components/select-box'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import { useBlockOptions } from '@domain/redux/e-plantation/block/hook'
import { useAccessValue } from '@domain/utils/hooks/access'
import Access from '@domain/utils/accesses'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import router from 'next/router'
import routes from '@presentation/Routes'

const BjrDashboardScreen: React.FC<ComponentProps> = (props) => {
  const [organizationId, setOrganizationId] = useState('')
  const [divisionId, setDivisionId] = useState('')
  const [blockId, setBlockId] = useState('')
  const [startDate, setStartDate] = useState<Date | null>(new Date())
  const [endDate, setEndDate] = useState<Date | null>(new Date())
  const [loading, setLoading] = useState(false)


  const organizationOptions = useOrganizationOptions({})
  const divisionOptions = useDivisionOptions({ organization: organizationId })
  const blockOptions = useBlockOptions({ organization: organizationId, division: divisionId })
  
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const hasAccess = useAccessValue(roleModules, Access.REPORT_BJR_PER_BLOCK)



  // Initial load saat component mount
  useEffect(() => {
    if (hasAccess && organizationOptions.length > 0) {
      // Set default organization jika ada
      if (!organizationId && organizationOptions.length > 0) {
        setOrganizationId(organizationOptions[0].value)
      }
    }
  }, [hasAccess, organizationOptions])
  
  // Load data ketika filter berubah
  useEffect(() => {
    console.log('useEffect triggered, organizationId:', organizationId)
    if (hasAccess && organizationId) {
      console.log('Calling fetchBjrDashboard')
      fetchBjrDashboard()
    } else {
      console.log('organizationId is empty or no access, not calling functions')
    }
  }, [organizationId, divisionId, startDate, hasAccess])

  // Fetch BJR Dashboard menggunakan bjrDashboard endpoint
  const fetchBjrDashboard = async () => {
    console.log('=== fetchBjrDashboard START ===')
    console.log('organizationId:', organizationId)
    console.log('divisionId:', divisionId)
    console.log('hasAccess:', hasAccess)
    
    if (!organizationId) {
      console.log('❌ organizationId is empty, returning')
      return
    }
    
    if (!hasAccess) {
      console.log('❌ No access, returning')
      return
    }
    
    setLoading(true)
    try {
      const params = {
        organizationId,
        divisionId: divisionId || '',
        year: startDate?.getFullYear()?.toString() || new Date().getFullYear().toString(),
        options: {
          headers: {
            'Authorization': `Bearer ${props?.db?.user?.currentUser?.data?.token}`
          }
        }
      }
      
      console.log('📤 Calling getBjrDashboard with params:', JSON.stringify(params, null, 2))
      
      // Use getBjrDashboard endpoint for BJR specific dashboard
      const response = await props?.dispatch?.ePlantation?.dashboard?.getBjrDashboard({
        organizationId,
        divisionId: divisionId || '',
        year: startDate?.getFullYear()?.toString() || new Date().getFullYear().toString(),
        options: {
          headers: {
            'Authorization': `Bearer ${props?.db?.user?.currentUser?.data?.token}`
          }
        }
      })
      
      console.log('📥 BJR Dashboard Response:', response)
      
      console.log('📥 BJR Dashboard Response:', response)
      
    } catch (err) {
      console.error('❌ Error fetching BJR Dashboard:', err)
    } finally {
      setLoading(false)
      console.log('=== fetchBjrDashboard END ===')
    }
  }



  const bjrDashboardData = props?.db?.ePlantation?.dashboard?.bjrDashboard?.data
  
  // Debug Redux state
  console.log('🔍 BJR Dashboard Redux State:', {
    bjrDashboard: props?.db?.ePlantation?.dashboard?.bjrDashboard,
    bjrDashboardData
  })
  
  // Use bjrDashboard data for BJR specific dashboard
  const displayData = bjrDashboardData
  const isLoading = loading || props?.db?.ePlantation?.dashboard?.bjrDashboard?.loading

  if (!hasAccess) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h6" color="error">
          Anda tidak memiliki akses untuk melihat dashboard BJR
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
          Dashboard BJR (Berat Janjang Rata-rata)
        </Typography>
      </Box>

      {/* Filter Section */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={2.4}>
              <SelectBox
                id="organizationId"
                name="organizationId"
                value={organizationId}
                onChange={(e) => {
                  setOrganizationId(e.target.value as string)
                  setDivisionId('')
                  setBlockId('')
                }}
                label="Organisasi"
                options={organizationOptions}
                placeholder="Pilih Organisasi"
              />
            </Grid>
            
            <Grid item xs={12} md={2.4}>
              <SelectBox
                id="divisionId"
                name="divisionId"
                value={divisionId}
                onChange={(e) => {
                  setDivisionId(e.target.value as string)
                  setBlockId('')
                }}
                label="Divisi"
                options={divisionOptions}
                placeholder="Pilih Divisi"
                disabled={!organizationId}
              />
            </Grid>

            <Grid item xs={12} md={2.4}>
              <SelectBox
                id="blockId"
                name="blockId"
                value={blockId}
                onChange={(e) => setBlockId(e.target.value as string)}
                label="Blok"
                options={blockOptions}
                placeholder="Pilih Blok"
                disabled={!divisionId}
              />
            </Grid>

            <Grid item xs={12} md={2.4}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Tanggal Mulai"
                  value={startDate}
                  onChange={setStartDate}
                  renderInput={(params) => (
                    <TextField {...params} fullWidth size="small" />
                  )}
                />
              </LocalizationProvider>
            </Grid>

            <Grid item xs={12} md={2.4}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Tanggal Akhir"
                  value={endDate}
                  onChange={setEndDate}
                  renderInput={(params) => (
                    <TextField {...params} fullWidth size="small" />
                  )}
                />
              </LocalizationProvider>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Dashboard Content */}
      {isLoading ? (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {/* BJR Bulanan */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  BJR Bulanan
                </Typography>
                {displayData?.find((item: any) => item.slug === 'bjr-monthly')?.data?.iframe ? (
                  <Box sx={{ height: 400, width: '100%' }}>
                    <iframe
                      src={displayData.find((item: any) => item.slug === 'bjr-monthly').data.iframe}
                      width="100%"
                      height="100%"
                      frameBorder="0"
                      style={{ border: 'none' }}
                    />
                  </Box>
                ) : (
                  <Box sx={{ p: 2, textAlign: 'center' }}>
                    <Typography color="textSecondary">
                      {organizationId ? 'Data BJR Bulanan tidak tersedia untuk filter yang dipilih' : 'Silakan pilih organisasi untuk melihat data BJR Bulanan'}
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* BJR Tahunan */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  BJR Tahunan
                </Typography>
                {displayData?.find((item: any) => item.slug === 'bjr-yearly')?.data?.iframe ? (
                  <Box sx={{ height: 400, width: '100%' }}>
                    <iframe
                      src={displayData.find((item: any) => item.slug === 'bjr-yearly').data.iframe}
                      width="100%"
                      height="100%"
                      frameBorder="0"
                      style={{ border: 'none' }}
                    />
                  </Box>
                ) : (
                  <Box sx={{ p: 2, textAlign: 'center' }}>
                    <Typography color="textSecondary">
                      {organizationId ? 'Data BJR Tahunan tidak tersedia untuk filter yang dipilih' : 'Silakan pilih organisasi untuk melihat data BJR Tahunan'}
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
          
          {/* Jika tidak ada data BJR */}
          {!displayData?.some((item: any) => (item.slug === 'bjr-monthly' || item.slug === 'bjr-yearly') && item.data?.iframe) && (
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography color="textSecondary" textAlign="center">
                    Data BJR tidak tersedia. Silakan pilih filter yang sesuai.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          )}
        </Grid>
      )}
    </Box>
  )
}

export default BjrDashboardScreen