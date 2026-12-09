import { Typography, Grid } from "@mui/material";
import { withStyles } from '@mui/styles'

interface PageTitleProps {
  heading?: string
  subHeading?: string
}
// MuiTypography-root MuiTypography-h3 MuiTypography-gutterBottom css-1x575ko-MuiTypography-root

const PageTitle: React.FC<PageTitleProps> = ({
  heading = '',
  subHeading = '',
  ...rest
}) => {
  return (
    <Grid container justifyContent="space-between">
      <Grid item>
        <Typography variant="h3" component="h3" gutterBottom style={{ fontWeight: 700, fontSize: 30 }}>
          {heading}
        </Typography>
        <Typography variant="subtitle2">
          {subHeading}
        </Typography>
      </Grid>
    </Grid>
  )
}

export default PageTitle


