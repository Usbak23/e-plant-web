import {
  Add as AddIcon,
  Clear as ClearIcon,
  Check as CheckIcon, DeleteOutline, ChevronRight,
  Edit as EditIcon, SaveAlt, FilterList,
  FirstPage as FirstPageIcon,
  LastPage as LastPageIcon, ChevronLeft,
  Search as SearchIcon, ArrowUpward,
  Remove as RemoveIcon,
} from '@mui/icons-material'
import {SvgIconProps} from '@mui/material'
import { forwardRef } from "react"

const Add = forwardRef<any, SvgIconProps>((props, ref) => <AddIcon {...props} ref={ref} />)
Add.displayName = 'MaterialTableAddIcon'

const Check = forwardRef<any, SvgIconProps>((props, ref) => <CheckIcon {...props} ref={ref} />)
Check.displayName = 'MaterialTableCheckIcon'

const Clear = forwardRef<any, SvgIconProps>((props, ref) => <ClearIcon {...props} ref={ref} />)
Clear.displayName = 'MaterialTableClearIcon'

const Delete = forwardRef<any, SvgIconProps>((props, ref) => <DeleteOutline {...props} ref={ref} />)
Delete.displayName = 'MaterialTableDeleteIcon'

const DetailPanel = forwardRef<any, SvgIconProps>((props, ref) => <ChevronRight {...props} ref={ref} />)
DetailPanel.displayName = 'MaterialTableDetailPanelIcon'

const Edit = forwardRef<any, SvgIconProps>((props, ref) => <EditIcon {...props} ref={ref} />)
Edit.displayName = 'MaterialTableEditIcon'

const Export = forwardRef<any, SvgIconProps>((props, ref) => <SaveAlt {...props} ref={ref} />)
Export.displayName = 'MaterialTableExportIcon'

const Filter = forwardRef<any, SvgIconProps>((props, ref) => <FilterList {...props} ref={ref} />)
Filter.displayName = 'MaterialTableFilterIcon'

const FirstPage = forwardRef<any, SvgIconProps>((props, ref) => <FirstPageIcon {...props} ref={ref} />)
FirstPage.displayName = 'MaterialTableFirstPageIcon'

const LastPage = forwardRef<any, SvgIconProps>((props, ref) => <LastPageIcon {...props} ref={ref} />)
LastPage.displayName = 'MaterialTableLastPageIcon'

const NextPage = forwardRef<any, SvgIconProps>((props, ref) => <ChevronRight {...props} ref={ref} />)
NextPage.displayName = 'MaterialTableNextPageIcon'

const PreviousPage = forwardRef<any, SvgIconProps>((props, ref) => <ChevronLeft {...props} ref={ref} />)
PreviousPage.displayName = 'MaterialTablePreviousPageIcon'

const ResetSearch = forwardRef<any, SvgIconProps>((props, ref) => <ClearIcon {...props} ref={ref} />)
ResetSearch.displayName = 'MaterialTableResetSearchIcon'

const Search = forwardRef<any, SvgIconProps>((props, ref) => <SearchIcon {...props} ref={ref} />)
Search.displayName = 'MaterialTableSearchIcon'

const SortArrow = forwardRef<any, SvgIconProps>((props, ref) => <ArrowUpward {...props} ref={ref} />)
SortArrow.displayName = 'MaterialTableSortArrowIcon'

const ThirdStateCheck = forwardRef<any, SvgIconProps>((props, ref) => <RemoveIcon {...props} ref={ref} />)
ThirdStateCheck.displayName = 'MaterialTableThirdStateCheckIcon'

const ViewColumn = forwardRef<any, SvgIconProps>((props, ref) => <ViewColumn {...props} ref={ref} />)
ViewColumn.displayName = 'MaterialTableThirdViewColumnIcon'

const tableIcons = {
  Add,
  Check,
  Clear,
  Delete,
  DetailPanel,
  Edit,
  Export,
  Filter,
  FirstPage,
  LastPage,
  NextPage,
  PreviousPage,
  ResetSearch,
  Search,
  SortArrow,
  ThirdStateCheck,
  ViewColumn,
}

export default tableIcons