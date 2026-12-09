import React, {useRef} from 'react'
import {
  AutocompleteGetTagProps,
  Divider,
  IconButton,
  IconButtonProps,
  InputBase,
  InputBaseProps,
  Paper
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import SearchIcon from '@mui/icons-material/Search'
import CheckIcon from '@mui/icons-material/Check'
import CloseIcon from '@mui/icons-material/Close'
import {styled} from '@mui/material/styles'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import ListItemIcon from '@mui/material/ListItemIcon'
import PopoverIconButton from '@components/popover-icon-button'
import * as _ from 'lodash'

export type AdvancedSearch = {
  label: string
  value: string | null
}
export interface SearchBoxProps {
  onInputChange: InputBaseProps['onChange']
  onClickSearch: IconButtonProps['onClick']
  placeholder?: string
  className?: string
  onHitEnter?: InputBaseProps['onKeyUp']
  value?: string
  activeLabel?: AdvancedSearch['label']
  advancedSearches?: AdvancedSearch[]
  onChangeLabel?: (label: string) => void
  onClickDeleteChip?: (advancedSearch: AdvancedSearch) => void
  isAKP?: Boolean
  isSPB?: Boolean
  isBasisTakeCare?: Boolean
  isItemDetail?: Boolean
}
const SearchBox: React.FC<SearchBoxProps> = props => {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const value = props.value || ""
  const activeLabel = props.activeLabel
  const advancedSearches = props.advancedSearches
  const CheckList = (
    <ListItemIcon className={'ml-5 text-right justify-end'} sx={{color: 'inherit'}}>
      <CheckIcon fontSize={'small'} />
    </ListItemIcon>
  )

  React.useEffect(() => {
    if (props.onHitEnter)
      // @ts-ignore
      props.onHitEnter(null)
  }, [activeLabel])

  React.useEffect(() => {
  }, [advancedSearches])

  return (
    <Paper className={'grid w-full'} elevation={0} sx={{border: '1px solid #C4C4C4', backgroundColor: 'transparent', height: '34px'}}>
      <Stack direction="row" spacing={1}
        sx={{overflowX: 'auto', overflowY: 'hidden', paddingBottom: '32px', paddingTop: '16px', zIndex: 1}}
      >
        <div style={{display: "flex", alignItems: "center"}}>
          {
            (props.isAKP === true || props.isSPB || props.isBasisTakeCare) ?
              undefined
              :
              <PopoverIconButton
                active={Boolean(activeLabel)}
                Icon={<AddIcon sx={{color: '#79848B'}} />}
                iconButtonProps={{
                  className: 'rounded',
                  sx: {backgroundColor: '#EAEBEC', padding: "0", border: '0px', marginLeft: 1},
                }}
              >
                {({anchorEl, setAnchorEl, handleClose}) => {
                  const handleClickItem = (label: string) => {
                    if (props.onChangeLabel)
                      props.onChangeLabel(label)
                  }

                  if (advancedSearches) {
                    return (
                      <>
                        {advancedSearches.map((advanced, index) => {
                          return (
                            <MenuItem
                              key={advanced.label + index}
                              onClick={() => handleClickItem(advanced.label)}
                              sx={{
                                backgroundColor: activeLabel === advanced.label ? '#f5ecd3' : 'transparent',
                                color: activeLabel == advanced.label ? `#F0B10D` : 'inherit',
                              }}
                            >
                              <Typography sx={{color: 'inherit'}}>{`${advanced.label}`}</Typography>
                              {activeLabel === advanced.label ? CheckList : null}
                            </MenuItem>
                          )
                        })}
                      </>
                    )
                  }

                  return (
                    <></>
                  )
                }}
              </PopoverIconButton>
          }
          {advancedSearches &&
            advancedSearches
              .filter((advanced) => !_.isNil(advanced.value))?.length > 0 && <Divider orientation={'vertical'} sx={{height: 28, m: 0.5}} />}

          {advancedSearches ?
            advancedSearches
              .filter((advanced) => !_.isNil(advanced.value))
              .map((advanced, index) => (
                <Chip
                  key={advanced.label + index}
                  className={'rounded mr-1'}
                  label={`${advanced.label} | ${advanced?.value || ''}`}
                  size={'small'}
                  onDelete={() => {
                    if (props.onClickDeleteChip) {
                      props.onClickDeleteChip(advanced)
                    }
                  }}
                />
              ))
            : null}
          <Divider orientation={'vertical'} sx={{height: 28, m: 0.5}} />
        </div>

        <InputBase
          {...(props.value ? {value: value} : {})}
          className={'flex-grow'}
          sx={{minWidth: 300}}
          placeholder={props.isItemDetail ? 'Masukan Kode Kegiatan, Nama Kegiatan, Lokasi' : 'Masukan kata kunci'}
          onChange={props.onInputChange}
          onKeyUp={(event) => {
            if (event.key == 'Enter') {
              if (props.onHitEnter) {
                props.onHitEnter(event)
              }
              if (buttonRef.current) {
                setTimeout(() => buttonRef.current?.click(), 200)
              }
            }
          }}
          endAdornment={
            <>
              <Divider orientation={'vertical'} sx={{height: 28, m: 0.5}} />
              <IconButton size={'small'} onClick={props.onClickSearch} ref={buttonRef}>
                <SearchIcon sx={{color: '#79848B'}} />
              </IconButton>
            </>
          }
        />
      </Stack>
    </Paper>
  )
}

export default SearchBox


interface TagProps extends ReturnType<AutocompleteGetTagProps> {
  label: string;
}
function Tag(props: TagProps) {
  const {label, onDelete, ...other} = props;
  return (
    <div {...other}>
      <span>{label}</span>
      <CloseIcon onClick={onDelete} />
    </div>
  );
}

const StyledTag = styled(Tag)<TagProps>(
  () => `
  display: flex;
  align-items: center;
  height: 24px;
  margin: 2px;
  line-height: 22px;
  background-color: #fafafa;
  border: 1px solid #e8e8e8;
  border-radius: 2px;
  box-sizing: content-box;
  padding: 0 4px 0 10px;
  outline: 0;
  overflow: hidden;

  &:focus {
    border-color: #40a9ff;
    background-color: #e6f7ff;
  }

  & span {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  & svg {
    font-size: 12px;
    cursor: pointer;
    padding: 4px;
  }
`,
);

