import { build } from 'vite'
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
const { output } = await build({
  build: {
    write: false,
    assetsInlineLimit: 10000000,
    modulePreload: false,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
})
const assets = new Set(readdirSync('public'))
function embed(s) {
  return s.replace(/(?:\.\.\/|\.\/|\/)([a-z0-9-]+\.(webp|svg|mp3))/g, (_, name, ext) => {
    if (!assets.has(name)) return _
    const mime = { webp: 'image/webp', svg: 'image/svg+xml', mp3: 'audio/mpeg' }[ext]
    return 'data:' + mime + ';base64,' + readFileSync('public/' + name).toString('base64')
  })
}
const css = embed(output.find((o) => o.fileName.endsWith('.css')).source)
const js = embed(output.find((o) => o.type === 'chunk').code)
const html = embed(readFileSync('index.html', 'utf8'))
  .replace('</head>', () => '<style>' + css + '</style></head>')
  .replace(
    /<script type="module" src=".*?"><\/script>/,
    () => '<script type="module">' + js.replaceAll('</script', '<\\/script') + '</script>',
  )
const credits = readFileSync('public/credits.txt', 'utf8').replaceAll('-->', '—>')
writeFileSync('../Aryan-Kaul-Portfolio.html', html + '<!--' + credits + '-->')
