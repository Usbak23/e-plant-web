export const getRoleGradeName = (grade: number): string => {
  switch (grade) {
    case 1:
      return 'Direktur'
    case 2:
      return 'Manager'
    case 3:
      return 'Asisten Kepala'
    case 4:
      return 'Asisten Divisi'
    case 5:
      return 'Staff/Mandor'
    default:
      return 'Unknown'
  }
}

export const getRoleGradeWithNumber = (grade: number): string => {
  return `Grade ${grade} - ${getRoleGradeName(grade)}`
}