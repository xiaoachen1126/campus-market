import { copyFileSync } from 'node:fs'

// GitHub Pages 是静态托管：刷新或直接进入 /campus-market/items 等子路由时需要回退到 index.html。
copyFileSync('dist/index.html', 'dist/404.html')
