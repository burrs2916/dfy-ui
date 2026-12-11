import axios from 'axios';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useUserStoreWithOut } from '@/store/modules/user';
import { getAccessToken } from '@/utils/auth';
import { isArray } from '@/utils/is';
import { tansParams, joinTimestamp } from '@/utils/helper';

// 创建axios实例
const service = axios.create({
  baseURL: import.meta.env.VITE_APP_BASE_API,
  timeout: 50000,
  headers: { 'Content-Type': 'application/json;charset=utf-8' }
});

// 请求拦截器
service.interceptors.request.use(
  (config) => {
    // 是否需要设置 token
    const isToken = (config.headers || {}).isToken === false;
    // 是否需要防止数据重复提交
    const isRepeatSubmit = (config.headers || {}).repeatSubmit === false;

  if (getAccessToken() && !isToken) {
    config.headers = {
      ...config.headers,
      Authorization: 'Bearer ' + getAccessToken() // 让每个请求携带自定义token
    };
  }
    
    // get请求映射params参数
    if (config.method === 'get' && config.params) {
      let url = config.url + '?' + tansParams(config.params);
      url = url.slice(0, -1);
      config.params = {};
      config.url = url;
    }
    
    if (!isRepeatSubmit && (config.method === 'post' || config.method === 'put')) {
      const requestObj = {
        url: config.url,
        data: typeof config.data === 'object' ? JSON.stringify(config.data) : config.data,
        time: new Date().getTime()
      };
      
      const sessionObj = window.sessionStorage.getItem('sessionObj');
      if (sessionObj) {
        const s_obj = JSON.parse(sessionObj);
        if (s_obj.url === requestObj.url && s_obj.data === requestObj.data && requestObj.time - s_obj.time < 1000) {
          const message = '数据正在处理，请勿重复提交';
          console.warn(`[${s_obj.url}]: ` + message);
          return Promise.reject(new Error(message));
        }
      }
      window.sessionStorage.setItem('sessionObj', JSON.stringify(requestObj));
    }
    
    return config;
  },
  (error) => {
    console.log(error);
    Promise.reject(error);
  }
);

// 响应拦截器
service.interceptors.response.use(
  (res) => {
    // 未设置状态码则默认成功状态
    const code = res.data.code || 200;
    // 获取错误信息
    const msg = res.data.msg || res.data.message || '系统未知错误，请反馈给管理员';
    
    // 二进制数据则直接返回
    if (res.request.responseType === 'blob' || res.request.responseType === 'arraybuffer') {
      return res.data;
    }
    
    if (code === 401) {
      // 登录状态已过期，需要重新登录
      ElMessageBox.confirm('登录状态已过期，您可以继续留在该页面，或者重新登录', '系统提示', {
        confirmButtonText: '重新登录',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        const userStore = useUserStoreWithOut();
        userStore.logout().then(() => {
          location.href = '/index';
        });
      });
      return Promise.reject('无效的会话，或者会话已过期，请重新登录。');
    } else if (code === 500) {
      ElMessage({
        message: msg,
        type: 'error'
      });
      return Promise.reject(new Error(msg));
    } else if (code !== 200) {
      ElMessage({
        message: msg,
        type: 'error'
      });
      return Promise.reject('error');
    } else {
      return res.data;
    }
  },
  (error) => {
    console.log('err' + error);
    let { message } = error;
    if (message == 'Network Error') {
      message = '后端接口连接异常';
    } else if (message.includes('timeout')) {
      message = '系统接口请求超时';
    } else if (message.includes('Request failed with status code')) {
      message = '系统接口' + message.substr(message.length - 3) + '异常';
    }
    ElMessage({
      message: message,
      type: 'error',
      duration: 5 * 1000
    });
    return Promise.reject(error);
  }
);

export default service;
