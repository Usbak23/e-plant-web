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
import { dotFormat, fixedIntoThreeNumbers } from '@app/presentation/utils/data'
import SelectBox from '@app/presentation/components/select-box'
import SectionTable from './_components/SectionTable'
import ListItemText from '@mui/material/ListItemText'
import CircularIndeterminate from '@app/presentation/components/loading/loading';
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const useStyles = makeStyles((theme: Theme) => ({
	rotate: {
		transform: "rotate(180deg)"
	},
	tableRow: { borderWidth: 0.5, borderColor: "#E5E5E5", borderLeft: 0, borderRight: 0 },
}))

const ExportButton: React.FC<ComponentProps> = props => {
	const statusNetwork = networkStatus()

	const { data, loading, error } = props?.db?.ePlantation?.rkt?.exportCsvStatus || { data: [], loading: false, error: null }
	const [openError, setError] = React.useState(false)
	const q = props.router.query as { organizationId: string, year: string }
	const year = q?.year ? new Date(q?.year)?.getFullYear()?.toString() : new Date()?.getFullYear()?.toString()
	const [open, setOpen] = React.useState(false)
	const handleClick = async () => {
		try {
			await props.dispatch.ePlantation.rkt.exportRktCsv({ organizationId: q?.organizationId, year: year }).unwrap()
			setOpen(false)
		} catch (e) {
			setOpen(false)
			setError(true)
		}
	}
	useEffect(() => {
		return () => {
			props.dispatch.ePlantation.rkt.clearStateExportRktCsv()
		}
	}, [])
	return (
		<div style={{ display: "flex", justifyContent: "flex-end", marginTop: 30, marginBottom: 30 }}>
			<LoadingButton loading={loading} onClick={() => setOpen(true)} variant={'contained'} className={'whitespace-nowrap'}>Unduh Rencana Kerja Tahunan</LoadingButton>
			<ConfirmationDialog
				open={open}
				title={'Anda yakin akan Unduh Rencana Kerja Tahunan?'}
				message={'Data Rencana Kerja Tahunan akan diekspor dalam format.xlsx'}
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
					onClickOuterDialog={() => setError(false)}
				/>
				:
				<ConfirmationDialog
					open={openError}
					title={error?.message || 'Error'}
					variant={error?.severity || 'error'}
					onClickOuterDialog={() => setError(false)}
				/>
			}
		</div>
	)
}


const RKTSummaryScreen: React.FC<ComponentProps> = props => {
	const router = useRouter()
	const query = router.query as { organizationId: string, year: string }
	const orgDetail = props.db.ePlantation.organization.organizationDetail?.data
	const { data, loading, error } = props.db.ePlantation.rkt.getSummaryRktStatus

	const subActivitiesAll = props.db.ePlantation.rkt.getRktPagingStatus?.data?.docs?.map((e: any) => {
		return {
			id: e?.subActivity?.id,
			value: e?.subActivity?.id,
			displayValue: e?.subActivity?.name
		}
	}) || []

	const subActivities = [...new Map(subActivitiesAll.map((item: any) =>
		[item['id'], item])).values()];


	// @ts-ignore
	const defaultSubActivity = subActivities.length > 0 ? subActivities[0]?.value : ''
	const [subActivity, setSubActivity] = useState('')

	// const organizationId = q.id && q.id.includes("&&") ? q.id?.split('&&')[0] : ''
	// const orgParam = q?.id && q?.id.includes("&&") ? q?.id?.split("&&")[1] : ''
	// const OrganizationName = orgParam ? orgParam.split(' - ')[0] : ''
	// const yearParams = orgParam && orgParam.includes(" - ") ? orgParam?.split(" - ")[1] : ''
	const yearParam = query?.year?.split("T")[0]
	useEffect(() => {
		if (subActivity) {
			props.dispatch.ePlantation.rkt?.getSummaryRkt({
				subActivityId: subActivity,
				year: yearParam?.split("-")[0],
				organizationId: query.organizationId,
			})
		}
	}, [subActivity])

	useEffect(() => {
		if (defaultSubActivity && subActivity.length === 0) {
			setSubActivity(defaultSubActivity)
		}
	}, [defaultSubActivity, subActivities])

	useEffect(() => {
		if (yearParam?.split("-")[0], query?.organizationId) {
			props.dispatch.ePlantation.rkt.getRktPaging({
				year: yearParam?.split("-")[0],
				organization: query?.organizationId,
				limit: 999999999,
				page: 1
			})
		}
	}, [yearParam?.split("-")[0], query?.organizationId])



	return (
		<Container maxWidth={false}>
			<ExportButton {...props} />
			<Box style={{ borderRadius: 22, background: "white", padding: 34, marginBottom: 30, }}>
				<Typography className={'font-semibold whitespace-nowrap mb-1'} sx={{ fontSize: 20 }}>Rencana Kerja Tahunan {yearParam?.split("-")[0]}</Typography>
				<Typography className={'whitespace-nowrap'} sx={{ fontSize: 14 }}>{orgDetail?.name}</Typography>
				<Grid container>
					<Grid item xs={12} md={3} style={{ margin: 0, marginTop: 80 }}>
						<SelectBox
							id="subActivity"
							label={'Sub Aktivitas'}
							onChange={(event, elm) => {
								setSubActivity(event.target.value as string)
							}}
							value={subActivity}
							// @ts-ignore
							options={subActivitiesAll}
							formControlProps={{ style: { marginTop: 0, marginBottom: 16 } }}
						/>
					</Grid >
					<div className={'flex-grow'} />
					<Grid item xs={12} md={1} style={{ marginTop: 70 }}>
						<Grid container spacing={1} className='ml-4'>
							<Grid item xs={12} display="flex" alignItems="flex-end">
								<ListItemText
									primaryTypographyProps={{ variant: 'subtitle1', gutterBottom: true, color: "#000" }}
									secondaryTypographyProps={{
										variant: 'subtitle1', fontStyle: 'normal', color: '#F0B10D'
									}}
									primary="Total Tonase"
									// @ts-ignore
									secondary={fixedIntoThreeNumbers((data?.totalTonnage?.total) || 0)}
								/>
							</Grid>
						</Grid>
					</Grid>
				</Grid >
				{
					<>
						<SectionTable
							title="Total Tonase"
							rightTitle="Total Tonase"
							// @ts-ignore
							rightValue={fixedIntoThreeNumbers(data?.totalTonnage?.total || 0)}
							// @ts-ignore
							data={data?.totalTonnage?.dataTonnnage} />
						<SectionTable
							title="Tenaga Kerja"
							withSummary
							// @ts-ignore
							data={data?.workers?.map(e => ({ ...e, name: e?.subActivity?.name }))} />
						<SectionTable
							title="Material"
							withSummary
							// @ts-ignore
							data={data?.materials?.map(e => ({ ...e, name: e?.rawMaterial?.name }))} />
						<SectionTable
							title="Alat"
							withSummary
							// @ts-ignore
							data={data?.itemMasters?.map(e => ({ ...e, name: e?.itemMaster?.name }))} />
					</>

				}
			</Box >
		</Container >
	)
}

const RKTSummaryScreenFinal: React.FC<ComponentProps> = props => {
	const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
	const access = {
		schedule: {
			rktRead: useAccessValue(roleModules, Access.RKT_READ),
		},
	}
	useEffect(() => {
		if (access?.schedule?.rktRead === false) {
			props?.router?.replace("/404")
		}
	}, [access?.schedule?.rktRead])

	return (
		access?.schedule?.rktRead ?
			<RKTSummaryScreen {...props} />
			:
			<></>
	)
}

export default RKTSummaryScreenFinal
