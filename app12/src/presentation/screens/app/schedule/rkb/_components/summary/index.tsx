import { ComponentProps } from '@app/model/ComponentProps'
import React, { useEffect, useState } from 'react'
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import { Theme } from '@mui/material/styles'
import { makeStyles } from '@mui/styles'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import LoadingButton from '@mui/lab/LoadingButton'
import * as _ from 'lodash'
import { useRouter } from "next/router";
import { dotFormat, months, } from '@app/presentation/utils/data'
import SelectBox from '@app/presentation/components/select-box'
import SectionTable from './_components/SectionTable'
import { OptionProps } from '@app/model/Base'
import ListItemText from '@mui/material/ListItemText'
import { rupiah } from '@app/presentation/utils/data'
import { useTypeSubActivityRKBSummary } from '@domain/redux/e-plantation/rkt/hook'
import RKBTableContext, { RKBTableContextType } from '../list-rkb/context'
import { TableState } from '@domain/utils/hooks/material-table'
import { RKBPagingParams, RKBType } from '@app/model/RKB'
import Button from '@mui/material/Button'

import { toString } from 'lodash'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const useStyles = makeStyles((theme: Theme) => ({
	rotate: {
		transform: "rotate(180deg)"
	},
	tableRow: { borderWidth: 0.5, borderColor: "#E5E5E5", borderLeft: 0, borderRight: 0 },
	customDisable: {
		"& .MuiInputBase-input.Mui-disabled": {
			"-webkit-text-fill-color": "rgba(0, 0, 0, 0.38)",
			color: '#515151',
			background: "#E5E5E5",
			borderRadius: 'inherit',
			variant: 'outlined'
		},
		"&  .MuiFormLabel-root.Mui-disabled": {
			color: "#24272B"
		},
		"& .MuiSvgIcon-root": {
			display: "none !important"
		}
	},
}))



const ExportButton: React.FC<ComponentProps> = props => {
	const statusNetwork = networkStatus()

	const { data, loading, error } = props.db?.ePlantation?.rkb?.exportRKBStatus
	const { state } = React.useContext<RKBTableContextType>(RKBTableContext)
	const [openError, setOpenError] = React.useState(false)
	const q = props.router.query as { divisionId: string, year: string, month: string }
	const [open, setOpen] = React.useState(false)
	const monthIndex = months.indexOf((q.month)) + 1
	const stringMonthIndex = toString(monthIndex)
	const objectSubActivityId = () => {
		if (state?.params?.subActivityId === "" || state?.params?.subActivityId === undefined) {
			return {
				divisionId: q?.divisionId,
				year: q?.year,
				month: stringMonthIndex,
			}
		}
		return {
			divisionId: q?.divisionId,
			year: q?.year,
			month: stringMonthIndex,
			subActivityId: state?.params?.subActivityId!
		}
	}
	const objExportParams = objectSubActivityId()
	const handleClick = async () => {
		try {
			await props.dispatch.ePlantation.rkb?.exportRKBXls(objExportParams).unwrap()
			setOpen(false)
		} catch (e) {
			setOpen(false)
			setOpenError(true)
		}
	}
	useEffect(() => {
		return () => {
			props.dispatch.ePlantation.rkb.clearStateExportRKBXls()
		}
	}, [])
	return (
		<div style={{ display: "flex", justifyContent: "flex-end", marginTop: 30, marginBottom: 30 }}>
			<LoadingButton
				loading={loading}
				onClick={() => setOpen(true)}
				variant={'contained'}
				className={'whitespace-nowrap'}
			>Unduh Rencana Kerja Bulanan</LoadingButton>
			<ConfirmationDialog
				open={open}
				title={'Anda yakin akan Unduh Rencana Kerja Bulanan?'}
				message={'Data Rencana Kerja Bulanan akan diekspor dalam format.xlsx'}
				onClickOuterDialog={() => setOpen(true)}
				variant={'warning'}
				primaryButtonProps={{
					label: 'Unduh',
					onClick: () => handleClick()
				}}
				secondaryButtonProps={{
					label: 'Batal',
					onClick: () => setOpen(false)
				}}
			/>
			{statusNetwork === 'Offline' ?
				<ConfirmationDialog
					open={openError}
					title={'Periksa internet atau server anda'}
					variant={error?.severity || 'error'}
					onClickOuterDialog={() => setOpenError(false)}
				/>
				:
				<ConfirmationDialog
					open={openError}
					title={error?.message || 'Error'}
					variant={error?.severity || 'error'}
					onClickOuterDialog={() => setOpenError(false)}
				/>
			}
		</div>
	)
}


const RKBSummaryScreen: React.FC<ComponentProps> = props => {
	const router = useRouter()
	const [state, updateContext] = React.useState<TableState<RKBType, Partial<RKBPagingParams>>>({ refreshKey: 0 })
	const q = router.query as { divisionId: string, year: string, month: string }
	const monthIndex = months.indexOf((q.month)) + 1
	const stringMonthIndex = toString(monthIndex)
	const dataDetail = props.db.ePlantation.rkb.rkbSummary?.data
	const orgId2 = props.db.ePlantation.division?.divisionDetail?.data
	const [subActivity, setSubActivity] = useState('')
	const [typeSubActivity, selectTypeSubActivity] = React.useState("Semua")
	const optionTypeSubactivity = useTypeSubActivityRKBSummary()
	const c = useStyles()
	const subActivitiesAll = props.db.ePlantation.rkb.rkbSummary?.data?.docs?.map((e: any) => {
		return {
			id: e?.subActivity?.id,
			value: e?.subActivity?.id,
			displayValue: e?.subActivity?.name
		}
	}) || []
	const useSubActivitiOptionsByCategoryNorma = (category?: string): OptionProps<string, string, string>[] => {
		const categories = props.db.ePlantation.baseAndNorm.listNormSubActivity?.data
		const data = categories?.activity?.filter(e => e?.subActivity?.category === category)?.map(e => ({
			id: e.subActivity?.id || "",
			value: e.subActivity?.id || "",
			displayValue: e.subActivity?.name || ""
		}))
		return data || []
	}
	const optionSubactivity = useSubActivitiOptionsByCategoryNorma(typeSubActivity)
	const subActivities = [...new Map(subActivitiesAll.map((item: any) =>
		[item['id'], item])).values()];

	// @ts-ignore
	const defaultSubActivity = subActivities.length > 0 ? subActivities[0]?.value : ''


	useEffect(() => {
		if (defaultSubActivity && subActivity.length === 0) {
			setSubActivity(defaultSubActivity)
		}
	}, [defaultSubActivity, subActivities])

	useEffect(() => {
		if (q?.divisionId && q?.month && q?.year && state?.params?.subActivityId) {
			props.dispatch.ePlantation.rkb.getRKBSummary({
				year: q?.year,
				subActivityId: state?.params?.subActivityId,
				divisionId: q?.divisionId,
				month: stringMonthIndex
			})
		} else if (q?.divisionId && q?.month && q?.year) {
			props.dispatch.ePlantation.rkb.getRKBSummary({
				year: q?.year,
				divisionId: q?.divisionId,
				month: stringMonthIndex
			})
		}
	}, [q?.divisionId, q?.month, q?.year, state?.params?.subActivityId, state?.params?.typeSubActivityId])

	useEffect(() => {
		return () => {
			updateContext({
				...state,
				refreshKey: state?.refreshKey + 1,
			})
		}
	}, [typeSubActivity])

	useEffect(() => {
		if (orgId2?.organization?.id) {
			props?.dispatch?.ePlantation?.baseAndNorm?.getNormSubActivityList({ organizationId: orgId2?.organization?.id, year: parseInt(q?.year) })
			props?.dispatch?.ePlantation?.baseAndNorm?.getNormMaterialList({ organizationId: orgId2?.organization?.id, year: parseInt(q?.year) })
		}
	}, [orgId2])

	useEffect(() => {
		return () => {
			updateContext({
				...state,
				refreshKey: 0,
				params: { ...state.params, typeSubActivityId: "", subActivityId: "" }
			})
		}
	}, [])
	useEffect(() => {
		return () => {
			updateContext({
				...state,
				refreshKey: 0,
				params: { ...state.params, typeSubActivityId: "", subActivityId: "" }
			})
		}
	}, [])
	return (
		<Container maxWidth={false} className={'mt-16'}>
			<RKBTableContext.Provider value={{ state, updateContext }}>
				<Box style={{ borderRadius: 22, background: "white", padding: 34, marginBottom: 30, }}>
					<div className={'flex-col md:flex-row flex'}>
						<Box>
							<Typography className={'font-semibold whitespace-nowrap mb-1'} sx={{ fontSize: 20 }}>{`Rencana Kerja Bulanan ${q?.month} ${q?.year || ''}`}</Typography>
							<Typography className={'font-semibold whitespace-nowrap mb-1'} sx={{ fontSize: 16 }}>{`${dataDetail?.rkb?.division?.organization?.name || orgId2?.organization?.name || ''}`}</Typography>
						</Box>
						<div className={"flex-grow"} />
						<ExportButton {...props} />
					</div>
					<div className={'mt-12'} />
					<Grid container spacing={2}>
						<Grid item xs={12} md={3}>
							<SelectBox
								id={'typeSubActivity'}
								name={'typeSubActivity'}
								onChange={(event) => {
									const val = event.target.value as string
									if (val !== "") {
										selectTypeSubActivity(val)
										setSubActivity('')
										props.dispatch.ePlantation.rkb.clearStateCreateRKBSummary()
										updateContext({
											...state,
											params: { ...state.params, typeSubActivityId: val, subActivityId: "" }
										})
									}
								}}
								value={typeSubActivity}
								label={'Jenis Sub Aktivitas'}
								options={optionTypeSubactivity}
								formControlProps={{ style: { marginTop: 0, marginBottom: 16 } }}
							/>
						</Grid>
						<Grid item xs={12} md={3} >
							<SelectBox
								id="subActivity"
								label={'Sub Aktivitas'}
								onChange={(event, elm) => {
									const val = event.target.value as string
									setSubActivity(event.target.value as string)
									updateContext({
										...state,
										params: { ...state.params, subActivityId: val }
									})
								}}
								className={(typeSubActivity === "" || typeSubActivity === "Semua") ? c?.customDisable : ""}
								disabled={typeSubActivity === "" || typeSubActivity === "Semua"}

								value={subActivity}
								// @ts-ignore
								options={optionSubactivity}
								placeholder={'Pilih Sub Aktivitas'}
								formControlProps={{ style: { marginTop: 0, marginBottom: 16 } }}
							/>
						</Grid >
						<Grid item xs={1} />
						<Grid item xs={12} md={5} className={"-mt-1"}>
							<Grid container spacing={3}>
								<Grid item xs={12} md={4} display="flex" alignItems="flex-start">
									<ListItemText
										primaryTypographyProps={{ variant: 'subtitle1', gutterBottom: true, color: "#000" }}
										secondaryTypographyProps={{
											variant: 'subtitle1', fontStyle: 'normal', color: '#F0B10D'
										}}
										primary="Total Biaya Per Kg"
										// @ts-ignore
										secondary={(isNaN(dataDetail?.rkb?.totalCostPerKg)) ? rupiah.format(0) : rupiah.format(dataDetail?.rkb?.totalCostPerKg)}
									/>
								</Grid>
								<Grid item xs={12} md={4} display="flex" alignItems="flex-start">
									<ListItemText
										primaryTypographyProps={{ variant: 'subtitle1', gutterBottom: true, color: "#000" }}
										secondaryTypographyProps={{
											variant: 'subtitle1', fontStyle: 'normal', color: '#F0B10D'
										}}
										primary="Total Biaya Per Ha"
										// @ts-ignore
										// 
										secondary={(isNaN(dataDetail?.rkb?.totalCostPerHa)) ? rupiah.format(0) : rupiah.format(dataDetail?.rkb?.totalCostPerHa)}
									/>
								</Grid>
								<Grid item xs={12} md={4} display="flex" alignItems="flex-start">
									<ListItemText
										primaryTypographyProps={{ variant: 'subtitle1', gutterBottom: true, color: "#000" }}
										secondaryTypographyProps={{
											variant: 'subtitle1', fontStyle: 'normal', color: '#F0B10D'
										}}
										primary="Total Biaya Rencana"
										// @ts-ignore
										secondary={isNaN(dataDetail?.rkb?.totalCostPlanning) ? rupiah.format(0) : rupiah.format(dataDetail?.rkb?.totalCostPlanning)}
									/>
								</Grid>
							</Grid>
						</Grid>
					</Grid>
					{
						typeSubActivity === 'Semua' && (
							<>
								<SectionTable
									title="Panen"
									// rightTitle="Total Tonase"
									// @ts-ignore
									rightValue={dotFormat(dataDetail?.totalTonnage?.total || 0)}
									withSummary
									// @ts-ignore
									data={dataDetail?.harvest?.map(e => ({ ...e, name: e?.subActivity?.name }))} />
								<SectionTable
									title="Rawat"
									withSummary
									// @ts-ignore
									data={dataDetail?.takeCare?.map(e => ({ ...e, name: e?.subActivity?.name }))} />
								<SectionTable
									title="Material"
									withSummary
									// @ts-ignore
									data={dataDetail?.material?.map(e => ({ ...e, name: e.rawMaterial?.name }))} />
							</>
						)
					}
					{
						typeSubActivity === 'Panen' && (
							<SectionTable
								title="Panen"
								// rightTitle="Total Tonase"
								// @ts-ignore
								rightValue={dotFormat(dataDetail?.totalTonnage?.total || 0)}
								withSummary
								// @ts-ignore
								data={dataDetail?.harvest?.map(e => ({ ...e, name: e?.subActivity?.name }))} />
						)
					}
					{
						typeSubActivity === 'Rawat' && (
							<>
								<SectionTable
									title="Rawat"
									withSummary
									// @ts-ignore
									data={dataDetail?.takeCare?.map(e => ({ ...e, name: e?.subActivity?.name }))} />
								<SectionTable
									title="Material"
									withSummary
									// @ts-ignore
									data={dataDetail?.material?.map(e => ({ ...e, name: e.rawMaterial?.name }))} />
							</>

						)
					}
				</Box>
			</RKBTableContext.Provider>
		</Container >
	)
}

const RKBSummaryScreenFinal: React.FC<ComponentProps> = props => {
	const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
	const access = {
		schedule: {
			rkbRead: useAccessValue(roleModules, Access.RKB_READ),
		},
	}
	useEffect(() => {
		if (access?.schedule?.rkbRead === false) {
			props?.router?.replace("/404")
		}
	}, [access?.schedule?.rkbRead])

	return (
		access?.schedule?.rkbRead ?
			<RKBSummaryScreen {...props} />
			:
			<></>
	)
}

export default RKBSummaryScreenFinal
