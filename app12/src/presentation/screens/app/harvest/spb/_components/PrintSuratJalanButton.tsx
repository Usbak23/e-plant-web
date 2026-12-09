import React, { useState } from 'react';
import { IconButton, Tooltip } from '@mui/material';
import PrintIcon from '@mui/icons-material/Print';
import { ComponentProps } from '@app/model/ComponentProps';
import { SPBType } from '@app/model/Spb';
import { System } from '@domain/services/System';

interface PrintSuratJalanButtonProps extends ComponentProps {
    spbData: SPBType;
}

const PrintSuratJalanButton: React.FC<PrintSuratJalanButtonProps> = ({ spbData }) => {
    const [loading, setLoading] = useState(false);

    const handlePrint = async () => {
        try {
            setLoading(true);
            
            if (!spbData?.id) {
                throw new Error('SPB ID tidak valid');
            }
            
            const arrayBuffer = await System.instance.ePlantation.SPB.printSuratJalan(spbData.id);
            
            // Open PDF in new tab
            const blob = new Blob([arrayBuffer], { type: 'application/pdf' });
            const url = window.URL.createObjectURL(blob);
            window.open(url, '_blank');
            
            // Cleanup after delay
            setTimeout(() => {
                window.URL.revokeObjectURL(url);
            }, 1000);
        } catch (error) {
            console.error('Print Surat Jalan failed:', error);
            alert('Gagal membuka PDF. Silakan coba lagi.');
        } finally {
            setLoading(false);
        }
    };

    // Don't render if spbData is invalid
    if (!spbData?.id) {
        return null;
    }

    return (
        <Tooltip title="Print Surat Jalan">
            <IconButton 
                onClick={handlePrint}
                disabled={loading}
                size="small"
            >
                <PrintIcon />
            </IconButton>
        </Tooltip>
    );
};

export default PrintSuratJalanButton;