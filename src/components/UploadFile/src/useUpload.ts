import * as FileApi from '@/api/infra/file'
// import CryptoJS from 'crypto-js'
import { UploadRawFile, UploadRequestOptions } from 'element-plus/es/components/upload/src/upload'
import axios from 'axios'

/**
 * 获得上传 URL
 */
export const getUploadUrl = (): string => {
  return import.meta.env.VITE_BASE_URL + import.meta.env.VITE_API_URL + '/infra/file/upload'
}

export const useUpload = (directory?: string) => {
  // 后端上传地址
  const uploadUrl = getUploadUrl()
  // 由于CORS问题，强制使用服务端上传模式
  const isClientUpload = UPLOAD_TYPE.CLIENT === import.meta.env.VITE_UPLOAD_TYPE
  // const isClientUpload = false; // 强制使用服务端上传模式


  // 重写ElUpload上传方法
  const httpRequest = async (options: UploadRequestOptions) => {
    // 模式一：前端上传
    if (isClientUpload) {
      // 1.1 生成文件名称
      const fileName = await generateFileName(options.file)
      // console.log(fileName);
      // 1.2 获取文件预签名地址
      // 确保 directory 有默认值，避免 undefined 导致的问题
      // const uploadDirectory = directory || 'default';
      // console.log('Using directory:', uploadDirectory);
      
      const presignedInfo = await FileApi.getFilePresignedUrl(fileName)
      // console.log('Presigned info:', presignedInfo);
      
      // 1.3 上传文件（不能使用 ElUpload 的 ajaxUpload 方法的原因：其使用的是 FormData 上传，Minio 不支持）
      return axios
        .put(presignedInfo.uploadUrl, options.file, {
          headers: {
            'Content-Type': options.file.type
          }
        })
        .then(() => {
          // 1.4. 记录文件信息到后端（异步）
          createFile(presignedInfo, options.file)
          // 通知成功，数据格式保持与后端上传的返回结果一致
          return { data: presignedInfo.url }
        })
    } else {
      console.log("xxxxxxxx");
      // 模式二：后端上传
      // 重写 el-upload httpRequest 文件上传成功会走成功的钩子，失败走失败的钩子
      return new Promise((resolve, reject) => {
        FileApi.updateFile({ file: options.file })
          .then((res) => {

            if (res.code === 0) {
              resolve(res)
            } else {
              reject(res)
            }
          })
          .catch((res) => {
            reject(res)
          })
      })
    }
  }

  return {
    uploadUrl,
    httpRequest
  }
}

/**
 * 创建文件信息
 * @param vo 文件预签名信息
 * @param name 文件名称
 * @param file 文件
 */
function createFile(vo: FileApi.FilePresignedUrlRespVO, file: UploadRawFile | Blob) {
  // 从URL中提取路径作为path
  const urlObj = new URL(vo.url);
  const path = urlObj.pathname.startsWith('/') ? urlObj.pathname.substring(1) : urlObj.pathname;
  
  // 确保文件名不为空
  let fileName: string;
  if ('name' in file && file.name) {
    fileName = file.name;
  } else {
    // 如果没有文件名，使用路径的最后一部分作为文件名
    fileName = path.split('/').pop() || 'unknown_file';
  }
  
  // console.log('Creating file record with name:', fileName);
  
  const fileVo = {
    configId: vo.configId,
    url: vo.url,
    path: path, // 使用从URL提取的路径
    name: fileName, // 确保文件名不为空
    type: file.type,
    size: file.size
  }
  FileApi.createFile(fileVo)
  return fileVo
}

/**
 * 生成文件名称
 * @param file 要上传的文件 (可能是 File 或 Blob)
 */
async function generateFileName(file: UploadRawFile | Blob) {
  // console.log('File in generateFileName:', file);
  
  // 检查是否有 name 属性 (File 对象)
  if ('name' in file) {
    return file.name;
  }
  
  // 处理 Blob 对象
  // 从 MIME 类型获取扩展名
  const fileExt = file.type.split('/')[1] || 'bin';
  
  // 生成基于时间戳的唯一文件名
  const timestamp = new Date().getTime();
  const randomStr = Math.random().toString(36).substring(2, 8);
  const fileName = `upload_${timestamp}_${randomStr}.${fileExt}`;
  
  // console.log('Generated fileName for Blob:', fileName);
  return fileName;
  
  // 注释掉的 SHA256 实现可以在未来启用
  // const data = await file.arrayBuffer()
  // const wordArray = CryptoJS.lib.WordArray.create(data)
  // const sha256 = CryptoJS.SHA256(wordArray).toString()
  // return `${sha256}.${fileExt}`
}

/**
 * 上传类型
 */
enum UPLOAD_TYPE {
  // 客户端直接上传（只支持S3服务）
  CLIENT = 'client',
  // 客户端发送到后端上传
  SERVER = 'server'
}
