import { ComponentProps } from '@app/model/ComponentProps'
import React, { useEffect } from 'react'
import Grid from '@mui/material/Grid';
import { Theme } from '@mui/material/styles';
import makeStyles from '@mui/styles/makeStyles'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent';
import * as _ from 'lodash'
import { months } from '@app/presentation/utils/data';

export interface DataI {
  achieved?: number
  achievement?: any
  target?: any
  isHarvest?: boolean
  index?: number
}

const useStyles = makeStyles(() => ({
  root: {
    display: 'flex',
    height: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    '@media (max-width: 959px)': {
      flexDirection: 'column',
    }
  }
}))

const RKHSummary: React.FC<ComponentProps> = props => {
  const c = useStyles()
  const dateRKH = props.db?.ePlantation?.rkh?.rkhDetail?.data?.rkh?.dateRkh
  const monthNumberRKH = dateRKH?.split('-')[1]
  const yearNumberRKH = _.toNumber(dateRKH?.split('-')[0])
  const monthNameToIndexRKH = _.toNumber(months.indexOf(`${props.router.query.month}`)) + 1
  const month = !props.router.query?.month ? monthNumberRKH : _.toString(monthNameToIndexRKH)
  const year = !props.router?.query?.year ? yearNumberRKH : props.router?.query?.year
  useEffect(() => {
    if (props.router.query.divisionId && month && year) {
      props.dispatch.ePlantation.rkh.getRKHPaging({ division: props.router.query.divisionId, limit: 10, page: 1, month: month, year: year }).unwrap()
    }
  }, [props.router.query.divisionId, month, year])
  const { data } = props.db.ePlantation.rkh.rkhPaging
  const itemsHarvestTakeCare: DataI[] = [
    {
      achieved: data?.harvest?.achieved,
      achievement: data?.harvest?.harvestAchievement,
      target: data?.harvest?.target,
      isHarvest: true,
      index: 1
    },
    {
      achieved: data?.takeCare?.achieved,
      achievement: data?.takeCare?.takeCareAchievement,
      target: data?.takeCare?.target,
      isHarvest: false,
      index: 2,
    }
  ]

  const renderPaper: React.FC<DataI> = ({ achieved, achievement, target, isHarvest, index }) => (
    <Card style={{
      background: isHarvest ? 'linear-gradient(to left, #ffda7d, #f0b10d)' : 'linear-gradient(to left,#7bd59f, #12B053CC)',
      color: "white",
      borderRadius: 8,
      boxShadow: "0px 4px 10px 0px #00000026"
    }}>
      <CardContent>
        <p style={{ fontSize: 15 }}>{isHarvest ? "Pencapaian Panen" : "Pencapaian Rawat"}</p>
        <p style={{ fontSize: 25, fontWeight: "bold" }}>{achievement === null || !achievement ? `-` : `${achievement} %`}</p>
        <div style={{ display: "flex", marginTop: 15 }}>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: 12 }}>Target</p>
            <p style={{ fontSize: 15, fontWeight: 600 }}>{isHarvest ? (_.isUndefined(target) ? `Kg` : `${target} Kg`) : (_.isUndefined(target) ? 'Ha' : `${target} Ha`)}</p>
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: 12 }}>Tercapai</p>
            <p style={{ fontSize: 15, fontWeight: 600 }}>{isHarvest ? (_.isUndefined(achieved) ? 'Kg' : `${achieved} Kg`) : (_.isUndefined(achieved) ? 'Ha' : `${achieved} Ha`)} </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <Grid container spacing={2} className={`${c.root} pb-4`}>
      {
        itemsHarvestTakeCare.map((item, index) => (
          <Grid item xs={12} md={6} key={item.index}>
            {renderPaper(item)
            }
          </Grid>
        ))
      }
    </Grid >
  )

}

export default RKHSummary