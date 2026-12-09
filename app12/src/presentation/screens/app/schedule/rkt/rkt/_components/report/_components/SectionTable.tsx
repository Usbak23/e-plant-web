import React from 'react'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { Theme } from '@mui/material/styles'
import { makeStyles } from '@mui/styles'
import TableCard from '@app/presentation/components/table-card'
import TableCardRow from '@app/presentation/components/table-card-row'
import IconButton from '@mui/material/IconButton'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { fixedIntoThreeNumbers, months, } from '@app/presentation/utils/data'
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tooltip, { tooltipClasses, TooltipProps } from "@mui/material/Tooltip";
import { styled } from '@mui/material/styles';

const BootstrapTooltip = styled(({ className, ...props }: TooltipProps) => (
	<Tooltip {...props} arrow classes={{ popper: className }} />
))(({ theme }) => ({
	[`& .${tooltipClasses.arrow}`]: {
		color: "#F6F6F6",
	},
	[`& .${tooltipClasses.tooltip}`]: {
		backgroundColor: "#F6F6F6",
		color: '#000',
		fontSize: '12px',
		margin: 4,
		padding: 8,
		whiteSpace: "pre-line",
	},
	textAlign: 'center',
}));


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
		e.dataEveryMonth.forEach((a: any) =>
			// @ts-ignore
			sum[a.month] = !sum[a.month] ? a.qty : sum[a.month] + a.qty
		))
	return Object.keys(sum).map((e: any) => ({ month: parseInt(e), qty: sum[e] }))
}

const SectionTable: React.FC<SectionTable> = props => {
	const [openCard, setOpenCard] = React.useState(true)
	const classes = useStyles()
	const summary = sumTable(props?.data || [])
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
								{months.map((month) => (
									<TableCell align="center" className={'font-semibold'} style={{ color: "#637081" }} key={month} >{month}</TableCell>
								))}
							</TableRow>
						</TableHead>
						<TableBody>
							{
								props?.data?.map((row) => (
									<TableRow
										key={row.name}
										className={classes.tableRow}>
										<TableCell component="th" scope="row">
											{row?.name || '-'}
										</TableCell>
										{months.map(
											(_, i) => {
												const monthData = row?.dataEveryMonth?.find((e: any) => e.month === (i + 1))
												return (
													monthData?.qty === null || monthData?.qty === undefined ?
														<TableCell align="center" key={i}>{"-"}</TableCell>
														:
														<BootstrapTooltip key={i}
															title={(monthData?.qty || '-')}
															placement="bottom-start" arrow
															sx={{ marginTop: '-20px' }}
															PopperProps={{
																modifiers:[
																	{
																		name:"offset",
																		options:{
																			offset: [40,-30]
																		}
																	}
																]
															}}
														>
															<TableCell align="center">{fixedIntoThreeNumbers(monthData?.qty)}</TableCell>
														</BootstrapTooltip>
												)

											})}
									</TableRow>
								))
							}
							{props?.withSummary && (
								<TableRow
									key={"x"}
									className={classes.tableRow}>
									<TableCell style={{ color: "#515151" }} className={'font-semibold'} component="th" scope="row">
										Total Kuantitas
									</TableCell>
									{months.map(
										(_, i) => {
											const monthData = summary?.find((e: any) => e.month === (i + 1))
											return (
												<TableCell style={{ color: "#515151" }} className={'font-semibold'} align="center" key={i}>{monthData?.qty || "-"}</TableCell>
											)
										})}
								</TableRow>)}
						</TableBody>
					</Table>
				</TableContainer>
			)
			}
		</div >
	)
}


export default SectionTable