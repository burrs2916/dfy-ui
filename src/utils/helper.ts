/**
 * 将对象转为URL参数
 * @param param 参数对象
 * @returns 参数字符串
 */
export const tansParams = (param: any): string => {
  let result = '';
  for (const key in param) {
    if (param.hasOwnProperty(key)) {
      const value = param[key];
      if (value !== null && value !== undefined && String(value) !== '') {
        if (typeof value === 'object') {
          result += encodeURIComponent(key) + '=' + encodeURIComponent(JSON.stringify(value)) + '&';
        } else {
          result += encodeURIComponent(key) + '=' + encodeURIComponent(value) + '&';
        }
      }
    }
  }
  return result;
};

/**
 * 添加时间戳参数
 * @param url 原始URL
 * @param isTimestamp 是否添加时间戳
 * @returns 处理后的URL
 */
export const joinTimestamp = (url: string, isTimestamp = true): string => {
  if (!isTimestamp) {
    return url;
  }
  const timestamp = new Date().getTime();
  const joinChar = url.includes('?') ? '&' : '?';
  return `${url}${joinChar}timestamp=${timestamp}`;
};