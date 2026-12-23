// Brilhos do tema escuro, posicionados na faixa superior da capa.
const stars = [
  [61,29],[118,106],[206,164],[339,72],[464,32],[568,60],[647,181],[702,104],
  [738,49],[771,298],[792,98],[829,143],[854,281],[895,194],[933,37],[945,161],
  [984,236],[1022,50],[1036,172],[1064,130],[1082,51],[1112,99],[1123,199],
  [1199,185],[1246,134],[1270,51],[1303,24],[1319,77],[1345,146],[1371,27],
  [1401,115],[1428,79],[1453,114],[1516,23],[1589,35],[1654,188],[1735,75]
]
function twinkle(ctx, x, y, intensity, color) {
  ctx.fillStyle = color
  ctx.globalAlpha = intensity * .08
  ctx.fillRect(x - 2, y - 5, 5, 11)
  ctx.fillRect(x - 5, y - 2, 11, 5)
  ctx.globalAlpha = intensity * .55
  ctx.fillRect(x - 4, y, 9, 1)
  ctx.fillRect(x, y - 4, 1, 9)
  ctx.globalAlpha = intensity
  ctx.fillRect(x - 1, y - 1, 3, 3)
}

function nightLights(ctx, time) {
  stars.forEach(([x,y], i) => {
    const pulse = .5 + .5 * Math.sin(time * (1.25 + i % 4 * .3) + i * 17)
    twinkle(ctx, x, y, pulse ** 3, '#d2ffff')
  })
  // Um rastro curto atravessa o céu a cada nove segundos.
  const phase = (time + 6) % 9
  if (phase > 1) return
  const start = [1480, 1220, 1580][Math.floor((time + 6) / 9) % 3]
  const x = start - phase * 224
  const y = 12 + phase * 142
  const brightness = Math.sin(phase * Math.PI)
  ctx.fillStyle = '#8efff6'
  for (let i = 0; i < 44; i++) {
    ctx.globalAlpha = brightness * (1 - i / 44) ** 2
    ctx.fillRect(Math.round(x) + i * 2, Math.round(y - i * 1.27), 3, 2)
  }
  twinkle(ctx, Math.round(x), Math.round(y), brightness, '#fff')
}

export function drawScene(ctx, time) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  nightLights(ctx, time)
}