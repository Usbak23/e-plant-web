import React from "react";
import { makeStyles, createStyles } from "@mui/styles";
import { Theme } from '@mui/material/styles'
import CircularProgress from "@mui/material/CircularProgress";

const useStyles = makeStyles((theme: Theme) =>
  createStyles({
    root: {
      display: "flex",
      "& > * + *": {
        marginLeft: theme.spacing(2)
      },
      position: "absolute",
      width: "100%",
      top: 0,
      height: "100%",
      justifyContent: "center",
      alignItems: "center",
      color: 'inherit',
      size: 20
    }
  })
);

const CircularIndeterminate = () => {
  const classes = useStyles();

  return (
    <div className={classes.root}>
      <CircularProgress />
    </div>
  );
}

export default CircularIndeterminate
