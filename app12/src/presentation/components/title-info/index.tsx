import React from "react"
import {ComponentProps} from "@app/model/ComponentProps"
import {makeStyles} from "@mui/styles"
import {isMobile} from "react-device-detect"
import {Theme} from "@mui/material"
import {Typography, TypographyProps} from "@mui/material"


const useStyles = makeStyles((theme: Theme) => ({
  heading: {fontWeight: 700, },

}))

interface IPTitleInfo extends TypographyProps {
  title: string
  zeroMargin?: boolean
}

export default function TitleInfo(props: IPTitleInfo) {
  const c = useStyles()

  return (
    <div style={{marginBottom: props.zeroMargin ? 0 : isMobile ? 16 : 14}}>
      <Typography className={c.heading} style={{fontSize: "14px"}}>
        <b style={{fontWeight: 700}}>{props.title}</b>
      </Typography>
    </div>
  )
}
