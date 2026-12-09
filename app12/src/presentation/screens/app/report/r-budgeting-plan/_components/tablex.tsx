import { ComponentProps } from '@app/model/ComponentProps'
import { BudgetingType } from '@app/model/Dashboard'
import { Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow } from '@mui/material';
import Paper from '@mui/material/Paper'
import { Autocomplete, Container, Grid, IconButton, InputAdornment, TextField, Typography } from '@mui/material'
import { Theme } from '@mui/material/styles'
import makeStyles from '@mui/styles/makeStyles'
import EmptyStateModule from '@app/presentation/components/empty-state'
import { rupiah } from '@app/presentation/utils/data';

const useStyles = makeStyles((theme: Theme) => ({
	widthAvatar: {
		minWidth: 53
	},
	td: { borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },
	th: { borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },

	emptyWrapper: {
		display: "flex",
		justifyContent: "center",
		alignItems: "center",
		flexFlow: "column",
		height: "70vh",
	},
	subContent: {
		color: '24272B',
		fontSize: 14,
		fontWeight: 600
	},
	sizeEmptyStateIcon: {
		'& svg': {
			fontSize: 400
		}
	}
}))

export interface BudgetingTypeProps extends ComponentProps {
	data?: any
	label?: string
	material?: boolean
}

const BudgetingPlanScreenTable: React.FC<BudgetingTypeProps> = ({ data, label, material, ...props }) => {
	const c = useStyles()
	return (
		<div className='mt-8'>
			<Grid container spacing={3}>
				<Grid item xs={12} md={12}>
					<>
						<Typography variant="h2">{label}</Typography>
						<div style={{ display: 'grid' }} >
							<TableContainer component={Paper} sx={{ marginTop: 2 }}>
								<Table sx={{ minWidth: 650 }} size="small" aria-label="simple table">
									<TableHead>
										<TableRow sx={{ background: '#E5E5E5' }}>
											<TableCell className={c.th} rowSpan={2}>Keterangan</TableCell>
											<TableCell className={c.th} rowSpan={2}>Januari</TableCell>
											<TableCell className={c.th} rowSpan={2}>Februari</TableCell>
											<TableCell className={c.th} rowSpan={2}>Maret</TableCell>
											<TableCell className={c.th} rowSpan={2}>April</TableCell>
											<TableCell className={c.th} rowSpan={2}>Mei</TableCell>
											<TableCell className={c.th} rowSpan={2}>Juni</TableCell>
											<TableCell className={c.th} rowSpan={2}>Juli</TableCell>
											<TableCell className={c.th} rowSpan={2}>Agustus</TableCell>
											<TableCell className={c.th} rowSpan={2}>September</TableCell>
											<TableCell className={c.th} rowSpan={2}>Oktober</TableCell>
											<TableCell className={c.th} rowSpan={2}>November</TableCell>
											<TableCell className={c.th} rowSpan={2}>Desember</TableCell>
										</TableRow>
									</TableHead>
									<TableBody>
										{
											data?.map((row: any, index: any) => {
												let statusRupiah = false
												if (row?.description?.includes("Rp")) {
													statusRupiah = true
												} else if (material) {
													statusRupiah = true
												} else {
													statusRupiah = false
												}
												return (
													<TableRow
														key={row?.id + `${index}`}
													>
														<TableCell className={c.td} sx={{ whiteSpace: "nowrap" }}>{row?.description || '-'}</TableCell>
														<TableCell className={c.td}>{statusRupiah ? rupiah?.format(row?.dataMonth?.january) : row?.dataMonth?.january || '0'}</TableCell>
														<TableCell className={c.td}>{statusRupiah ? rupiah?.format(row?.dataMonth?.february) : row?.dataMonth?.february || '0'}</TableCell>
														<TableCell className={c.td}>{statusRupiah ? rupiah?.format(row?.dataMonth?.march) : row?.dataMonth?.march || '0'}</TableCell>
														<TableCell className={c.td}>{statusRupiah ? rupiah?.format(row?.dataMonth?.april) : row?.dataMonth?.april || '0'}</TableCell>
														<TableCell className={c.td}>{statusRupiah ? rupiah?.format(row?.dataMonth?.may) : row?.dataMonth?.may || '0'}</TableCell>
														<TableCell className={c.td}>{statusRupiah ? rupiah?.format(row?.dataMonth?.june) : row?.dataMonth?.june || '0'}</TableCell>
														<TableCell className={c.td}>{statusRupiah ? rupiah?.format(row?.dataMonth?.july) : row?.dataMonth?.july || '0'}</TableCell>
														<TableCell className={c.td}>{statusRupiah ? rupiah?.format(row?.dataMonth?.august) : row?.dataMonth?.august || '0'}</TableCell>
														<TableCell className={c.td}>{statusRupiah ? rupiah?.format(row?.dataMonth?.september) : row?.dataMonth?.september || '0'}</TableCell>
														<TableCell className={c.td}>{statusRupiah ? rupiah?.format(row?.dataMonth?.october) : row?.dataMonth?.october || '0'}</TableCell>
														<TableCell className={c.td}>{statusRupiah ? rupiah?.format(row?.dataMonth?.november) : row?.dataMonth?.november || '0'}</TableCell>
														<TableCell className={c.td}>{statusRupiah ? rupiah?.format(row?.dataMonth?.december) : row?.dataMonth?.december || '0'}</TableCell>
													</TableRow>
												)
											})
										}
									</TableBody>
								</Table>
							</TableContainer>
						</div>
					</>
				</Grid>
			</Grid>
		</div>
	)

}


export default BudgetingPlanScreenTable