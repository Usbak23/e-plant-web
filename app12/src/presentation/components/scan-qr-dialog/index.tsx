import React, { useState, useEffect, useRef } from 'react';
import {
  TextField,
  Box,
  Typography,
  CircularProgress,
  Alert,
  Button,
  ToggleButtonGroup,
  ToggleButton
} from '@mui/material';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import KeyboardIcon from '@mui/icons-material/Keyboard';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import MainDialog, { MainDialogProps } from '@app/presentation/components/main-dialog';
import { Html5Qrcode } from 'html5-qrcode';

interface ScanQRDialogProps {
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState'];
  onScanSuccess: (data: ScanQRResult) => void;
  dispatch: any;
}

export interface ScanQRResult {
  tphId: string;
  tphCode: string;
  tphName: string;
  blockId: string;
  blockCode: string;
  plantingYear: number[];
  divisionId: string;
  divisionName: string;
  organizationId: string;
  organizationName: string;
}

const ScanQRDialog: React.FC<ScanQRDialogProps> = ({ openCloseState, onScanSuccess, dispatch }) => {
  const [open, setOpen] = openCloseState;
  const [qrCode, setQrCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [scanMode, setScanMode] = useState<'camera' | 'manual'>('camera');
  const [scanning, setScanning] = useState(false);
  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
  const qrReaderRef = useRef<HTMLDivElement>(null);

  const handleScan = async () => {
    if (!qrCode.trim()) {
      setError('QR Code tidak boleh kosong');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await dispatch.ePlantation.bpbks.scanQRBPBKS(qrCode.trim()).unwrap();
      
      // Backend response structure: { status: 200, data: { response: {...} } }
      if (result?.status === 200 && result?.data?.response) {
        onScanSuccess(result.data.response);
        setQrCode('');
        setError('');
        stopScanner();
        setOpen(false);
      } else {
        setError(result?.data?.message || 'QR Code tidak valid');
      }
    } catch (err: any) {
      // actionThunk throws JSON.stringify(response.data)
      let msg = 'Gagal memindai QR Code. Silakan coba lagi.';
      try {
        const parsed = typeof err === 'string' ? JSON.parse(err) : (err?.message ? (typeof err.message === 'string' && err.message.startsWith('{') ? JSON.parse(err.message) : err) : err);
        msg = parsed?.message || msg;
      } catch (e) {
        msg = err?.message || msg;
      }
      setError(msg);
      console.error('Scan QR error:', err);
    } finally {
      setLoading(false);
    }
  };

  const startScanner = async () => {
    try {
      setScanning(true);
      setError('');
      
      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode('qr-reader');
      }

      await html5QrCodeRef.current.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        async (decodedText) => {
          setQrCode(decodedText);
          stopScanner();
          // Auto scan after QR detected
          setLoading(true);
          try {
            const result = await dispatch.ePlantation.bpbks.scanQRBPBKS(decodedText.trim()).unwrap();
            if (result?.status === 200 && result?.data?.response) {
              onScanSuccess(result.data.response);
              setQrCode('');
              setOpen(false);
            } else {
              setError(result?.data?.message || 'QR Code tidak valid');
            }
          } catch (err: any) {
            let msg = 'QR Code tidak valid';
            try {
              const parsed = typeof err === 'string' ? JSON.parse(err) : (err?.message ? (typeof err.message === 'string' && err.message.startsWith('{') ? JSON.parse(err.message) : err) : err);
              msg = parsed?.message || msg;
            } catch (e) {
              msg = err?.message || msg;
            }
            setError(msg);
          } finally {
            setLoading(false);
          }
        },
        undefined
      );
    } catch (err) {
      console.error('Camera error:', err);
      setError('Gagal mengakses kamera. Pastikan izin kamera diaktifkan.');
      setScanning(false);
    }
  };

  const stopScanner = async () => {
    try {
      if (html5QrCodeRef.current?.isScanning) {
        await html5QrCodeRef.current.stop();
      }
      setScanning(false);
    } catch (err) {
      console.error('Stop scanner error:', err);
    }
  };

  useEffect(() => {
    if (open && scanMode === 'camera' && !scanning) {
      startScanner();
    }
    return () => {
      stopScanner();
    };
  }, [open, scanMode]);

  const handleClose = () => {
    setQrCode('');
    setError('');
    setLoading(false);
    stopScanner();
  };

  return (
    <MainDialog
      openCloseState={openCloseState}
      title="Scan QR Code TPH"
      submitButtonLabel={scanMode === 'manual' ? (loading ? 'Memindai...' : 'Scan') : undefined}
      cancelButtonLabel="Batal"
      submitButtonProps={scanMode === 'manual' ? {
        disabled: loading || !qrCode.trim(),
        startIcon: loading ? <CircularProgress size={20} /> : <QrCodeScannerIcon />,
        onClick: handleScan
      } : undefined}
      closeButtonProps={{
        onClick: () => {
          handleClose();
          setOpen(false);
        }
      }}
      maxWidth="sm"
    >
      <Box sx={{ pt: 2 }}>
        {/* Toggle Mode */}
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
          <ToggleButtonGroup
            value={scanMode}
            exclusive
            onChange={(e, newMode) => {
              if (newMode) {
                stopScanner();
                setScanMode(newMode);
              }
            }}
            size="small"
          >
            <ToggleButton value="camera">
              <CameraAltIcon sx={{ mr: 1 }} />
              Kamera
            </ToggleButton>
            <ToggleButton value="manual">
              <KeyboardIcon sx={{ mr: 1 }} />
              Manual
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>

        {/* Camera Scanner */}
        {scanMode === 'camera' && (
          <Box sx={{ mb: 2 }}>
            <div id="qr-reader" ref={qrReaderRef} style={{ width: '100%' }} />
            {scanning && (
              <Typography variant="caption" color="primary" sx={{ display: 'block', textAlign: 'center', mt: 1 }}>
                Arahkan kamera ke QR Code...
              </Typography>
            )}
          </Box>
        )}

        {/* Manual Input */}
        {scanMode === 'manual' && (
          <TextField
            fullWidth
            label="QR Code"
            placeholder="Contoh: D/BLK001/001"
            value={qrCode}
            onChange={(e) => setQrCode(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleScan();
              }
            }}
            disabled={loading}
            autoFocus
            helperText="Masukkan kode QR dari TPH"
            InputLabelProps={{ shrink: true }}
          />
        )}

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}

        <Box sx={{ mt: 2 }}>
          <Typography variant="caption" color="textSecondary">
            Format QR Code: [Divisi]/[Blok]/[TPH]
            <br />
            Contoh: D/BLK001/001
          </Typography>
        </Box>
      </Box>
    </MainDialog>
  );
};

export default ScanQRDialog;
