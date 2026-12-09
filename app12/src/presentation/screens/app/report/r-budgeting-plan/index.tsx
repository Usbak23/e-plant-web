import { ComponentProps } from '@app/model/ComponentProps'
import routes from '@presentation/Routes'
import React, { useEffect, useState } from 'react'
import { withRouter, NextRouter } from 'next/router'
import { Autocomplete, Container, Grid, IconButton, InputAdornment, TextField, Typography, Box, Card, CardContent } from '@mui/material'
import SelectBox from '@app/presentation/components/select-box'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import { monthList, rupiah } from '@app/presentation/utils/data'
import Button from '@app/presentation/components/button'
import SearchIcon from '@mui/icons-material/Search';
import { LocalizationProvider, MobileDatePicker } from '@mui/lab'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import TodayIcon from '@mui/icons-material/Today'
import { useBlockOptions } from '@domain/redux/e-plantation/block/hook'
import EmptyStateModule from '@app/presentation/components/empty-state'
import { Theme } from '@mui/material/styles'
import makeStyles from '@mui/styles/makeStyles'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import AutocompleteSingleBoxed from '@app/presentation/components/autocomplete-single-boxed';
import { useSelector } from 'react-redux';
import { RootState } from '@domain/redux/store';
import { useSubActivityOptions } from "@domain/redux/e-plantation/sub-activity/hook";
import { Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow } from '@mui/material';
import Paper from '@mui/material/Paper'
import BudgetingPlanScreenTable from './_components/tablex'
import Tooltip, { tooltipClasses, TooltipProps } from "@mui/material/Tooltip";
import CircularIndeterminate from '@components/loading/loading'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'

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

const BudgetingPlanScreen: React.FC<ComponentProps> = props => {
	const statusNetwork = networkStatus()
	const [openErr, setErr] = useState(false)
	const error = props?.db?.ePlantation?.dashboard?.exportPlanStatus?.error
	const c = useStyles()
	const q = props?.router?.query as { organizationId: string, divisionId: string, date: string, blockId: string }
	const [org, setOrg] = useState('')
	const [subActivity, setSubActivity] = useState('')
	const [date, setDate] = useState({
		date: null,
		dateString: '',
	})
	const subActivityData = props?.db?.ePlantation?.subActivity?.subActivityList?.data
	const subActivityCategory = subActivity ? subActivityData?.find((r) => r?.id === subActivity)?.category : ""

	const budgetingLoading = props?.db?.ePlantation?.dashboard?.getBudgetingPlan?.loading
	const budgetingData = props?.db?.ePlantation?.dashboard?.getBudgetingPlan?.data
	async function getBudgetingReport() {
		await props?.dispatch?.ePlantation?.dashboard?.getBudgetingPlan({
			organizationId: org,
			year: date?.dateString,
			subActivityId: subActivity
		}).unwrap()
	}
	const currentUser = props?.db?.user?.currentUser?.data
	const currentUserOrg = currentUser?.organization?.includes(",") ? currentUser?.organization?.split(",") : [currentUser?.organization]

	const organizationOptions = useOrganizationOptions({})
	const subActivityOptions = useSubActivityOptions()
	const orgOptions = currentUserOrg?.filter((r: any) => r === organizationOptions?.find(res => res?.id === r)?.id)?.map((r: any) => {
		const data = organizationOptions?.find(res => res?.id === r)
		return data
	})

	useEffect(() => {
		setOrg(q?.organizationId)
	}, [q?.organizationId])

	useEffect(() => {
		const delayDebounceFn = setTimeout(() => {
			if (org && date?.dateString)
				getBudgetingReport()
		}, 1000);
		return () => clearTimeout(delayDebounceFn);
	}, [org, date?.dateString, subActivity])

	return (
		<Container maxWidth={false}>
			<Typography variant={"h1"}>Budget</Typography>
			<Grid container spacing={1}>
				<Grid item xs={12} md={4}>
					<SelectBox
						id={'organizationId'}
						name={'organizationId'}
						// @ts-ignore
						placeholder={<span>Pilih Organisasi <span style={{ color: "red" }}>*</span></span>}
						onChange={(e) => {
							const val = e?.target?.value as string
							setOrg(val)
						}}
						value={org}
						options={orgOptions[0] === undefined ? organizationOptions : orgOptions}
					/>
				</Grid>
				<Grid item xs={12} md={4}>
					<LocalizationProvider dateAdapter={AdapterDateFns}>
						<MobileDatePicker
							// label=""
							value={date?.date}
							views={['year']}
							onChange={(newValue) => {
								new Date().toJSON()
								if (newValue) {
									// @ts-ignore
									const dateString = newValue?.getFullYear()?.toString()
									setDate({ ...date, date: newValue, dateString: dateString })
								} else {
									// @ts-ignore
									setDate({ date: null, dateString: "" })
								}
							}}
							clearable
							clearText="Reset"
							inputFormat="yyyy"
							renderInput={(params) => <TextField
								disabled
								name="date" {...params}
								InputProps={{
									...params.InputProps,
									style: {
										paddingLeft: date?.dateString && 5
									},
									startAdornment: (
										<InputAdornment position={'start'} sx={{ width: "0px !important", fontStyle: "italic", color: "#b3b3b3" }}>
											{!date?.dateString &&
												<span>Pilih Tahun <span style={{ color: "red" }}>*</span></span>
											}
										</InputAdornment>
									),
									endAdornment: (
										<InputAdornment position={'end'}>
											<TodayIcon />
										</InputAdornment>
									)
								}} />}
						/>
					</LocalizationProvider>
				</Grid>
				<Grid item xs={12} md={4}>
					<AutocompleteSingleBoxed
						id={'subActivity'}
						name={'subActivity'}
						loading={budgetingLoading}
						placeholder={'Pilih Sub Aktivitas'}
						isOptionEqualToValue={(option, value) => option.value === value.value}
						getOptionLabel={(option) => option.value}
						label={'Sub Aktivitas'}
						onChange={(event, value) => {
							const v = value?.value as string
							setSubActivity(v)
						}}
						options={subActivityOptions}
						fullWidth
					/>
				</Grid>
			</Grid>
			{org && date?.dateString ?
				<>
					<Button sx={{ position: 'absolute', right: "25px" }} onClick={async () => {
						const r = await props?.dispatch?.ePlantation?.dashboard?.exportBudgetingPlan({
							organizationId: org || '',
							year: date?.dateString || '',
							subActivityId: subActivity || ''
						})
						//@ts-ignore
						if (r?.error) {
							setErr(true)
						}
					}}>Export</Button>
					{(subActivityCategory === "") &&
						<BudgetingPlanScreenTable
							{...props}
							label="Total Produksi"
							data={budgetingData?.totalProduction?.data}
						/>
					}
					{(subActivityCategory === "Panen" || subActivityCategory === "") &&
						<BudgetingPlanScreenTable
							{...props}
							label="Biaya Panen"
							data={budgetingData?.harvestCost?.data}
						/>
					}
					{(subActivityCategory === "Rawat" || subActivityCategory === "") &&
						<BudgetingPlanScreenTable
							{...props}
							label="Biaya Rawat"
							data={budgetingData?.takeCareCost?.data}
						/>
					}
					<BudgetingPlanScreenTable
						{...props}
						label="Biaya Material"
						data={budgetingData?.materialCost?.data}
					/>
					<Grid container spacing={3} mt={2} className='mb-5'>
						{(subActivityCategory === "") &&
							<Grid item xs={12} md={3}>
								<Card>
									<CardContent >
										<Box className='text-center py-10'>
											<Typography variant="h3" className='mb-2'>
												Total Produksi
											</Typography>
											<Typography sx={{ fontSize: 22, color: 'black' }} className='font-bold'>
												<Tooltip title={rupiah?.format(budgetingData?.totalCost?.totalProduction || 0)}>
													<p>
														{(budgetingData?.totalCost?.totalProduction || 0)?.toString().length < 10 ? rupiah?.format(budgetingData?.totalCost?.totalProduction || 0) : rupiah?.format(budgetingData?.totalCost?.totalProduction || 0).slice(0, 13)?.concat('...')}
													</p>
												</Tooltip>
											</Typography>
										</Box>
									</CardContent>
								</Card>
							</Grid>
						}
						{(subActivityCategory === "Panen" || subActivityCategory === "") &&
							<Grid item xs={12} md={subActivityCategory === "Panen" ? 6 : 3}>
								<Card>
									<CardContent >
										<Box className='text-center py-10'>
											<Typography variant="h3" className='mb-2'>
												Total Biaya Panen
											</Typography>
											<Typography sx={{ fontSize: 22, color: 'black' }} className='font-bold'>
												<Tooltip title={rupiah?.format(budgetingData?.totalCost?.totalHarvestCost || 0)}>
													<p>
														{(budgetingData?.totalCost?.totalHarvestCost || 0)?.toString().length < 10 ? rupiah?.format(budgetingData?.totalCost?.totalHarvestCost || 0) : rupiah?.format(budgetingData?.totalCost?.totalHarvestCost || 0)?.slice(0, 13)?.concat('...')}
													</p>
												</Tooltip>
											</Typography>
										</Box>
									</CardContent>
								</Card>
							</Grid>
						}
						{(subActivityCategory === "Rawat" || subActivityCategory === "") &&
							<Grid item xs={12} md={subActivityCategory === "Rawat" ? 6 : 3}>
								<Card>
									<CardContent >
										<Box className='text-center py-10'>
											<Typography variant="h3" className='mb-2'>
												Total Biaya Rawat
											</Typography>
											<Typography sx={{ fontSize: 22, color: 'black' }} className='font-bold'>
												<Tooltip title={rupiah?.format(budgetingData?.totalCost?.totalTakeCareCost || 0)}>
													<p>
														{(budgetingData?.totalCost?.totalTakeCareCost || 0)?.toString().length < 10 ? rupiah?.format(budgetingData?.totalCost?.totalTakeCareCost || 0) : rupiah?.format(budgetingData?.totalCost?.totalTakeCareCost || 0)?.slice(0, 13)?.concat('...')}
													</p>
												</Tooltip>
											</Typography>
										</Box>
									</CardContent>
								</Card>
							</Grid>
						}
						<Grid item xs={12} md={subActivityCategory ? 6 : 3}>
							<Card>
								<CardContent >
									<Box className='text-center py-10'>
										<Typography variant="h3" className='mb-2'>
											Total Biaya Material
										</Typography>
										<Typography sx={{ fontSize: 22, color: 'black' }} className='font-bold'>
											<Tooltip title={rupiah?.format(budgetingData?.totalCost?.totalMaterialCost || 0)}>
												<p>
													{(budgetingData?.totalCost?.totalMaterialCost || 0)?.toString().length < 10 ? rupiah?.format(budgetingData?.totalCost?.totalMaterialCost || 0) : rupiah?.format(budgetingData?.totalCost?.totalMaterialCost || 0)?.slice(0, 13)?.concat('...')}
												</p>
											</Tooltip>
										</Typography>
									</Box>
								</CardContent>
							</Card>
						</Grid>
					</Grid>
				</>
				:
				<EmptyStateModule orgName='budget' moduleName='budget' {...props} />
			}
			{budgetingLoading &&
				<CircularIndeterminate />
			}

			{statusNetwork === 'Offline' &&
				<ConfirmationDialog
					disableOuterClick
					variant={'error'}
					open={openErr}
					title={'Periksa internet atau server anda'}
					onClickOuterDialog={() => setErr(false)}
					primaryButtonProps={{
						label: 'Ok',
						onClick: () => {
							setErr(false)
						}
					}}
				/>
			}
		</Container>
	)
}

const BudgetingPlanScreenFinal: React.FC<ComponentProps> = props => {
	const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
	const access = {
		report: {
			reportPlanBudget: useAccessValue(roleModules, Access.REPORT_PLAN_BUDGET),
		},
	}
	useEffect(() => {
		if (access?.report?.reportPlanBudget === false) {
			props?.router?.replace("/404")
		}
	}, [access?.report?.reportPlanBudget])
	return (
		access?.report?.reportPlanBudget ?
			<BudgetingPlanScreen {...props} />
			:
			<></>
	)
}

export default withRouter(BudgetingPlanScreenFinal);