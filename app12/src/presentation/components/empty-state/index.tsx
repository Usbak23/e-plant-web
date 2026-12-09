import { ComponentProps } from '@app/model/ComponentProps'
import React from 'react'
import makeStyles from '@mui/styles/makeStyles'
import { Theme } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import { EmptyState } from "@app/presentation/components/icons"

const useStyles = makeStyles((theme: Theme) => ({
  td: { borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },
  th: { borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center" },
  emptyWrapper: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    flexFlow: "column",
    height: "70vh",
  }
}))
const propsMessage = {
  propsTakeCate: 'take-care'
}

const EmptyStateModule: React.FC<ComponentProps & { orgName?: string, moduleName?: string }> = props => {
  const classes = useStyles()
  return (
    <div>
      <div className={classes.emptyWrapper}>
        <div className={'mb-4'}>
          <EmptyState style={{ fontSize: 250 }} />
        </div>
        <div style={{ fontSize: "24px" }}><Typography variant="h2">{`Tidak ada data yang di tampilkan!`}</Typography></div>
        {/* `Pilih ${props.moduleName} atau buat data baru.` */}
        <div style={{ marginTop: "5px", textAlign: "center" }}><Typography variant="body1">Anda tidak memiliki data {`${props.orgName}` || ''} pada halaman ini.<br />{props.moduleName === '' ? 'Buat data baru sekarang?' : `Pilih ${props.moduleName} atau buat data baru.`}</Typography></div>

      </div>
    </div>
  )
}

export default EmptyStateModule