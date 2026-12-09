import React from 'react'
import { Typography, TypographyProps } from '@mui/material'
import { isMobile } from 'react-device-detect'
import Skeleton from '@mui/material/Skeleton'
import { ComponentProps } from '@app/model/ComponentProps'

interface IPItemInfo extends TypographyProps {
    name?: string
    value?: string | JSX.Element | number
    loading?: boolean
    zeroMargin?: boolean
    vertical?: boolean
}


export default function ItemInfo(props: IPItemInfo) {
    const loading = props?.loading ? props?.loading : false
    return (
        <div
            style={{
                marginTop: props?.zeroMargin ? 0 : isMobile ? 16 : 14,
                display: 'flex',
                flexDirection: props?.vertical ? 'column' : 'row',
                maxWidth: '500px'
            }}
            className={props?.className}
        >
            <Typography style={{ flex: 1 }} variant={'subtitle2'}>{props.name}</Typography>
            {
                loading ?
                    (
                        <Skeleton width={150} />
                    )
                    :
                    // pl-4
                    <Typography style={{ fontSize: '13px', flex: 1 }} className={`${props?.vertical ? '' : 'pl-4'} pb-3 font-semibold`}>
                        <b>{props?.value || '-'}</b>
                    </Typography>
            }
        </div>
    )
}