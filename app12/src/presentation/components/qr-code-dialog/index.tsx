import React from 'react'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import CloseIcon from '@mui/icons-material/Close'
import QrCode2Icon from '@mui/icons-material/QrCode2'
import BadgeIcon from '@mui/icons-material/Badge'
import DownloadIcon from '@mui/icons-material/Download'
import CircularProgress from '@mui/material/CircularProgress'
import * as Config from '@root/Config'
import axios from 'axios'
import Cookies from 'js-cookie'

interface QRCodeDialogProps {
  open: boolean
  onClose: () => void
  qrUrl?: string
  code?: string
  name?: string
  tphId?: string
}

const QRCodeDialog: React.FC<QRCodeDialogProps> = ({ open, onClose, code, name, tphId }) => {
  const [printingCard, setPrintingCard] = React.useState(false)
  const [cardPreviewUrl, setCardPreviewUrl] = React.useState<string | null>(null)
  const [cardLoading, setCardLoading] = React.useState(false)
  const proxyUrl = tphId
    ? `${Config.ROOT_DOMAIN}/api/eplant-server/web/v0/tphs/${tphId}/qr-download`
    : null

  React.useEffect(() => {
    if (!open || !tphId) { setCardPreviewUrl(null); return }
    setCardLoading(true)
    const token = Cookies.get('idToken')
    axios.get(
      `${Config.ROOT_DOMAIN}/api/eplant-server/web/v0/tphs/${tphId}/preview-card`,
      { headers: { Authorization: `${token}` }, responseType: 'blob' }
    ).then(res => {
      setCardPreviewUrl(URL.createObjectURL(new Blob([res.data], { type: 'image/png' })))
    }).catch(() => setCardPreviewUrl(null))
      .finally(() => setCardLoading(false))
  }, [open, tphId])

  const handlePrint = () => {
    if (!proxyUrl) return
    const win = window.open('', '_blank')
    if (!win) return
    win.document.write(`
      <html><head><title>QR Code - ${code}</title>
      <style>body{margin:0;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;font-family:sans-serif;}img{max-width:300px;}p{margin:8px 0;}</style>
      </head><body>
      <p><b>${name}</b></p><p>${code}</p>
      <img src="${proxyUrl}" onload="window.print();window.close()" />
      </body></html>
    `)
    win.document.close()
  }

  const handlePrintCard = async () => {
    if (!tphId) return
    setPrintingCard(true)
    try {
      const token = Cookies.get('idToken')
      const res = await axios.post(
        `${Config.ROOT_DOMAIN}/api/eplant-server/web/v0/tphs/${tphId}/print-card`,
        {},
        { headers: { Authorization: `${token}` }, responseType: 'blob' }
      )
      const blob = new Blob([res.data], { type: 'image/png' })
      const url = URL.createObjectURL(blob)
      const win = window.open('', '_blank')
      if (!win) return
      win.document.write(`
        <html><head><title>Card TPH - ${code}</title>
        <style>body{margin:0;display:flex;align-items:center;justify-content:center;height:100vh;background:#f0f0f0;}img{max-width:680px;box-shadow:0 2px 8px rgba(0,0,0,0.2);}</style>
        </head><body>
        <img src="${url}" onload="window.print()" />
        </body></html>
      `)
      win.document.close()
    } catch (err) {
      alert('Gagal mencetak card')
    } finally {
      setPrintingCard(false)
    }
  }

  const handleDownloadCard = async () => {
    if (!tphId) return
    setPrintingCard(true)
    try {
      const token = Cookies.get('idToken')
      const res = await axios.post(
        `${Config.ROOT_DOMAIN}/api/eplant-server/web/v0/tphs/${tphId}/print-card?format=jpg`,
        {},
        { headers: { Authorization: `${token}` }, responseType: 'blob' }
      )
      const blob = new Blob([res.data], { type: 'image/jpeg' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `card-${code?.replace(/\//g, '-')}.jpg`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    } catch (err) {
      alert('Gagal download card')
    } finally {
      setPrintingCard(false)
    }
  }

  const handleDownload = () => {
    if (!proxyUrl) return
    const link = document.createElement('a')
    link.href = proxyUrl
    link.download = `QR-${code || 'TPH'}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <QrCode2Icon />
          <Typography variant="h6">QR Code TPH</Typography>
        </Box>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Box sx={{ textAlign: 'center', py: 2 }}>
          {tphId ? (
            <>
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle1" fontWeight="bold">{name}</Typography>
                <Typography variant="body2" color="text.secondary">Kode: {code}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 2, bgcolor: '#f5f5f5', borderRadius: 2, minHeight: 200, alignItems: 'center' }}>
                {cardLoading ? (
                  <CircularProgress />
                ) : cardPreviewUrl ? (
                  <img src={cardPreviewUrl} alt={`Card TPH ${code}`} style={{ maxWidth: '100%', height: 'auto', borderRadius: 4 }} />
                ) : (
                  <Typography color="text.secondary">Gagal memuat preview kartu</Typography>
                )}
              </Box>
            </>
          ) : (
            <Box sx={{ py: 4 }}>
              <QrCode2Icon sx={{ fontSize: 80, color: 'text.disabled', mb: 2 }} />
              <Typography color="text.secondary">QR Code belum tersedia untuk TPH ini</Typography>
            </Box>
          )}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} variant="outlined">Tutup</Button>
        {proxyUrl && (
          <Button onClick={handlePrint} variant="outlined">Print QR</Button>
        )}
        {tphId && (
          <Button
            onClick={handlePrintCard}
            variant="contained"
            color="success"
            startIcon={printingCard ? <CircularProgress size={16} color="inherit" /> : <BadgeIcon />}
            disabled={printingCard}
          >
            Cetak
          </Button>
        )}
        {tphId && (
          <Button
            onClick={handleDownloadCard}
            variant="contained"
            startIcon={printingCard ? <CircularProgress size={16} color="inherit" /> : <DownloadIcon />}
            disabled={printingCard}
          >
            Card
          </Button>
        )}
        {proxyUrl && (
          <Button onClick={handleDownload} variant="contained" startIcon={<DownloadIcon />}>QR</Button>
        )}
      </DialogActions>
    </Dialog>
  )
}

export default QRCodeDialog
