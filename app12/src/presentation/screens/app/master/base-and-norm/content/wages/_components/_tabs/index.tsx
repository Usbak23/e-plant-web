import React, {useState, Fragment} from 'react'
import {Tab, Tabs, Box, Typography} from '@mui/material';
import SectionTable, {SectionTableInterfaceUnit} from '../section-table';
import PanenTabWage from './PanenTabWage';
import {ComponentProps} from '@app/model/ComponentProps';
import TakeCareTabWage from './TakeCareTabWage';

export interface SectionTabUnit extends SectionTableInterfaceUnit { }

const DailyWagesEmployee: React.FC<SectionTabUnit & ComponentProps> = ({db, dispatch, router, ...props}) => {
    const [value, setValue] = useState(0)
    const handleChange = (event: React.SyntheticEvent, newValue: number) => {
        setValue(newValue)
    }

    return (
        <Fragment>
            <Tabs value={value} onChange={handleChange} >
                <Tab label={'Panen'} sx={{fontSize: '16px'}} {...a11yProps(0)} />
                <Tab label={'Rawat'} sx={{fontSize: '16px'}} {...a11yProps(1)} />
            </Tabs>
            <CustomTabPanel value={value} index={0}>
                <PanenTabWage db={db} dispatch={dispatch} router={router} />
            </CustomTabPanel>
            <CustomTabPanel value={value} index={1}>
                <TakeCareTabWage db={db} dispatch={dispatch} router={router} />
            </CustomTabPanel>
        </Fragment>
    )

}

interface TabPanelProps {
    children?: React.ReactNode;
    index: number;
    value: number;
}
function TabPanel(props: TabPanelProps) {
    const {children, value, index, ...other} = props;
    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`simple-tabpanel-${index}`}
            aria-labelledby={`simple-tab-${index}`}
            {...other}
        >
            {value === index && children}
        </div>
    );
}

function CustomTabPanel(props: TabPanelProps) {
    const {children, value, index, ...other} = props;

    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`simple-tabpanel-${index}`}
            aria-labelledby={`simple-tab-${index}`}
            {...other}
        >
            {value === index && (
                <Box sx={{p: 3}}>
                    <Typography>{children}</Typography>
                </Box>
            )}
        </div>
    );
}

function a11yProps(index: number) {
    return {
        id: `simple-tab-${index}`,
        'aria-controls': `simple-tabpanel-${index}`,
    };
}

export default DailyWagesEmployee