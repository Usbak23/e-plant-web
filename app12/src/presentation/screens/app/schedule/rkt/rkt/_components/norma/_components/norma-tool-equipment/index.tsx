import React from 'react';
import Typography from '@mui/material/Typography';
import Button from '@app/presentation/components/button';
import Grid from '@mui/material/Grid';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Paper from '@mui/material/Paper';
import { useTable, usePagination } from 'react-table'
import { Container } from '@mui/material';
import { RktFormNormaType } from '@app/model/Rkt';
import SelectBox from '@app/presentation/components/select-box';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import { useMasterItemList, useMasterItemOptionsByCategory } from '@domain/redux/e-plantation/master-item/hook';
import { useCategoryOptions } from '@domain/redux/e-plantation/category-item/hook';
import { Theme } from "@mui/material/styles";
import makeStyles from "@mui/styles/makeStyles";

const useStyles = makeStyles((theme: Theme) => ({
  td: { borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center", padding: 0 },
  th: { borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center", padding: 5 },
}))
// Create an editable cell renderer
const EditableCell = ({
  value: initialValue,
  row: { index },
  column: { id },
  updateMyData, // This is a custom function that we supplied to our table instance
}: { value: any, row: any, column: any, updateMyData: any }) => {
  // We need to keep and update the state of the cell normally
  const [value, setValue] = React.useState(initialValue)

  const onChange = (e: any) => {
    setValue(e.target.value)
  }

  // We'll only update the external data when the input is blurred
  const onBlur = () => {
    updateMyData(index, id, value)
  }

  // If the initialValue is changed external, sync it up with our state
  React.useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  if (id === "itemMasterName") {
    return <Typography variant="body1" style={{ width: "150px" }}>{value}</Typography>
  } else {
    return <TextField required name={id} type="number" style={{ width: "150px", margin: 0 }} value={value} onChange={onChange} onBlur={onBlur} error={value < 0 ? true : false} helperText={value < 0 && "Tidak boleh kurang dari 0"} />
  }
}

const defaultColumn = {
  Cell: EditableCell,
}

function Tables({ columns, data, updateMyData, skipPageReset }: { columns: any, data: any, updateMyData: any, skipPageReset: any }) {
  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    prepareRow,
    page,
    canPreviousPage,
    canNextPage,
    pageOptions,
    pageCount,
    gotoPage,
    nextPage,
    previousPage,
    setPageSize,
    setHiddenColumns,
    state: { pageIndex, pageSize },
  } = useTable(
    {
      columns,
      data,
      defaultColumn,
      autoResetPage: !skipPageReset,
      updateMyData,
    },
    usePagination
  )
  const s = useStyles()

  React.useEffect(() => {
    const hiddenColumns = ['itemMasterId']
    setHiddenColumns(hiddenColumns);
  }, [data]);

  return (
    <>
      <TableContainer component={Paper}>
        <Table {...getTableProps()}>
          <TableHead style={{ background: "#E5E5E5" }} className={s.th}>
            {headerGroups.map(headerGroup => (
              // eslint-disable-next-line react/jsx-key
              <TableRow {...headerGroup.getHeaderGroupProps()} className={s.th}>
                {headerGroup.headers.map(column => (
                  // eslint-disable-next-line react/jsx-key
                  <TableCell className={s.th} {...column.getHeaderProps()}>{column.render('Header')}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableHead>
          <TableBody {...getTableBodyProps()}>
            {page.map((row, i) => {
              prepareRow(row)
              return (
                // eslint-disable-next-line react/jsx-key
                <TableRow {...row.getRowProps()} className={s.td}>
                  {row.cells.map((cell) => {
                    // eslint-disable-next-line react/jsx-key
                    return <TableCell className={s.td} style={cell.column.id === "itemMasterName" ? { background: "#F6F6F6" } : {}} {...cell.getCellProps()}>{cell.render('Cell')}</TableCell>
                  })}
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  )
}

const NormaToolEquipment = ({ values, formikProps }: { values: RktFormNormaType, formikProps: any }) => {
  const [data, setData] = React.useState<any>(() => values.itemMaster || [])
  const [selected, setSelected] = React.useState()
  const columns = React.useMemo(
    () => [
      {
        Header: 'itemMasterId',
        accessor: 'itemMasterId',
      },
      {
        Header: 'Nama Alat',
        accessor: 'itemMasterName',
      },
      {
        Header: ' Budget Unit/Tahun',
        accessor: 'qty',
      },
      {
        Header: 'Harga/Unit',
        accessor: 'price',
      },
      {
        Header: 'Aksi',
        accessor: 'action',
        Cell: ({ cell }: { cell: any }) => (
          <button value={cell.row.values.name} type="button" onClick={() => {
            const tmp = [...data];
            tmp.splice(cell.row.index, 1);
            setData(tmp);
          }}>
            <DeleteOutlineOutlinedIcon />
          </button>
        )
      },
    ],
    [data]
  )
  const [categoryItem, setCategoryItem] = React.useState("")
  const [masterItem, setMasterItem] = React.useState("")

  const [originalData] = React.useState(data)
  const [skipPageReset, setSkipPageReset] = React.useState(false)
  const updateMyData = (rowIndex: any, columnId: any, value: any) => {
    setSkipPageReset(true)
    if (data.length > 0) {
      setData((old: any) =>
        old.map((row: any, index: any) => {
          if (index === rowIndex) {
            return {
              ...old[rowIndex],
              [columnId]: value,
            }
          }
          return row
        })
      )
    }
  }
  const categoryItemOptions = useCategoryOptions()
  const masterItemOptions = useMasterItemOptionsByCategory(categoryItem)
  const masterItemList = useMasterItemList()
  const resetData = () => setData(originalData)
  React.useEffect(() => {
    setSkipPageReset(false)
    formikProps?.setValues({ ...values, itemMaster: data })
  }, [data])
  React.useEffect(() => {
    if (values.organizationId !== undefined) {
      setData(values.itemMaster)
    }
  }, [values])
  return (
    <Container >
      <Grid container spacing={8} className="px-16">
        <Grid item xs={12} md={4} lg={4}>
          <SelectBox
            id={'typeActivityId'}
            name={'typeActivityId'}
            label={'Kategori Item'}
            options={categoryItemOptions}
            placeholder={'Pilih Jenis Aktivitas'}
            value={categoryItem}
            onChange={(event) => {
              const value = event.target.value as string
              if (value !== categoryItem) {
                setCategoryItem(value)
                setMasterItem('')
              }
            }}
            required
          />
        </Grid>
        <Grid item xs={12} md={4} lg={4}>
          <SelectBox
            id={'masterItemId'}
            name={'masterItemId'}
            label={'Master Item'}
            disabled={categoryItem === ""}
            options={masterItemOptions}
            placeholder={'Pilih Master Item'}
            value={masterItem}
            onChange={(event) => {
              const value = event.target.value as string
              if (value !== masterItem) {
                setMasterItem(value)
              }
            }}
            required
          />
        </Grid>
        <Grid item xs={12} md={4} lg={4}>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-end", width: "100%", height: "100%" }}>
            <Button
              style={{ width: "100%", marginBottom: "5px" }}
              type="button"
              disabled={Boolean(!categoryItem || !masterItem)}
              onClick={() => setData([...data, {
                itemMasterId: masterItemList.filter((r) => r.id === masterItem).map(r => r.id).toString(),
                itemMasterName: masterItemList.filter((r) => r.id === masterItem).map(r => r.name).toString(),
                qty: 0,
                price: 0
              }])}
            >Tambah Norma Alat dan Perlengkapan</Button>
          </div>
        </Grid>
      </Grid>
      <div style={{ marginTop: 10 }}>
        {/* <Button className="my-2" style={{ float: "right" }} onClick={resetData}>Reset Data</Button> */}
        <Tables
          columns={columns}
          data={data}
          updateMyData={updateMyData}
          skipPageReset={skipPageReset}
        />
      </div>
    </Container>
  )
}

export default NormaToolEquipment