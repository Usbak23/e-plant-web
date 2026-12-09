import { Typography } from '@mui/material'
import React from 'react'

// Flag status
// 0: jauh dari target
// 1: mendekati target
// 2: mencapai target
// 3: melampaui target
// 4: jauh melampaui target

const FLAG_AND_COLOR = [
    {
        id: 0,
        label: 'Jauh Dari Target',
        backgroundColor: 'rgba(250, 212, 212, 0.3)',
        colorDarker: 'rgb(250, 212, 212)',
        colorText: '#EF2525'
    },
    {
        id: 1,
        label: 'Mendekati Target',
        backgroundColor: 'rgba(250, 233, 187, 0.3)',
        colorDarker: 'rgb(250, 233, 187)',
        colorText: '#F0B10D'
    },
    {
        id: 2,
        label: 'Mencapai Target',
        backgroundColor: 'rgba(170, 229, 221, 0.3)',
        colorDarker: 'rgba(170, 229, 221, 1)',
        colorText: '#00B098'
    },
    {
        id: 3,
        label: 'Melampaui Target',
        backgroundColor: 'rgba(58, 162, 244, 0.2)',
        colorDarker: 'rgba(58, 162, 244, 0.4)',
        colorText: '#3AA2F4'
    },
    {
        id: 4,
        label: 'Jauh Melampaui Target',
        backgroundColor: 'rgba(13, 96, 161, 0.3)',
        colorDarker: 'rgba(13, 96, 161, 0.5)',
        colorText: '#0D60A1'
    }
]


interface Props {
    className?: string
    title: string,
    value: string | number,
    unit: string, //satuan
    flag?: number
    additionalLabels?: { label: string, value: string | number }[]
}


const CardProductionInfoSimple = (props: Props) => {
    const flag = props?.flag != undefined ? FLAG_AND_COLOR[props.flag] : undefined
    const buildStyles = flag ? {
        backgroundColor: flag.backgroundColor,
        borderRadius: 8,
        padding: 24,

    } : {
        backgroundColor: 'rgba(156, 156, 156, 0.3)',
        borderRadius: 8,
        padding: 24,
    }

    const TargetView = () => (
        <div style={{
            backgroundColor: flag ? flag.colorDarker : 'rgba(156, 156, 156, 0.3)',
            borderRadius: 16,
            paddingRight: 16,
            paddingLeft: 16,
            paddingTop: 4,
            paddingBottom: 4
        }}>
            <Typography textAlign={'center'} fontWeight={'600'} color={flag ? flag.colorText : '#000'}>{flag?.label || '-'}</Typography>
        </div>
    )
    return (
        <div className={props?.className ? props?.className : 'flex flex-col flex-grow w-full'} style={buildStyles}>
            <div className='flex flex-row justify-between'>
                <Typography sx={{
                    display: "-webkit-box",
                    overflow: "hidden",
                    WebkitBoxOrient: "vertical",
                    WebkitLineClamp: 2
                }} className='flex' fontWeight={'700'} color={'#9C9C9C'}>{props.title}</Typography>
                {
                    props.flag != undefined && <TargetView />
                }

            </div>

            <div className='flex-row'>
                <Typography sx={{
                    display: "-webkit-box",
                    overflow: "hidden",
                    WebkitBoxOrient: "vertical",
                    WebkitLineClamp: 2
                }} fontSize={24} fontWeight={'700'} color='#000'>{props.value} {props.unit}</Typography>
            </div>

            <div className='flex-row flex justify-between'>
                {
                    (props?.additionalLabels != undefined && Array.isArray(props?.additionalLabels)) && props?.additionalLabels?.map((m: { label: string, value: string | number }, i: number) => (
                        <>
                            <Typography sx={{
                                display: "-webkit-box",
                                overflow: "hidden",
                                WebkitBoxOrient: "vertical",
                                WebkitLineClamp: 2
                            }}>{m.label}: {m.value} Kg</Typography>
                        </>


                    ))
                }
            </div>

        </div>
    )
}


export default CardProductionInfoSimple