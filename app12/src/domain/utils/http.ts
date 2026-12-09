import axios, {AxiosRequestConfig, AxiosResponse} from 'axios'

const POST = <T = any, R = AxiosResponse<T>>(url: string, data?: any, config?: AxiosRequestConfig): Promise<R> => {
  return axios.post<T, R>(url, data, {
    ...config,
    headers: {
      ...config?.headers
    }
  })
}