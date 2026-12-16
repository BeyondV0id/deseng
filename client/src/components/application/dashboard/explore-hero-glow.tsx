import { useEffect, useId, useRef } from 'react'
import styles from './explore-hero-glow.module.css'

const referenceHeight = 482
const referenceWidth = 870
const trackInset = 14
const sampleInterval = 500
const recordedDuration = 4833
const playbackRate = 0.5
const referencePitch = 9.3
const digitsByIntensity = '17408$'
const authWave = [0, 0.035, 0.067, 0.081, 0.076, 0.05, 0.02, 0, 0.004]

// Exposed crest and warm-to-blue boundary at half-second intervals. The middle
// crest is inferred from the shoulders where the recording's panel covers it.
const crestFrames = [
  [295, 279, 265, 269, 281, 264, 247, 241, 245, 247, 279, 313, 288],
  [298, 279, 265, 269, 275, 252, 242, 240, 239, 246, 278, 313, 288],
  [298, 279, 263, 268, 270, 251, 241, 238, 238, 247, 278, 313, 288],
  [298, 278, 258, 265, 266, 249, 239, 238, 240, 246, 280, 306, 288],
  [298, 275, 257, 263, 256, 242, 239, 237, 240, 246, 280, 304, 289],
  [298, 270, 261, 256, 248, 238, 238, 242, 243, 247, 277, 298, 288],
  [297, 270, 262, 252, 244, 239, 238, 243, 246, 247, 275, 297, 288],
  [295, 269, 268, 256, 242, 240, 244, 251, 252, 249, 271, 289, 288],
  [297, 266, 273, 258, 244, 248, 259, 262, 256, 250, 270, 286, 288],
  [295, 266, 275, 257, 247, 263, 276, 275, 263, 253, 266, 279, 288],
  [294, 266, 275, 259, 250, 268, 279, 280, 266, 254, 264, 278, 288],
]

const blueFrames = [
  [468, 424, 398, 410, 430, 382, 321, 300, 302, 345, 402, 430, 384],
  [466, 428, 402, 410, 418, 358, 305, 293, 298, 343, 402, 434, 390],
  [462, 430, 404, 406, 400, 356, 302, 291, 296, 343, 402, 442, 400],
  [450, 432, 406, 398, 374, 346, 297, 290, 300, 346, 404, 446, 410],
  [446, 430, 406, 386, 362, 330, 294, 292, 306, 347, 402, 446, 422],
  [440, 428, 406, 378, 350, 314, 293, 299, 318, 349, 390, 446, 430],
  [430, 418, 394, 365, 332, 299, 298, 312, 335, 351, 375, 438, 438],
  [424, 406, 378, 344, 315, 293, 334, 352, 350, 348, 365, 430, 446],
  [412, 378, 356, 328, 309, 314, 394, 386, 368, 348, 355, 422, 450],
  [392, 338, 346, 325, 320, 382, 414, 398, 372, 348, 346, 422, 458],
  [378, 324, 344, 327, 327, 392, 424, 406, 377, 349, 344, 418, 458],
]

const colorStops = [
  { depth: -54, dark: [16, 17, 15], light: [250, 250, 250] },
  { depth: -22, dark: [35, 31, 27], light: [248, 247, 245] },
  { depth: -12, dark: [53, 48, 41], light: [245, 240, 233] },
  { depth: -6, dark: [79, 73, 66], light: [239, 229, 217] },
  { depth: 0, dark: [144, 137, 128], light: [222, 207, 190] },
  { depth: 4, dark: [181, 176, 170], light: [215, 194, 170] },
  { depth: 8, dark: [237, 235, 230], light: [204, 176, 143] },
  { depth: 20, dark: [243, 241, 233], light: [200, 166, 124] },
  { depth: 36, dark: [238, 231, 213], light: [210, 161, 103] },
  { depth: 50, dark: [235, 222, 192], light: [215, 151, 94] },
  { depth: 63, dark: [231, 196, 156], light: [218, 135, 98] },
  { depth: 77, dark: [222, 169, 151], light: [206, 123, 123] },
  { depth: 90, dark: [212, 172, 186], light: [178, 125, 156] },
  { depth: 100, dark: [195, 187, 215], light: [151, 140, 187] },
  { depth: 115, dark: [176, 202, 231], light: [110, 153, 202] },
  { depth: 140, dark: [169, 203, 229], light: [86, 157, 193] },
  { depth: 230, dark: [159, 196, 216], light: [77, 158, 174] },
]

function interpolate(start: number, end: number, progress: number) {
  return start + (end - start) * progress
}

const firstDepth = colorStops[0].depth
const lastDepth = colorStops[colorStops.length - 1].depth
const colors = Array.from({ length: lastDepth - firstDepth + 1 }, (_, index) => {
  const depth = index + firstDepth
  const end = colorStops.findIndex(stop => stop.depth >= depth)
  const from = colorStops[Math.max(0, end - 1)]
  const to = colorStops[end]
  const progress = end === 0 ? 0 : (depth - from.depth) / (to.depth - from.depth)
  return {
    dark: from.dark.map((channel, i) => Math.round(interpolate(channel, to.dark[i], progress))),
    light: from.light.map((channel, i) => interpolate(channel, to.light[i], progress)),
  }
})
const poolSteps = 12
const digitPalette = Array.from({ length: poolSteps + 1 }, (_, pool) =>
  colors.map(({ dark: [red, green, blue], light }, index) => {
    const coolDepth = Math.min(1, Math.max(0, (index + firstDepth - 100) / 48))
    const shade = coolDepth * pool / poolSteps
    const r = Math.round(red - 66 * shade)
    const g = Math.round(green - 62 * shade)
    const b = Math.round(blue - 72 * shade)
    const [lightRed, lightGreen, lightBlue] = light
    return {
      dark: `rgb(${r} ${g} ${b})`,
      light: `rgb(${Math.round(lightRed - 30 * shade)} ${Math.round(lightGreen - 19 * shade)} ${Math.round(lightBlue - 14 * shade)})`,
      intensity: r * 0.21 + g * 0.72 + b * 0.07,
    }
  }),
)

function curveAt(row: number[], x: number) {
  const position = x * (row.length - 1)
  const left = Math.floor(position)
  const right = Math.min(left + 1, row.length - 1)
  const t = position - left
  const a = row[left]
  const b = row[right]
  const slopeA = (b - row[Math.max(0, left - 1)]) / 2
  const slopeB = (row[Math.min(row.length - 1, right + 1)] - a) / 2
  return interpolate(a, b, t * t * (3 - 2 * t))
    + t * (1 - t) * ((1 - t) * slopeA - t * slopeB)
}

function sampleWave(frames: number[][], position: number, x: number) {
  const start = Math.floor(position)
  const end = Math.min(start + 1, frames.length - 1)
  return interpolate(curveAt(frames[start], x), curveAt(frames[end], x), position - start)
}

function colorIndex(depth: number, warmDepth: number) {
  const colorDepth = depth > warmDepth
    ? 100 + depth - warmDepth
    : depth * 100 / warmDepth
  return Math.min(lastDepth, Math.max(firstDepth, Math.round(colorDepth))) - firstDepth
}

type GlowVariant = 'hero' | 'auth'

function drawDigits(context: CanvasRenderingContext2D, width: number, height: number, position: number, theme: 'light' | 'dark', variant: GlowVariant) {
  const fromTop = variant === 'auth'
  const pitchHeight = fromTop ? Math.min(height, referenceHeight) : height
  const pitch = Math.max(6, pitchHeight * referencePitch / referenceHeight)
  const colorScale = referenceHeight / pitchHeight
  context.font = `bold ${pitch * 1.16}px "Courier New", monospace`
  context.textAlign = 'center'
  context.textBaseline = 'middle'

  const poolCenter = interpolate(0.64, 0.34, position / (crestFrames.length - 1))
  for (let x = pitch / 2; x < width; x += pitch) {
    const across = x / width
    const trackX = Math.min(1, Math.max(0, (across * referenceWidth - trackInset) / (referenceWidth - 2 * trackInset)))
    const edge = sampleWave(crestFrames, position, trackX) + 3
    const warmDepth = fromTop ? interpolate(132, 76, across) : sampleWave(blueFrames, position, trackX) - edge
    const lift = fromTop ? (edge - (curveAt(crestFrames[0], trackX) + 3)) * 0.4 : 0
    const authEdge = height * 0.36 + width * curveAt(authWave, across) - lift
    const pool = Math.exp(-(((across - poolCenter) / 0.20) ** 2))
    const palette = digitPalette[Math.round(pool * poolSteps)]
    for (let y = pitch / 2; y < height; y += pitch) {
      const depth = fromTop ? (authEdge - y) * colorScale : y / height * referenceHeight - edge
      const digit = palette[colorIndex(depth, warmDepth)]
      const { intensity } = digit
      if (intensity < 30) continue

      // Keep neighbours in the same density band, with a soft, irregular boundary.
      const variation = 7 * Math.sin(x * 0.19 + depth * 0.12) + 3 * Math.cos(x * 0.43 - depth * 0.24)
      const digitIndex = Math.max(0, Math.min(digitsByIntensity.length - 1, Math.floor((intensity + variation - 30) / 37)))
      context.fillStyle = digit[theme]
      context.fillText(digitsByIntensity[digitIndex], x, y)
    }
  }
}

export function ExploreHeroGlow({ variant = 'hero' }: { variant?: GlowVariant }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const glowId = useId()

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    let animationFrame = 0
    let lastFrame = 0
    let elapsed = 0
    let width = 0
    let height = 0
    const root = document.documentElement
    const readTheme = (): 'light' | 'dark' => root.classList.contains('dark') ? 'dark' : 'light'
    let theme = readTheme()

    const render = (time: number) => {
      if (width === 0 || height === 0) return
      const phase = (time * playbackRate) % (recordedDuration * 2)
      const elapsedInClip = Math.min(phase, recordedDuration * 2 - phase)
      const position = elapsedInClip <= 4500
        ? elapsedInClip / sampleInterval
        : 9 + (elapsedInClip - 4500) / (recordedDuration - 4500)
      context.clearRect(0, 0, width, height)
      drawDigits(context, width, height, position, theme, variant)
    }

    const tick = (now: number) => {
      if (now - lastFrame >= 1000 / 30) {
        elapsed += now - lastFrame
        lastFrame = now
        render(elapsed)
      }
      animationFrame = requestAnimationFrame(tick)
    }

    const updateMotion = () => {
      cancelAnimationFrame(animationFrame)
      if (reducedMotion.matches) {
        render(0)
      } else if (visible && !document.hidden) {
        lastFrame = performance.now()
        render(elapsed)
        animationFrame = requestAnimationFrame(tick)
      }
    }

    const resize = () => {
      width = canvas.clientWidth
      height = canvas.clientHeight
      if (width === 0 || height === 0) return
      const scale = Math.min(window.devicePixelRatio, 2)
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
      context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
      render(reducedMotion.matches ? 0 : elapsed)
    }
    resize()
    const sizeObserver = new ResizeObserver(resize)
    sizeObserver.observe(canvas)
    const themeObserver = new MutationObserver(() => {
      const next = readTheme()
      if (theme === next) return
      theme = next
      render(reducedMotion.matches ? 0 : elapsed)
    })
    themeObserver.observe(root, { attributes: true, attributeFilter: ['class'] })
    window.addEventListener('resize', resize)
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      updateMotion()
    })
    observer.observe(canvas)
    reducedMotion.addEventListener('change', updateMotion)
    document.addEventListener('visibilitychange', updateMotion)

    return () => {
      cancelAnimationFrame(animationFrame)
      sizeObserver.disconnect()
      themeObserver.disconnect()
      window.removeEventListener('resize', resize)
      observer.disconnect()
      reducedMotion.removeEventListener('change', updateMotion)
      document.removeEventListener('visibilitychange', updateMotion)
    }
  }, [variant])

  return (
    <div aria-hidden="true" className={styles.backdrop}>
      <svg className={styles.filter} width="0" height="0">
        <defs>
          <filter id={glowId} colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="9" />
            <feComponentTransfer result="bloom">
              <feFuncA type="linear" slope="0.46" />
            </feComponentTransfer>
            <feGaussianBlur in="SourceGraphic" stdDeviation="3.4" />
            <feComponentTransfer result="halo">
              <feFuncA type="linear" slope="2.25" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode in="bloom" />
              <feMergeNode in="halo" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      </svg>
      <canvas ref={canvasRef} className={styles.digits} style={{ filter: `url("#${glowId}")` }} />
    </div>
  )
}
