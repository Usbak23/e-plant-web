/**
 * @description get OfficialReport list
 * @param {OfficialReportListParams} args
 * @return {OfficialReportType} return its OfficialReportType instance
 */

export const useCategoryOfficialReport = () => {
  const category = ['Rawat', 'Panen', 'Transportasi']
  return category.map((e) => ({
    id: e,
    value: e,
    displayValue: e
  }))
}