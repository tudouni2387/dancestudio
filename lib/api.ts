/**
 * 统一 API 基础地址
 * 开发环境：使用空字符串，请求走 Vite 代理到 http://localhost:8080
 * 生产环境：使用环境变量或默认 http://localhost:8080
 */
export const API_BASE =
  import.meta.env.DEV ? '' : (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080');
