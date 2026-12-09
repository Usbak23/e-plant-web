import React, { useState, useRef } from 'react';
import { Box, Button, Typography, IconButton, Alert, Dialog, DialogContent, DialogActions } from '@mui/material';
import { PhotoCamera, Delete, CameraAlt, PhotoLibrary } from '@mui/icons-material';
import Webcam from 'react-webcam';

interface PhotoUploadFieldProps {
  label: string;
  value?: File | null;
  onChange: (file: File | null) => void;
  error?: string;
  helperText?: string;
}

const PhotoUploadField: React.FC<PhotoUploadFieldProps> = ({
  label,
  value,
  onChange,
  error,
  helperText
}) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const webcamRef = useRef<Webcam>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    
    if (!file) return;

    // Validasi tipe file
    if (!file.type.startsWith('image/')) {
      alert('File harus berupa gambar (JPG/PNG)');
      return;
    }

    // Validasi ukuran (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Ukuran file maksimal 5MB');
      return;
    }

    // Set preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    onChange(file);
  };

  const handleCapture = () => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      setPreview(imageSrc);
      
      // Convert base64 to File
      fetch(imageSrc)
        .then(res => res.blob())
        .then(blob => {
          const file = new File([blob], `photo-${Date.now()}.jpg`, { type: 'image/jpeg' });
          onChange(file);
        });
      
      setShowCamera(false);
    }
  };

  const handleRemove = () => {
    setPreview(null);
    onChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Box sx={{ mb: 2 }}>
      <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
        {label}
      </Typography>

      {!preview ? (
        <Box
          sx={{
            width: '100%',
            height: 130,
            borderRadius: '8px',
            border: `1px solid ${error ? '#d32f2f' : '#ddd'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: '#fafafa',
            gap: 1,
            px: 1,
          }}
        >
          <Button
            variant="contained"
            startIcon={<CameraAlt />}
            onClick={() => setShowCamera(true)}
            fullWidth
            size="small"
            sx={{ py: 1 }}
          >
            Ambil Foto
          </Button>
          <Button
            variant="outlined"
            component="label"
            startIcon={<PhotoLibrary />}
            fullWidth
            size="small"
            sx={{ py: 1 }}
          >
            Galeri
            <input
              ref={fileInputRef}
              type="file"
              hidden
              accept="image/jpeg,image/png,image/jpg"
              onChange={handleFileChange}
            />
          </Button>
        </Box>
      ) : (
        <Box
          sx={{
            width: '100%',
            height: 130,
            borderRadius: '8px',
            border: '1px solid #ddd',
            overflow: 'hidden',
            position: 'relative',
            bgcolor: '#000',
          }}
        >
          <img
            src={preview}
            alt={label}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
          <IconButton
            size="small"
            onClick={handleRemove}
            sx={{
              position: 'absolute',
              top: 4,
              right: 4,
              bgcolor: 'error.main',
              color: 'white',
              '&:hover': { bgcolor: 'error.dark' }
            }}
          >
            <Delete fontSize="small" />
          </IconButton>
        </Box>
      )}

      {helperText && (
        <Typography variant="caption" color="textSecondary" sx={{ mt: 0.5, display: 'block' }}>
          {helperText}
        </Typography>
      )}

      {error && (
        <Alert severity="error" sx={{ mt: 1 }}>
          {error}
        </Alert>
      )}

      {/* Camera Dialog */}
      <Dialog open={showCamera} onClose={() => setShowCamera(false)} maxWidth="sm" fullWidth>
        <DialogContent>
          <Webcam
            ref={webcamRef}
            audio={false}
            screenshotFormat="image/jpeg"
            videoConstraints={{
              facingMode: 'environment'
            }}
            style={{ width: '100%', borderRadius: '8px' }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowCamera(false)}>Batal</Button>
          <Button variant="contained" onClick={handleCapture} startIcon={<CameraAlt />}>
            Ambil Foto
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PhotoUploadField;
