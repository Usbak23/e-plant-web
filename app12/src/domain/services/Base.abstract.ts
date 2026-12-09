import { StandardSuccessOrError } from '@app/model/ResponseType'
import axios from 'axios'
import * as querystring from 'querystring'
import FileDownload from 'js-file-download'

abstract class BaseService {
  protected async upload<RequestBody = {}, Response = any, ErrorDetail = any>(url: string, requestBody: RequestBody, onUploadProgress: (progressEvent: any) => void): StandardSuccessOrError<Response, ErrorDetail> {
    const formSubmit: FormData = new FormData()
    // @ts-ignore
    Object.entries(requestBody).forEach(([key, value]) => {
      // @ts-ignore
      formSubmit.append(key, value);
    })
    return await axios.post(url, formSubmit, {
      onUploadProgress: onUploadProgress,
      headers: {
        "Content-Type": "multipart/form-data",
      }
    })
  }
  protected async uploadMultipleCreate<RequestBody = {}, Response = any, ErrorDetail = any>(url: string, requestBody: RequestBody, onUploadProgress: (progressEvent: any) => void): StandardSuccessOrError<Response, ErrorDetail> {
    const formSubmit: FormData = new FormData()
    Object.entries(requestBody).forEach(([key, value]) => {
      if (key === "files") {
        // @ts-ignore
        for (let i = 0; i < requestBody.files.length; i++) {
          // @ts-ignore
          const file = requestBody.files[i];
          formSubmit.append('files', file);
        }
      } else if (key === "videos") {
        // @ts-ignore
        if (requestBody.videos?.length > 0) {
          // @ts-ignore
          formSubmit.append('videos', [JSON.stringify(requestBody.videos)]);
        }
      } else {
        formSubmit.append(key, value);
      }
    })
    return await axios.post(url, formSubmit, {
      onUploadProgress: onUploadProgress,
      headers: {
        "Content-Type": "multipart/form-data",
      }
    })
  }
  protected async uploadMultipleUpdate<RequestBody = {}, Response = any, ErrorDetail = any>(url: string, requestBody: RequestBody, onUploadProgress: (progressEvent: any) => void): StandardSuccessOrError<Response, ErrorDetail> {
    const formSubmit: FormData = new FormData()
    Object.entries(requestBody).forEach(([key, value]) => {
      if (key === "files") {
        // @ts-ignore
        for (let i = 0; i < requestBody.files.length; i++) {
          // @ts-ignore
          const file = requestBody.files[i];
          formSubmit.append('files', file);
        }
      } else if (key === "videos") {
        // @ts-ignore
        if (requestBody.videos?.length > 0) {
          // @ts-ignore
          formSubmit.append('videos', [JSON.stringify(requestBody.videos)]);
        }
      } else {
        formSubmit.append(key, value);
      }
    })
    return await axios.put(url, formSubmit, {
      onUploadProgress: onUploadProgress,
      headers: {
        "Content-Type": "multipart/form-data",
      }
    })
  }

  protected async download<QueryParams = Record<string, any>, Header = Record<string, any>>(url: string, queryParams?: QueryParams, header?: Header): StandardSuccessOrError {

    // old code
    // const res = await axios.get(url + '?' + querystring.stringify(queryParams || {}), {
    //   responseType: 'blob'
    // })


    // this conditional code to provide some endpoint no needs query params please checked in rkh/export detail
    // if this code not work properly plese remove it
    let res
    if (queryParams) {
      res = await axios.get(url + '?' + querystring.stringify(queryParams || {}), {
        responseType: 'blob'
      })
    } else {
      res = await axios.get(url, {
        responseType: 'blob'
      })
    }

    if (res) {
      if (res.status >= 200 && res.status < 300) {
        const headers = res?.headers
        function fileName() {
          // Check for x-filename header first
          if (headers['x-filename']) {
            return headers['x-filename']
          }
          
          // Try to extract filename from content-disposition header
          const contentDisposition = headers['content-disposition']
          if (contentDisposition) {
            const filenameMatch = contentDisposition.match(/filename[^;=\n]*=(['"]?)([^'"\n]*?)\1/)
            if (filenameMatch && filenameMatch[2]) {
              return filenameMatch[2]
            }
          }
          
          // Fallback to content-type based naming
          const contentType = headers['content-type']
          if (contentType) {
            if (contentType === 'application/vnd.ms-excel') {
              return 'untitled.xls'
            } else if (contentType.includes('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')) {
              return 'untitled.xlsx'
            } else if (contentType.includes('text/csv')) {
              return 'untitled.csv'
            } else if (contentType.includes('image/jpeg')) {
              return 'untitled.jpeg'
            } else if (contentType.includes('image/jpg')) {
              return 'untitled.jpg'
            } else if (contentType.includes('image/png')) {
              return 'untitled.png'
            } else if (contentType.includes('application/vnd.ms-powerpoint')) {
              return 'untitled.ppt'
            } else if (contentType.includes('application/vnd.openxmlformats-officedocument.presentationml.presentation')) {
              return 'untitled.pptx'
            } else if (contentType.includes('application/pdf')) {
              return 'untitled.pdf'
            } else if (contentType.includes('application/msword')) {
              return 'untitled.doc'
            } else if (contentType.includes('application/vnd.openxmlformats-officedocument.wordprocessingml.document')) {
              return 'untitled.docx'
            }
          }
          
          return 'untitled'
        }
        const filename: any = fileName()
        // eslint-disable-next-line new-cap
        FileDownload(res.data, filename)
        // FileDownload(res.data, fileName() || 'unknown')
        return {
          ...res,
          data: {
            code: '200',
            status: 'OK',
            response: true,
          }
        }
      }
    }
    return axios.get(url)
  }

}

export default BaseService