import { makeStyles } from "@mui/styles";
import { Theme } from "@mui/material";
import React from "react";

const useStyles = makeStyles((theme: Theme) => ({
  container: {
    display: "flex",
    alignItems: "center"
  },
  border: {
    borderBottom: "2px solid lightgray",
    width: "100%"
  },
  content: {
    paddingTop: theme.spacing(0.5),
    paddingBottom: theme.spacing(0.5),
    paddingRight: theme.spacing(2),
    paddingLeft: theme.spacing(2),
    fontWeight: 500,
    fontSize: 22,
    color: "lightgray"
  }
}));

const DividerWithText: React.FC = (): React.ReactElement => {
  const classes = useStyles();
  return (
    <div className={classes.container}>
      <div className={classes.border} />
      <div className={classes.border} />
    </div>
  );
};
export default DividerWithText;