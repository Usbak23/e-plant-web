import React, { useEffect, useMemo } from 'react'
import { flattenModulesTree, useModulesTree } from '@domain/redux/e-plantation/master/hook'
import CheckboxTree from 'react-checkbox-tree'
import CheckBoxIcon from '@mui/icons-material/CheckBox'
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank'
import IndeterminateCheckBoxIcon from '@mui/icons-material/IndeterminateCheckBox'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'
import { FormikProps } from 'formik'
import { RoleFormData } from '@app/model/Role'
import { FormControl, FormHelperText, TextFieldProps } from '@mui/material'
import { useSelector } from 'react-redux'
import { RootState } from '@domain/redux/store'

const __ICONS__ = {
  check: <CheckBoxIcon sx={{ color: '#F0B10D' }} />,
  uncheck: <CheckBoxOutlineBlankIcon />,
  halfCheck: <IndeterminateCheckBoxIcon sx={{ color: '#F0B10D' }} />,
  expandOpen: <ExpandLessIcon />,
  expandClose: <ExpandMoreIcon />,
}

export interface AccessPermissionCheckbox {
  formik: FormikProps<RoleFormData>
  error?: TextFieldProps['error']
  helperText?: TextFieldProps['helperText']
}
const AccessPermissionCheckbox: React.FC<AccessPermissionCheckbox> = props => {
  const { values, ...formikProps } = props.formik
  const tree = useModulesTree()
  const flatModuleIds = useMemo(
    () => new Set(flattenModulesTree(tree).map((m) => m.value)),
    [tree]
  )
  const treeAndRoot = [
    {
      value: 'all_access',
      label: 'Semua Menu E - Plantation',
      children: tree
    },
  ]
  const [checked, check] = React.useState<string[]>(values?.modules || [])
  const [expanded, expand] = React.useState<string[]>(['all_access'])
  const loading = useSelector((state: RootState) => state.ePlantation.master.modules.loading)

  useEffect(() => {
    const nextModules = values?.modules || []
    check((prev) => {
      if (prev.length === nextModules.length && prev.every((id, idx) => id === nextModules[idx])) {
        return prev
      }
      return nextModules
    })
  }, [values?.modules])

  useEffect(() => {
    return () => {
      check([])
      expand(['all_access'])
    }
  }, [])
  return (
    <div className={loading ? 'hidden' : ''}>
      <CheckboxTree
        nodes={treeAndRoot}
        checked={checked}
        expanded={expanded}
        icons={__ICONS__}
        onCheck={(cks) => {
          check(cks)
          formikProps.setFieldValue(
            'modules',
            cks.filter((id) => flatModuleIds.has(id)),
          )
        }}
        onExpand={(exp) => {
          expand(exp)
        }}
        expandOnClick={true}
        onClick={() => {

        }}
      />
      <FormHelperText error={props.error}>{props.helperText}</FormHelperText>
    </div>
  )
}

export default AccessPermissionCheckbox