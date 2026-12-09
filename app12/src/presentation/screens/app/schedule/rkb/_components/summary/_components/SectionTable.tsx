import React from 'react'
import Paper from '@mui/material/Paper'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { Theme } from '@mui/material/styles'
import { makeStyles } from '@mui/styles'
import TableCard from '@app/presentation/components/table-card'
import TableCardRow from '@app/presentation/components/table-card-row'
import IconButton from '@mui/material/IconButton'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import * as _ from 'lodash'
import { months, } from '@app/presentation/utils/data'
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { rupiah } from '@app/presentation/utils/data'

// Table Header 
const HeaderName = [
	"Satuan",
	"Kuantitas",
	"Biaya Panen/Kg",
	"Total Biaya Per Kg",
	"Total"
]

const HeaderNameRawat = [
	"Satuan",
	"Kuantitas",
	"Biaya Rawat/Ha",
	"Total Biaya Per Ha",
	"Total"
]

const HeaderNameMaterial = [
	"Satuan",
	"Kuantitas",
	"Harga/Satuan",
	"Total/Harga"
]

const useStyles = makeStyles((theme: Theme) => ({
	rotate: {
		transform: "rotate(180deg)"
	},
	tableRow: { borderWidth: 0.5, borderColor: "#E5E5E5", borderLeft: 0, borderRight: 0 },
}))

interface SectionTable {
	title: string
	rightTitle?: string
	rightValue?: any
	data: any[]
	withSummary?: boolean
}

const sumTable = (data: any[]) => {
	const sum: any = {}
	data.forEach((e: any) =>
		e?.dataEveryArr?.forEach((a: any) =>
			sum[a.month] = !sum[a.month] ? a.qty : sum[a.month] + a.qty
		))
	return Object.keys(sum).map((e: any) => ({ month: parseInt(e), qty: sum[e] }))
}

const sumTableTakeCare = (data: any[]) => {
	const sumTakeCare: any = {
		uom: '',
		qty: 0,
		takeCarePerHa: 0,
		totalCostPerHa: 0,
		total: 0,
	}
	data.forEach((e: any) => {
		sumTakeCare.qty += e?.qty
		sumTakeCare.takeCarePerHa += e?.takeCarePerHa
		sumTakeCare.totalCostPerHa += e?.totalCostPerHa
		sumTakeCare.total += e?.total
	})
	return [sumTakeCare]
}

const sumTableMaterial = (data: any[]) => {
	const sumMaterial: any = {
		uom: '',
		qty: 0,
		price: 0,
		totalPrice: 0,
	}
	data.forEach((e: any) => {
		sumMaterial.qty += e?.qty
		sumMaterial.price += e?.price
		sumMaterial.totalPrice += e?.totalPrice
	})
	return [sumMaterial]
}


const sumTableHarvest = (data: any[]) => {
	const sum: any = {
		uom: '',
		qty: 0,
		harvestPerKg: 0,
		totalCostPerKg: 0,
		total: 0,
	}
	data.forEach((e: any) => {
		sum.qty += e?.qty
		sum.harvestPerKg += e?.harvestPerKg
		sum.totalCostPerKg += e?.totalCostPerKg
		sum.total += e?.total
	}
	)
	return [sum]
}

const SectionTable: React.FC<SectionTable> = props => {
	const [openCard, setOpenCard] = React.useState(true)
	const classes = useStyles()
	const summary = sumTable(props?.data || [])
	const summaryDataHarvest = sumTableHarvest(props?.data || [])
	const summaryDataTakeCare = sumTableTakeCare(props?.data || [])
	const summaryDataMaterial = sumTableMaterial(props?.data || [])
	return (
		<div>
			<TableCard
				// @ts-ignore
				onClick={() => setOpenCard(!openCard)}
				style={{ display: 'flex', justifyContent: 'space-between', marginBottom: openCard ? 0 : 30, background: "#f2f2f2" }}>
				<Typography className={'font-semibold'} sx={{ alignSelf: 'center' }} >{props.title}</Typography>
				<TableCardRow style={{ flexDirection: "column", display: 'contents' }} col={1}>
					{props?.rightTitle && <Typography sx={{ alignSelf: 'center' }} className={'font-semibold'}>{props.rightTitle} : {props?.rightValue}</Typography>}
				</TableCardRow>
				<TableCardRow col={1} style={{ maxWidth: 20 }}>
					<IconButton onClick={() => setOpenCard(!openCard)}>
						<KeyboardArrowDownIcon className={openCard ? classes.rotate : ""} />
					</IconButton>
				</TableCardRow>
			</TableCard>
			{openCard && (
				// @ts-ignore
				<TableContainer style={{ marginBottom: 30 }} components={{ Container: props => <Paper {...props} elevation={0} /> }} >
					<Table>
						<TableHead >
							<TableRow >
								<TableCell style={{ color: "#637081" }} className={'font-semibold'} >Keterangan</TableCell>
								{
									props.title === "Panen" && (
										HeaderName.map((ele) => (
											<TableCell align="center" className={'font-semibold'} style={{ color: "#637081" }} key={ele} >{ele}</TableCell>
										)))
								}
								{
									props.title === "Rawat" && (
										HeaderNameRawat.map((e) => (
											<TableCell align="center" className={'font-semibold'} style={{ color: "#637081" }} key={e} >{e}</TableCell>
										)))
								}
								{
									props.title === "Material" && (
										HeaderNameMaterial.map((el) => (
											<TableCell align="center" className={'font-semibold'} style={{ color: "#637081" }} key={el} >{el}</TableCell>
										))
									)
								}
							</TableRow>
						</TableHead>
						<TableBody>
							{
								props.title === 'Panen' && props?.data?.map((row, index) => (
									<TableRow
										key={`${row.name} - ${index}`}
										className={classes.tableRow}>
										<TableCell component="th" scope="row">
											{row?.name || '-'}
										</TableCell>
										<TableCell align="center">{row?.uom?.name || '-'}</TableCell>
										<TableCell align="center">{row?.qty || 0}</TableCell>
										<TableCell align="center">{rupiah.format(row?.harvestPerKg) || rupiah.format(0)}</TableCell>
										<TableCell align="center">{rupiah.format(row?.totalCostPerKg) || rupiah.format(0)}</TableCell>
										<TableCell align="center">{row?.hkAmmount || 0}</TableCell>
										<TableCell align="center">{rupiah.format(row?.rupiahHk) || rupiah.format(0)}</TableCell>
										<TableCell align="center">{rupiah.format(row?.totalCost) || rupiah.format(0)}</TableCell>
										<TableCell align="center">{rupiah?.format(row?.total || 0)}</TableCell>
									</TableRow>
								))
							}
							{
								props.title === 'Rawat' && props?.data?.map((row, index) => (
									<TableRow
										key={`${row.name} - ${index}`}
										className={classes.tableRow}>
										<TableCell component="th" scope="row">
											{row?.name || '-'}
										</TableCell>
										<TableCell align="center">{row?.uom?.name || '-'}</TableCell>
										<TableCell align="center">{row?.qty || 0}</TableCell>
										<TableCell align="center">{rupiah.format(row?.takeCarePerHa) || rupiah.format(0)}</TableCell>
										<TableCell align="center">{rupiah.format(row?.totalCostPerHa) || rupiah.format(0)}</TableCell>
										<TableCell align="center">{row?.hkAmmount || 0}</TableCell>
										<TableCell align="center">{rupiah.format(row?.rupiahHk) || rupiah.format(0)}</TableCell>
										<TableCell align="center">{rupiah.format(row?.totalCost) || rupiah.format(0)}</TableCell>
										<TableCell align="center">{rupiah?.format(row?.total || 0)}</TableCell>
									</TableRow>
								))
							}
							{
								props.title === 'Material' && props?.data?.map((row, index) => (
									<TableRow
										key={`${row.name} - ${index}`}
										className={classes.tableRow}>
										<TableCell component="th" scope="row">
											{row?.name || '-'}
										</TableCell>
										<TableCell align="center">{row?.rawMaterial?.uom?.name || '-'}</TableCell>
										<TableCell align="center">{row?.qty || 0}</TableCell>
										<TableCell align="center">{rupiah.format(row?.price) || rupiah.format(0)}</TableCell>
										<TableCell align="center">{rupiah.format(row?.totalPrice) || rupiah.format(0)}</TableCell>
									</TableRow>
								))
							}
							{
								props.title === 'Panen' && summaryDataHarvest.map((row, index) => (
									<TableRow
										key={`${row.name} - ${index}`}
										className={classes.tableRow}>
										<TableCell sx={{ color: "#515151" }} className="font-bold" component="th" scope="row">
											Sub Total
										</TableCell>
										<TableCell sx={{ color: "#3A3A3A" }} className="font-bold" align="center">{""}</TableCell>
										<TableCell sx={{ color: "#3A3A3A" }} className="font-bold" align="center">{row?.qty || 0}</TableCell>
										<TableCell sx={{ color: "#3A3A3A" }} className="font-bold" align="center">{rupiah.format(row?.harvestPerKg) || rupiah.format(0)}</TableCell>
										<TableCell sx={{ color: "#3A3A3A" }} className="font-bold" align="center">{rupiah.format(row?.totalCostPerKg) || rupiah.format(0)}</TableCell>
										<TableCell sx={{ color: "#3A3A3A" }} className="font-bold" align="center">{row?.hkAmmount || 0}</TableCell>
										<TableCell sx={{ color: "#3A3A3A" }} className="font-bold" align="center">{rupiah.format(row?.rupiahHk) || rupiah.format(0)}</TableCell>
										<TableCell sx={{ color: "#3A3A3A" }} className="font-bold" align="center">{rupiah.format(row?.totalCost) || rupiah.format(0)}</TableCell>
										<TableCell sx={{ color: "#3A3A3A" }} className="font-bold" align="center">{rupiah?.format(row?.total || 0)}</TableCell>
									</TableRow>
								))
							}
							{
								props.title === 'Rawat' && summaryDataTakeCare?.map((row, index) => (
									<TableRow
										key={`${row.name} - ${index}`}
										className={classes.tableRow}>
										<TableCell style={{ color: "#515151" }} className="font-bold" component="th" scope="row">
											Sub Total
										</TableCell>
										<TableCell sx={{ color: "#3A3A3A" }} className="font-bold" align="center">{""}</TableCell>
										<TableCell sx={{ color: "#3A3A3A" }} className="font-bold" align="center">{row?.qty || 0}</TableCell>
										<TableCell sx={{ color: "#3A3A3A" }} className="font-bold" align="center">{rupiah.format(row?.takeCarePerHa) || rupiah.format(0)}</TableCell>
										<TableCell sx={{ color: "#3A3A3A" }} className="font-bold" align="center">{rupiah.format(row?.totalCostPerHa) || rupiah.format(0)}</TableCell>
										<TableCell sx={{ color: "#3A3A3A" }} className="font-bold" align="center">{row?.hkAmmount || 0}</TableCell>
										<TableCell sx={{ color: "#3A3A3A" }} className="font-bold" align="center">{rupiah.format(row?.rupiahHk) || rupiah.format(0)}</TableCell>
										<TableCell sx={{ color: "#3A3A3A" }} className="font-bold" align="center">{rupiah.format(row?.totalCost) || rupiah.format(0)}</TableCell>
										<TableCell sx={{ color: "#3A3A3A" }} className="font-bold" align="center">{rupiah?.format(row?.total || 0)}</TableCell>
									</TableRow>
								))
							}
							{
								props.title === 'Material' && summaryDataMaterial?.map((row, index) => (
									<TableRow
										key={`${index}`}
										className={classes.tableRow}>
										<TableCell style={{ color: "#515151" }} className={'font-semibold'} component="th" scope="row">
											Sub Total
										</TableCell>
										<TableCell sx={{ color: "#3A3A3A" }} className="font-bold" align="center">{""}</TableCell>
										<TableCell sx={{ color: "#3A3A3A" }} className="font-bold" align="center">{row?.qty || 0}</TableCell>
										<TableCell sx={{ color: "#3A3A3A" }} className="font-bold" align="center">{rupiah.format(row?.price) || rupiah.format(0)}</TableCell>
										<TableCell sx={{ color: "#3A3A3A" }} className="font-bold" align="center">{rupiah.format(row?.totalPrice) || rupiah.format(0)}</TableCell>
									</TableRow>
								))
							}
						</TableBody>
					</Table>
				</TableContainer>
			)
			}
		</div >
	)
}


export default SectionTable