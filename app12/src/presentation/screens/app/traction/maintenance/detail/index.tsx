import { ComponentProps } from "@app/model/ComponentProps";
import { ItemCheckupType } from "@app/model/ItemCheckup";
import ItemInfo from "@app/presentation/screens/app/traction/bkm-traction/detail/ItemInfo";
import TitleInfo from "@app/presentation/components/title-info";
import { getDateTimeWithMonth, getDateTimeWithMonths, rupiah } from "@app/presentation/utils/data";
import { RootState } from "@domain/redux/store";
import { Theme, Grid, Paper, TableContainer, Table, TableHead, TableRow, TableCell, TableBody } from "@mui/material";
import { makeStyles } from "@mui/styles";
import { toNumber } from "lodash";
import { format } from "path";
import { useSelector } from "react-redux";
import formatRupiah from "../../../master/costs/_components/_ToRupiahHelper";

const useStyles = makeStyles((theme: Theme) => ({
  td: { borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap" },
  th: { borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap" },
  infoWrap: {
    borderLeft: `1px solid #c4c4c4`,
    [theme.breakpoints.down('md')]: {
      borderLeft: 'none'
    }
  },
  ownerBox: {
    backgroundColor: '#c4c4c4',
    borderRadius: 12,
    paddingLeft: 22,
  }
}))


interface DetailDicitionTypeProps extends ComponentProps {

}

const MaintenanceDetail: React.FC<DetailDicitionTypeProps & ItemCheckupType> = (props) => {
  const c = useStyles()
  const params = props.router.query as { id: string }
  const res = useSelector((state: RootState) => state?.ePlantation?.itemMaintenance?.itemMaintenanceDetail)
  const data = res?.data
  const loading = res?.loading

  return (
    <div style={{ padding: '0 6px 6px 6px' }} >
      <Grid container spacing={2} className={'my-3 px-5 border-black-primary'} >
        <Grid item xs={12} lg={12} style={{ border: '1px solid #D9D9D9', borderRadius: 8, margin: 10 }}>
          <TitleInfo title="Informasi Umum" />
          <div style={{ borderBottom: '1px solid #D9D9D9', width: '100%' }} className={'my-2 mr-10'} />
          <ItemInfo name="Tanggal" loading={loading} value={": " + getDateTimeWithMonths(data?.date)} />
          <ItemInfo name="Waktu" loading={loading} value={": " + (data?.time || '-')} />
          <ItemInfo name="Organisasi" loading={loading} value={": " + (data?.item?.organization?.name || '-')} />
          <ItemInfo name="Divisi" loading={loading} value={": " + (data?.division?.name || '-')} />
          <ItemInfo name="Kategori Item" loading={loading} value={": " + data?.item?.itemMaster?.categoryItem?.name || '-'} />
          <ItemInfo name="Master Item" loading={loading} value={": " + data?.item?.itemMaster?.name || '-'} />
          <ItemInfo name="Karyawan" loading={loading} value={": " + data?.user?.name || '-'} />
          <ItemInfo name="Sub Aktivitas" loading={loading} value={": " + data?.subActivity?.name || '-'} />
          <ItemInfo name="Kode Sub Aktivitas" loading={loading} value={": " + data?.subActivity?.accountNumber || '-'} />
        </Grid>
      </Grid>

      <Grid container spacing={2} className={'my-3 px-5 border-black-primary'} >
        <Grid item xs={12} lg={12} style={{ border: '1px solid #D9D9D9', borderRadius: 8, margin: 10 }}>
          <TitleInfo title="Informasi Tambahan" />
          <div style={{ borderBottom: '1px solid #D9D9D9', width: '100%' }} className={'my-2 mr-10'} />
          <ItemInfo name="Kategori Service" loading={loading} value={": " + data?.categoryService || '-'} />
          <ItemInfo name="Biaya Service" loading={loading} value={": " + rupiah.format(toNumber(data?.costService)) || '-'} />
          <ItemInfo name="Keterangan" loading={loading} value={": " + data?.description || '-'} />
        </Grid>
      </Grid>

      <Grid container spacing={2} className={'my-3 px-5 border-black-primary'} >
        <Grid item xs={12} lg={12} style={{ border: '1px solid #D9D9D9', borderRadius: 8, margin: 10, padding: 18 }}>
          <TitleInfo title="Informasi Material" />
          <div style={{ borderBottom: '1px solid #D9D9D9', width: '100%' }} className={'my-2 mr-10'} />
          <TableContainer style={{ marginTop: 16, borderRadius: 8 }} component={Paper} >
            <Table sx={{ minWidth: 650 }} size="small" aria-label="simple table">
              <TableHead >
                <TableRow sx={{ background: "#E5E5E5", }}>
                  <TableCell className={c.th} rowSpan={2}>Nama Material</TableCell>
                  <TableCell className={c.th} rowSpan={2}>Satuan</TableCell>
                  <TableCell className={c.th} rowSpan={2}>Jumlah</TableCell>
                  <TableCell className={c.th} rowSpan={2}>Harga Satuan</TableCell>
                  <TableCell className={c.th} rowSpan={2}>Total Biaya</TableCell>
                </TableRow>
              </TableHead>
              <TableBody >
                {
                  (data?.materials || [])?.map((m, index: number) => {
                    return (
                      <TableRow sx={{ borderWidth: 0.5, borderColor: "#E5E5E5" }} >
                        <TableCell className={c.td} component="th" scope="row">
                          {m?.material?.name || '-'}
                        </TableCell>
                        <TableCell className={c.td} >{m?.uom?.name || '-'}</TableCell>
                        <TableCell className={c.td} >{m?.qty || '-'}</TableCell>
                        <TableCell className={c.td} >{formatRupiah(m?.price?.toFixed(0), 'Rp. ') || '-'}</TableCell>
                        <TableCell className={c.td} >{formatRupiah(m?.totalPrice?.toFixed(0), 'Rp. ') || '-'}</TableCell>
                      </TableRow>
                    )
                  })
                }
                <TableRow sx={{ background: "#E5E5E5", }}>
                  <TableCell className={c.th} rowSpan={2}>Total Biaya</TableCell>
                  <TableCell className={c.th} rowSpan={2}></TableCell>
                  <TableCell className={c.th} rowSpan={2}></TableCell>
                  <TableCell className={c.th} rowSpan={2}></TableCell>
                  <TableCell className={c.th} rowSpan={2}>{!!data?.materials ? formatRupiah(data?.materials?.reduce((acc, curr) => acc += (curr?.totalPrice || 0), 0).toFixed(0), 'Rp. ') : "-"}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </Grid>
      </Grid>
    </div>
  )



}

export default MaintenanceDetail