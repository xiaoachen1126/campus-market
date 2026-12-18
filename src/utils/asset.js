/**
 * 为 public 目录下的资源补上 Vite 的 base 路径。
 * GitHub Pages 部署在 /campus-market/ 子路径时，'/covers/a.svg' 必须变成 '/campus-market/covers/a.svg'。
 */
export function assetUrl(path) {
  const base = import.meta.env.BASE_URL || '/'
  return `${base.replace(/\/+$/, '')}/${String(path).replace(/^\/+/, '')}`
}
