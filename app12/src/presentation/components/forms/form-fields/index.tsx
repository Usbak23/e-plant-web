import { TextField, TextFieldProps } from '@mui/material'
import { useField } from 'formik'

type FormikTextFieldProps = {
  formikKey?: string,
} & TextFieldProps

const FormikTextField: React.FC<FormikTextFieldProps> = ({ formikKey, ...props }) => {
  const formKey2 = formikKey || '123'
  const [field, meta, helpers] = useField(formKey2)
  return (
    <TextField
      {...field}
      {...props}
    />
  )
}

export default FormikTextField