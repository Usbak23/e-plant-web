import { ComponentProps } from '@app/model/ComponentProps'
import React, { forwardRef } from 'react'
import Typography from '@mui/material/Typography'
import { getDateTimeArrayIndo } from '@app/presentation/utils/data'

// eslint-disable-next-line react/display-name
export const PrintScreen: React.FC<ComponentProps> = forwardRef((props, ref) => {
  const detail = props?.db.ePlantation.warehouseManagement?.warehouseManagementDetail?.data

  return (
    <div ref={ref}>
      <div className={'my-20 mx-10 text-center'}>
        <Typography variant={'h2'} className={'mb-6'}>Nota Pengeluaran Barang</Typography>
        <div>
          <table style={{ width: '100%', tableLayout: 'fixed', textAlign: 'left', fontSize: '18px' }}>
            <tr>
              <td style={{ verticalAlign: 'baseline' }}>
                <div style={{ display: 'flex', width: '100%' }}>
                  <div style={{ flex: 'auto' }}>Tanggal</div>
                  <div>:</div>
                  <div style={{ flex: '7' }}>{getDateTimeArrayIndo(detail?.date!)[1]}</div>
                </div>
                <div style={{ display: 'flex', width: '100%' }}>
                  <div style={{ flex: 'auto' }}>Pengaju</div>
                  <div>:</div>
                  <div style={{ flex: '7' }}>{detail?.user?.name}</div>
                </div>
              </td>
              <td style={{ verticalAlign: 'baseline' }}>
                <div style={{ display: 'flex', width: '100%' }}>
                  <div style={{ flex: '4' }}>No. Permintaan</div>
                  <div>:</div>
                  <div style={{ flex: '7' }}>{detail?.requestNumber}</div>
                </div>
              </td>
            </tr>
          </table>
        </div>
        <div className='mt-6'>
          <table style={{ width: '100%', fontSize: '16px', textAlign: 'left', border: '2px solid #E5E5E5', }}>
            <tr style={{ fontSize: '18px', background: '#E5E5E5' }}>
              <td style={{ padding: "10px", borderRight: '1px solid white' }}>Nama Barang</td>
              <td style={{ padding: "10px", borderLeft: '1px solid white', borderRight: '1px solid white' }}>Kuantitas</td>
              <td style={{ padding: "10px", borderLeft: '1px solid white' }}>Keterangan</td>
            </tr>
            <tr>
              <td style={{ padding: "5px 10px 100px", borderRight: '1px solid #E5E5E5' }}>{detail?.request?.name}</td>
              <td style={{ padding: "5px 10px 100px", borderLeft: '1px solid #E5E5E5', borderRight: '1px solid #E5E5E5' }}>{detail?.request?.qty}</td>
              <td style={{ padding: "5px 10px 100px", borderLeft: '1px solid #E5E5E5' }}>{detail?.request?.purpose || '-'}</td>
            </tr>
          </table>
        </div>
        {detail?.materialType === "Pupuk" &&
          <div className='mt-6'>
            <div style={{ fontSize: 18, fontWeight: 'bold', marginBottom: '10px', textAlign: 'left' }}>
              Rincian BPU
            </div>
            <table style={{ width: '100%', fontSize: '16px', textAlign: 'left', border: '2px solid #E5E5E5', }}>
              <tr style={{ background: '#E5E5E5' }}>
                <td style={{ padding: "10px", borderRight: '1px solid white' }}>Blok</td>
                <td style={{ padding: "10px", borderLeft: '1px solid white', borderRight: '1px solid white' }}>Jenis Pupuk</td>
                <td style={{ padding: "10px", borderLeft: '1px solid white', borderRight: '1px solid white' }}>Kg/Pupuk</td>
                <td style={{ padding: "10px", borderLeft: '1px solid white', borderRight: '1px solid white' }}>Tonase</td>
                <td style={{ padding: "10px", borderLeft: '1px solid white' }}>Kg/Until</td>
              </tr>
              {detail?.bpus && detail?.bpus?.length > 0 && detail?.bpus?.map((r, i) => {
                const arrLength = detail?.bpus && detail?.bpus?.length;
                return (
                  <tr key={i}>
                    <td style={{ padding: (arrLength! <= 4 && ((arrLength! - 1) === i)) ? "5px 10px 100px" : "5px 10px", borderRight: '1px solid #E5E5E5' }}>{r?.block?.code}</td>
                    <td style={{ padding: (arrLength! <= 4 && ((arrLength! - 1) === i)) ? "5px 10px 100px" : "5px 10px", borderLeft: '1px solid #E5E5E5', borderRight: '1px solid #E5E5E5' }}>{detail?.request?.name}</td>
                    <td style={{ padding: (arrLength! <= 4 && ((arrLength! - 1) === i)) ? "5px 10px 100px" : "5px 10px", borderLeft: '1px solid #E5E5E5', borderRight: '1px solid #E5E5E5' }}>{r?.kgPerPokok}</td>
                    <td style={{ padding: (arrLength! <= 4 && ((arrLength! - 1) === i)) ? "5px 10px 100px" : "5px 10px", borderLeft: '1px solid #E5E5E5', borderRight: '1px solid #E5E5E5' }}>{r?.tonnage}</td>
                    <td style={{ padding: (arrLength! <= 4 && ((arrLength! - 1) === i)) ? "5px 10px 100px" : "5px 10px", borderLeft: '1px solid #E5E5E5' }}>{r?.kgPerUntil}</td>
                  </tr>
                )
              })}
            </table>
          </div>
        }
        <div>
          <table style={{ width: '100%', tableLayout: 'fixed', textAlign: 'left', fontSize: '18px' }}>
            <tr>
              <td style={{ padding: '20px 0 80px', textAlign: 'center' }}>Dikeluarkan oleh</td>
              <td style={{ padding: '20px 0 80px', textAlign: 'center' }}>Diterima Oleh</td>
            </tr>
            <tr>
              <td style={{ textAlign: 'center' }}>_____________________</td>
              <td style={{ textAlign: 'center' }}>_____________________</td>
            </tr>
            <tr>
              <td style={{ padding: '20px 0 80px', textAlign: 'center' }} colSpan={2}>Mengetahui</td>
            </tr>
            <tr>
              <td style={{ textAlign: 'center' }}>_____________________</td>
              <td style={{ textAlign: 'center' }}>_____________________</td>
            </tr>
          </table>
        </div>
      </div>
    </div>
  )
}
)

