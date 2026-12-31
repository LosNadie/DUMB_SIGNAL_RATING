'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Sculptural liquid-metal "DUMB" centerpiece powered by an exact 2D Euclidean
 * Signed Distance Field + multi-scale Gaussian surface-tension heightfield
 * uploaded to a WebGL physically-inspired studio-chrome fragment shader.
 */

const SDF_W = 1024
const SDF_H = 440
const INF = 1e20

/** 1D squared Euclidean distance transform (Felzenszwalb & Huttenlocher, 2012). */
function edt1d(
  f: Float32Array,
  d: Float32Array,
  v: Int32Array,
  z: Float32Array,
  n: number,
) {
  let k = 0
  v[0] = 0
  z[0] = -INF
  z[1] = INF

  for (let q = 1; q < n; q += 1) {
    let s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k])
    while (s <= z[k]) {
      k -= 1
      s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k])
    }
    k += 1
    v[k] = q
    z[k] = s
    z[k + 1] = INF
  }

  k = 0
  for (let q = 0; q < n; q += 1) {
    while (z[k + 1] < q) k += 1
    const dx = q - v[k]
    d[q] = dx * dx + f[v[k]]
  }
}

/** Exact 2D Euclidean distance transform over a W x H grid. */
function edt2d(grid: Float32Array, width: number, height: number) {
  const maxDim = Math.max(width, height)
  const f = new Float32Array(maxDim)
  const d = new Float32Array(maxDim)
  const v = new Int32Array(maxDim)
  const z = new Float32Array(maxDim + 1)

  for (let x = 0; x < width; x += 1) {
    for (let y = 0; y < height; y += 1) {
      f[y] = grid[y * width + x]
    }
    edt1d(f, d, v, z, height)
    for (let y = 0; y < height; y += 1) {
      grid[y * width + x] = d[y]
    }
  }

  for (let y = 0; y < height; y += 1) {
    const rowOffset = y * width
    for (let x = 0; x < width; x += 1) {
      f[x] = grid[rowOffset + x]
    }
    edt1d(f, d, v, z, width)
    for (let x = 0; x < width; x += 1) {
      grid[rowOffset + x] = Math.sqrt(d[x])
    }
  }
}

/** Fast O(W*H) separable box blur — 3 passes closely approximate a true Gaussian. */
function boxBlur2d(
  src: Float32Array,
  dst: Float32Array,
  tmp: Float32Array,
  width: number,
  height: number,
  radius: number,
) {
  const diam = radius * 2 + 1
  const inv = 1 / diam

  // Horizontal pass
  for (let y = 0; y < height; y += 1) {
    const row = y * width
    let sum = src[row] * (radius + 1)
    for (let i = 1; i <= radius; i += 1) {
      sum += src[row + Math.min(width - 1, i)]
    }
    for (let x = 0; x < width; x += 1) {
      tmp[row + x] = sum * inv
      const addIdx = Math.min(width - 1, x + radius + 1)
      const remIdx = Math.max(0, x - radius)
      sum += src[row + addIdx] - src[row + remIdx]
    }
  }

  // Vertical pass
  for (let x = 0; x < width; x += 1) {
    let sum = tmp[x] * (radius + 1)
    for (let i = 1; i <= radius; i += 1) {
      sum += tmp[Math.min(height - 1, i) * width + x]
    }
    for (let y = 0; y < height; y += 1) {
      dst[y * width + x] = sum * inv
      const addRow = Math.min(height - 1, y + radius + 1)
      const remRow = Math.max(0, y - radius)
      sum += tmp[addRow * width + x] - tmp[remRow * width + x]
    }
  }
}

function gaussianApproxBlur(
  input: Float32Array,
  width: number,
  height: number,
  radius: number,
  passes = 3,
): Float32Array {
  let a = new Float32Array(input)
  let b = new Float32Array(input.length)
  const tmp = new Float32Array(input.length)
  for (let p = 0; p < passes; p += 1) {
    boxBlur2d(a, b, tmp, width, height, radius)
    const swap = a
    a = b
    b = swap
  }
  return a
}

/**
 * Draw custom heavy sculptural letterforms for D, U, M, B onto a 2D context.
 * Design space: 874 x 232, centered inside 1024 x 440.
 */
function drawDumbLetterMask(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#000000'
  ctx.fillRect(0, 0, w, h)

  const totalW = 874
  const totalH = 230
  const ox = Math.round((w - totalW) / 2)
  const oy = Math.round((h - totalH) / 2)

  ctx.save()
  ctx.translate(ox, oy)
  ctx.fillStyle = '#ffffff'

  // ---- LETTER D (x: 0..182) ----
  {
    const p = new Path2D()
    p.moveTo(0, 0)
    p.lineTo(86, 0)
    p.bezierCurveTo(152, 0, 182, 46, 182, 115)
    p.bezierCurveTo(182, 184, 152, 230, 86, 230)
    p.lineTo(0, 230)
    p.closePath()
    p.moveTo(52, 46)
    p.lineTo(82, 46)
    p.bezierCurveTo(116, 46, 130, 72, 130, 115)
    p.bezierCurveTo(130, 158, 116, 184, 82, 184)
    p.lineTo(52, 184)
    p.closePath()
    ctx.fill(p, 'evenodd')
  }

  // ---- LETTER U (x: 222..402) ----
  {
    const x = 222
    const p = new Path2D()
    p.moveTo(x, 0)
    p.lineTo(x + 52, 0)
    p.lineTo(x + 52, 136)
    p.bezierCurveTo(x + 52, 168, x + 66, 184, x + 90, 184)
    p.bezierCurveTo(x + 114, 184, x + 128, 168, x + 128, 136)
    p.lineTo(x + 128, 0)
    p.lineTo(x + 180, 0)
    p.lineTo(x + 180, 138)
    p.bezierCurveTo(x + 180, 198, x + 146, 232, x + 90, 232)
    p.bezierCurveTo(x + 34, 232, x, 198, x, 138)
    p.closePath()
    ctx.fill(p)
  }

  // ---- LETTER M (x: 440..658) ----
  {
    const x = 440
    const p = new Path2D()
    p.moveTo(x, 0)
    p.lineTo(x + 58, 0)
    p.lineTo(x + 109, 120)
    p.lineTo(x + 160, 0)
    p.lineTo(x + 218, 0)
    p.lineTo(x + 218, 230)
    p.lineTo(x + 168, 230)
    p.lineTo(x + 168, 86)
    p.lineTo(x + 126, 188)
    p.lineTo(x + 92, 188)
    p.lineTo(x + 50, 86)
    p.lineTo(x + 50, 230)
    p.lineTo(x, 230)
    p.closePath()
    ctx.fill(p)
  }

  // ---- LETTER B (x: 696..874) ----
  {
    const x = 696
    const p = new Path2D()
    p.moveTo(x, 0)
    p.lineTo(x + 96, 0)
    p.bezierCurveTo(x + 146, 0, x + 170, 24, x + 170, 60)
    p.bezierCurveTo(x + 170, 86, x + 155, 102, x + 134, 110)
    p.bezierCurveTo(x + 162, 118, x + 178, 138, x + 178, 168)
    p.bezierCurveTo(x + 178, 206, x + 150, 230, x + 98, 230)
    p.lineTo(x, 230)
    p.closePath()

    p.moveTo(x + 50, 40)
    p.lineTo(x + 92, 40)
    p.bezierCurveTo(x + 112, 40, x + 121, 49, x + 121, 64)
    p.bezierCurveTo(x + 121, 79, x + 112, 88, x + 92, 88)
    p.lineTo(x + 50, 88)
    p.closePath()

    p.moveTo(x + 50, 132)
    p.lineTo(x + 96, 132)
    p.bezierCurveTo(x + 118, 132, x + 128, 144, x + 128, 161)
    p.bezierCurveTo(x + 128, 178, x + 118, 190, x + 96, 190)
    p.lineTo(x + 50, 190)
    p.closePath()

    ctx.fill(p, 'evenodd')
  }

  ctx.restore()
}

interface SdfTextureData {
  floatData: Float32Array
  byteData: Uint8Array
}

/**
 * Builds both:
 * - Channel R: Organic liquid-rounded signed distance field (removes rigid 90deg corners)
 * - Channel G: Multi-scale Gaussian surface-tension pillow heightfield (zero bevel creases!)
 * - Channel B: Broad interior dome thickness
 * - Channel A: Soft ambient shadow halo
 */
function buildDumbSdf(): SdfTextureData {
  const off = document.createElement('canvas')
  off.width = SDF_W
  off.height = SDF_H
  const ctx = off.getContext('2d')
  if (!ctx) {
    throw new Error('Could not create 2D context for SDF mask')
  }

  drawDumbLetterMask(ctx, SDF_W, SDF_H)
  const img = ctx.getImageData(0, 0, SDF_W, SDF_H).data

  const total = SDF_W * SDF_H
  const outsideGrid = new Float32Array(total)
  const insideGrid = new Float32Array(total)

  for (let i = 0; i < total; i += 1) {
    const alpha = img[i * 4] / 255
    if (alpha >= 0.5) {
      outsideGrid[i] = 0
      insideGrid[i] = INF
    } else {
      outsideGrid[i] = INF
      insideGrid[i] = 0
    }
  }

  edt2d(outsideGrid, SDF_W, SDF_H)
  edt2d(insideGrid, SDF_W, SDF_H)

  const rawSd = new Float32Array(total)
  for (let i = 0; i < total; i += 1) {
    const dOut = outsideGrid[i]
    const dIn = insideGrid[i]
    rawSd[i] = dIn > 0 ? dIn - 0.5 : -(dOut - 0.5)
  }

  // Smooth the SDF gently (radius 4, 3 passes -> sigma ~4.9px) so sharp 90deg corners
  // naturally pull inward with liquid-mercury surface tension while staying crisp & legible!
  const smoothSd = gaussianApproxBlur(rawSd, SDF_W, SDF_H, 4, 3)

  // Construct antialiased liquid mask from the rounded SDF
  const mask = new Float32Array(total)
  for (let i = 0; i < total; i += 1) {
    const s = smoothSd[i]
    mask[i] = Math.max(0, Math.min(1, (s + 1.2) / 2.4))
  }

  // Multi-scale Gaussian surface-tension heightfield:
  // Eliminates ALL sharp medial-axis 45deg creases and creates plump, continuous liquid mercury!
  const pillowTight = gaussianApproxBlur(mask, SDF_W, SDF_H, 7, 3)
  const pillowBroad = gaussianApproxBlur(mask, SDF_W, SDF_H, 16, 3)

  const floatData = new Float32Array(total * 4)
  const byteData = new Uint8Array(total * 4)
  const MAX_DIST = 64

  for (let i = 0; i < total; i += 1) {
    const normSd = Math.max(-1, Math.min(1, smoothSd[i] / MAX_DIST))
    const pTight = Math.max(0, Math.min(1, pillowTight[i]))
    const pBroad = Math.max(0, Math.min(1, pillowBroad[i]))
    // Combine meniscus edge curvature (pTight) with plump mercury crown (pBroad)
    const liquidHeight = Math.max(0, Math.min(1, pTight * 0.52 + pBroad * 0.48))

    const o = i * 4
    floatData[o] = normSd
    floatData[o + 1] = liquidHeight
    floatData[o + 2] = pBroad
    floatData[o + 3] = pTight

    byteData[o] = Math.round((normSd * 0.5 + 0.5) * 255)
    byteData[o + 1] = Math.round(liquidHeight * 255)
    byteData[o + 2] = Math.round(pBroad * 255)
    byteData[o + 3] = Math.round(pTight * 255)
  }

  return { floatData, byteData }
}

const VERTEX_SHADER = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  v_uv.y = 1.0 - v_uv.y;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`

const FRAGMENT_SHADER = `
precision highp float;

varying vec2 v_uv;

uniform sampler2D u_sdf;
uniform float u_isFloat;
uniform float u_time;
uniform vec2 u_res;
uniform vec2 u_pointer;
uniform float u_pointerActive;
uniform vec2 u_rippleOrigin;
uniform float u_rippleAge;

const float SDF_ASPECT = 1024.0 / 440.0;
const float HERO_Y_OFFSET = -0.012;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

// Fast 3-octave FBM for silky, broad molten mercury motion (6x lighter on GPU)
float fbm3(vec2 p) {
  float v = 0.0;
  float amp = 0.52;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 3; i++) {
    v += amp * noise(p);
    p = rot * p * 1.98 + vec2(13.7, 29.3);
    amp *= 0.48;
  }
  return v;
}

// Smooth maximum for positive-inside SDFs (forms organic liquid mercury meniscus bridges)
float smax(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return max(a, b) + h * h * k * 0.25;
}

// Sample precomputed texture: x = signed distance (px), y = surface-tension pillow height
vec2 sampleTexField(vec2 uv) {
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    vec2 d = max(max(-uv, uv - 1.0), 0.0);
    return vec2(-length(d * vec2(1024.0, 440.0)) - 20.0, 0.0);
  }
  vec4 t = texture2D(u_sdf, uv);
  float normSd = u_isFloat > 0.5 ? t.r : (t.r * 2.0 - 1.0);
  return vec2(normSd * 64.0, t.g);
}

// Smooth distance helper avoiding cone singularity at droplet center
float smoothCircleSd(vec2 p, vec2 c, float radiusPx) {
  vec2 d = (p - c) * 440.0;
  return radiusPx - sqrt(dot(d, d) + 6.0);
}

// Evaluate fused mercury droplets SDF + height contribution (analytic, super fast)
float evalDroplets(vec2 uv, float time) {
  vec2 p = vec2(uv.x * SDF_ASPECT, uv.y);

  // Clinging & slowly breathing liquid mercury droplets with organic meniscus pull
  vec2 c1 = vec2(0.244 * SDF_ASPECT + sin(time * 0.55) * 0.014, 0.285 + cos(time * 0.48) * 0.018);
  float d = smoothCircleSd(p, c1, 14.0);

  vec2 c2 = vec2(0.394 * SDF_ASPECT + cos(time * 0.46) * 0.022, 0.78 + sin(time * 0.62) * 0.014);
  d = smax(d, smoothCircleSd(p, c2, 13.0), 14.0);

  vec2 c3 = vec2(0.566 * SDF_ASPECT + sin(time * 0.62 + 1.1) * 0.016, 0.25 + cos(time * 0.52) * 0.020);
  d = smax(d, smoothCircleSd(p, c3, 12.0), 14.0);

  vec2 c4 = vec2(0.884 * SDF_ASPECT + cos(time * 0.50) * 0.012, 0.495 + sin(time * 0.68) * 0.028);
  d = smax(d, smoothCircleSd(p, c4, 13.0), 14.0);

  vec2 c5 = vec2(0.098 * SDF_ASPECT + sin(time * 0.44 + 2.2) * 0.012, 0.74 + cos(time * 0.58) * 0.018);
  d = smax(d, smoothCircleSd(p, c5, 11.0), 12.0);

  if (u_pointerActive > 0.01) {
    vec2 ptrP = vec2(u_pointer.x * SDF_ASPECT, u_pointer.y);
    float mPtr = smoothCircleSd(p, ptrP, 11.0 * u_pointerActive);
    d = smax(d, mPtr, 20.0);
  }

  return d;
}

// Compute combined (sd, smoothLiquidElevation) at a point using precomputed edge warp
vec2 evalPoint(vec2 uv, vec2 edgeWarp, float time) {
  vec2 ptrDelta = uv - u_pointer;
  float ptrDist = length(vec2(ptrDelta.x * SDF_ASPECT, ptrDelta.y));
  float ptrInf = u_pointerActive * exp(-ptrDist * ptrDist * 20.0);

  vec2 sampleUv = uv + edgeWarp - ptrDelta * ptrInf * 0.036;
  vec2 field = sampleTexField(sampleUv);
  float sd = field.x + ptrInf * 4.5;

  // Click shockwave ring
  float shock = 0.0;
  if (u_rippleAge >= 0.0 && u_rippleAge < 2.4) {
    vec2 rDelta = uv - u_rippleOrigin;
    float rDist = length(vec2(rDelta.x * SDF_ASPECT, rDelta.y));
    float ring = sin((rDist - u_rippleAge * 0.72) * 34.0)
      * exp(-abs(rDist - u_rippleAge * 0.72) * 9.0)
      * exp(-u_rippleAge * 1.4);
    sd += ring * 2.8;
    shock = ring * 0.18;
  }

  // Fuse satellite mercury droplets with wide meniscus bridge (k = 22px)
  float dropSd = evalDroplets(uv, time);
  float fusedSd = smax(sd, dropSd, 22.0);

  // Smooth liquid meniscus shoulder (steep rounded edge, zero flat corners)
  float meniscus = sqrt(clamp(fusedSd / 18.0, 0.0, 1.0));
  // Smooth Gaussian surface-tension pillow seamlessly welded to mercury droplets
  float dropPillow = smoothstep(-4.0, 11.0, dropSd);
  float pillow = smax(field.y, dropPillow * 0.92, 0.34);

  // Blend steep mercury meniscus with silky broad pillow dome
  float baseHeight = meniscus * 0.44 + pillow * 0.92;

  // Broad, silky molten-mercury liquid undulations across both stems and curves
  float wave = (fbm3(uv * vec2(3.8, 2.0) + vec2(time * 0.22, -time * 0.16)) - 0.5) * 0.32;
  float wave2 = sin(uv.x * 14.0 - time * 0.85 + uv.y * 4.5) * 0.036;
  float insideWeight = smoothstep(0.0, 9.0, fusedSd);

  float ptrBulge = ptrInf * 0.26
    + u_pointerActive * sin(ptrDist * 32.0 - time * 4.5) * exp(-ptrDist * 6.5) * 0.035;

  float totalH = baseHeight + (wave + wave2) * insideWeight + ptrBulge + shock;
  return vec2(fusedSd, totalH);
}

// Luminous high-fashion studio chrome environment map (bright liquid silver + crisp obsidian contrast)
vec3 sampleStudioEnv(vec3 R, vec2 lightShift) {
  vec3 dir = normalize(R + vec3(lightShift.x * 0.42, lightShift.y * 0.30, 0.0));
  float y = dir.y;
  float az = atan(dir.x, max(0.0001, abs(dir.z)) * sign(dir.z + 0.0001));

  // Curved fluid horizon distortion so reflections sweep like liquid metal on curved sculpture
  float hCurve = y + 0.12 * sin(az * 2.0 + 0.4) + 0.06 * cos(az * 3.0 - 0.5);

  // Bright platinum studio cyclorama dome (upper & front hemisphere — keeps centers gleaming silver!)
  vec3 col = mix(vec3(0.09, 0.095, 0.11), vec3(0.76, 0.79, 0.84), smoothstep(-0.22, 0.48, hCurve));

  // Sweeping luminous overhead gallery softbox (pure creamy white-silver)
  float softboxTop = smoothstep(0.28, 0.42, hCurve) * (1.0 - smoothstep(0.82, 0.96, hCurve));
  col += vec3(0.62, 0.64, 0.68) * softboxTop;

  // Signature liquid-chrome dark obsidian horizon ribbon (sharp dark contrast line = photoreal chrome!)
  float darkRibbon = exp(-pow((hCurve + 0.16) * 9.5, 2.0));
  col = mix(col, vec3(0.028, 0.028, 0.034), darkRibbon * 0.92);

  // Secondary narrow dark studio reflector stripe higher up (breaks up broad surfaces into liquid bands!)
  float upperStripe = exp(-pow((hCurve - 0.22) * 14.0, 2.0)) * (0.5 + 0.5 * cos(az * 2.2 - 0.3));
  col = mix(col, vec3(0.11, 0.12, 0.145), upperStripe * 0.72);

  // Razor-crisp bright silver specular kicker ribbon right above the dark horizon
  float brightHorizon = exp(-pow((hCurve + 0.01) * 15.0, 2.0));
  col += vec3(0.78, 0.80, 0.85) * brightHorizon;

  // Lower bright reflection band below the obsidian ribbon (warm museum alabaster & champagne bounce!)
  float lowerBounce = exp(-pow((hCurve + 0.36) * 6.0, 2.0));
  vec3 warmAlabaster = mix(vec3(0.84, 0.81, 0.76), vec3(0.76, 0.52, 0.40), 0.22 + 0.15 * sin(az * 1.6));
  col += warmAlabaster * lowerBounce * 0.78;

  // Diagonal architectural side softbox panels (left cool silver, right warm platinum)
  float leftPanel = exp(-pow((az + 1.05) * 2.8, 2.0)) * smoothstep(-0.35, 0.45, y);
  col += vec3(0.55, 0.60, 0.68) * leftPanel;

  float rightPanel = exp(-pow((az - 1.12) * 3.2, 2.0)) * smoothstep(-0.25, 0.55, y);
  col += vec3(0.68, 0.65, 0.62) * rightPanel;

  return col;
}

void main() {
  float canvasAspect = u_res.x / max(1.0, u_res.y);
  float zoom = canvasAspect < 0.85 ? 0.90 : (canvasAspect > 1.75 ? 1.04 : 1.00);
  vec2 uv = vec2(v_uv.x, v_uv.y + HERO_Y_OFFSET);
  if (canvasAspect > SDF_ASPECT) {
    float scale = (canvasAspect / SDF_ASPECT) * zoom;
    uv.x = (uv.x - 0.5) * scale + 0.5;
    uv.y = (uv.y - 0.5) * zoom + 0.5;
  } else {
    float scale = (SDF_ASPECT / canvasAspect) * zoom;
    uv.x = (uv.x - 0.5) * zoom + 0.5;
    uv.y = (uv.y - 0.5) * scale + 0.5;
  }

  // Compute gentle liquid-edge flow ONCE per pixel (huge GPU speedup!)
  vec2 flowPos = uv * vec2(4.2, 2.1);
  float w1 = fbm3(flowPos + vec2(u_time * 0.18, -u_time * 0.13)) - 0.5;
  float w2 = fbm3(flowPos * 1.4 - vec2(u_time * 0.15, u_time * 0.20)) - 0.5;
  vec2 edgeWarp = vec2(w1, w2) * vec2(0.0032, 0.0072);

  vec2 center = evalPoint(uv, edgeWarp, u_time);
  float sd = center.x;

  // Deep obsidian gallery backdrop with restrained radial studio pool
  vec2 centered = (v_uv - 0.5) * vec2(canvasAspect, 1.0);
  float vignette = exp(-dot(centered, centered) * 0.82);
  vec3 bg = mix(vec3(0.043, 0.042, 0.046), vec3(0.086, 0.083, 0.082), vignette);

  // Soft grounded ambient shadow + whisper metallic glow behind the chrome sculpture
  float shadowSoft = smoothstep(-52.0, 4.0, sd);
  float tightShadow = smoothstep(-16.0, 2.0, sd);
  bg *= 1.0 - shadowSoft * 0.38 - tightShadow * 0.30;

  float aura = exp(-max(0.0, -sd) * 0.05) * 0.06;
  bg += vec3(0.80, 0.83, 0.88) * aura;

  float aa = max(0.85, 920.0 / max(320.0, u_res.x));
  float mask = smoothstep(-aa, aa, sd);

  if (mask <= 0.001) {
    gl_FragColor = vec4(0.0);
    return;
  }

  // Smooth 3-tap forward gradient (3x fewer evaluations than 5-tap, silky continuous normals!)
  vec2 eps = vec2(2.2 / 1024.0, 2.2 / 440.0);
  float h0 = center.y;
  float hR = evalPoint(uv + vec2(eps.x, 0.0), edgeWarp, u_time).y;
  float hD = evalPoint(uv + vec2(0.0, eps.y), edgeWarp, u_time).y;

  float normalStrength = 5.0;
  vec3 N = normalize(vec3((h0 - hR) * normalStrength, (hD - h0) * normalStrength, 1.0));

  vec3 V = normalize(vec3((v_uv.x - 0.5) * -0.40, (0.5 - v_uv.y) * -0.26, 1.0));
  float NdotV = max(dot(N, V), 0.0);

  vec2 lightShift = (u_pointer - 0.5) * mix(0.22, 1.0, u_pointerActive);
  lightShift += vec2(sin(u_time * 0.36) * 0.16, cos(u_time * 0.27) * 0.10);

  // Reflection vector + crisp optical micro-dispersion at grazing Fresnel angles
  vec3 R = reflect(-V, N);
  float fresnel = pow(1.0 - NdotV, 3.8);
  float disp = 0.014 + fresnel * 0.032;

  vec3 envR = sampleStudioEnv(normalize(R + vec3(disp, disp * 0.35, 0.0)), lightShift);
  vec3 envG = sampleStudioEnv(R, lightShift);
  vec3 envB = sampleStudioEnv(normalize(R - vec3(disp, disp * 0.35, 0.0)), lightShift);
  vec3 envCol = vec3(envR.r, envG.g, envB.b);

  // Dual specular studio highlights
  vec3 L1 = normalize(vec3(-0.34 + lightShift.x * 0.55, 0.70 - lightShift.y * 0.32, 0.72));
  vec3 H1 = normalize(L1 + V);
  float specSharp1 = pow(max(dot(N, H1), 0.0), 96.0);
  float specBroad1 = pow(max(dot(N, H1), 0.0), 16.0);

  vec3 L2 = normalize(vec3(0.62 - lightShift.x * 0.38, -0.32, 0.62));
  vec3 H2 = normalize(L2 + V);
  float specSharp2 = pow(max(dot(N, H2), 0.0), 54.0);

  // Liquid silver / palladium metallic response
  vec3 metalTint = vec3(0.95, 0.96, 0.985);
  float schlick = mix(0.82, 1.0, fresnel);

  vec3 chrome = envCol * metalTint * schlick;
  chrome += vec3(1.0, 0.995, 0.985) * specSharp1 * 0.78;
  chrome += vec3(0.90, 0.93, 0.97) * specBroad1 * 0.18;
  chrome += vec3(0.96, 0.87, 0.78) * specSharp2 * 0.22;

  // Sculptural luminous edge rim highlight
  float edgeRim = smoothstep(0.0, 5.0, sd) * (1.0 - smoothstep(5.0, 15.0, sd));
  chrome += vec3(0.88, 0.91, 0.96) * fresnel * 0.42;
  chrome += vec3(0.97, 0.98, 1.0) * edgeRim * (0.10 + 0.18 * max(0.0, N.y));

  // ACES filmic tone curve for rich, creamy liquid silver highlights
  chrome = (chrome * (2.51 * chrome + 0.03)) / (chrome * (2.43 * chrome + 0.59) + 0.14);
  chrome = pow(clamp(chrome, 0.0, 1.0), vec3(0.95));

  gl_FragColor = vec4(mix(bg, chrome, mask) * mask, mask);
}
`

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

/** High-craft liquid chrome SVG fallback when WebGL is unavailable. */
function LiquidMetalSvgFallback() {
  return (
    <svg
      viewBox="0 0 1024 440"
      aria-hidden="true"
      className="h-auto w-full select-none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="dumb-chrome-grad" x1="0%" y1="0%" x2="8%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="24%" stopColor="#d4dae4" />
          <stop offset="48%" stopColor="#1b1d23" />
          <stop offset="58%" stopColor="#f8f9fc" />
          <stop offset="78%" stopColor="#89909e" />
          <stop offset="92%" stopColor="#ddd4c8" />
          <stop offset="100%" stopColor="#f2f4f8" />
        </linearGradient>
        <filter id="dumb-chrome-bevel" x="-10%" y="-15%" width="120%" height="130%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="7" result="blur" />
          <feSpecularLighting
            in="blur"
            surfaceScale="8"
            specularConstant="1.2"
            specularExponent="28"
            lightingColor="#ffffff"
            result="spec"
          >
            <fePointLight x="460" y="-120" z="260" />
          </feSpecularLighting>
          <feComposite in="spec" in2="SourceAlpha" operator="in" result="specMask" />
          <feComposite
            in="SourceGraphic"
            in2="specMask"
            operator="arithmetic"
            k1="0"
            k2="1"
            k3="0.65"
            k4="0"
          />
        </filter>
      </defs>
      <g
        transform="translate(75, 105)"
        fill="url(#dumb-chrome-grad)"
        filter="url(#dumb-chrome-bevel)"
      >
        <path
          fillRule="evenodd"
          d="M0,0 H86 C152,0 182,46 182,115 C182,184 152,230 86,230 H0 Z M52,46 H82 C116,46 130,72 130,115 C130,158 116,184 82,184 H52 Z"
        />
        <path d="M222,0 H274 V136 C274,168 288,184 312,184 C336,184 350,168 350,136 V0 H402 V138 C402,198 368,232 312,232 C256,232 222,198 222,138 Z" />
        <path d="M440,0 H498 L549,120 L600,0 H658 V230 H608 V86 L566,188 H532 L490,86 V230 H440 Z" />
        <path
          fillRule="evenodd"
          d="M696,0 H792 C842,0 866,24 866,60 C866,86 851,102 830,110 C858,118 874,138 874,168 C874,206 846,230 794,230 H696 Z M746,40 H788 C808,40 817,49 817,64 C817,79 808,88 788,88 H746 Z M746,132 H792 C814,132 824,144 824,161 C824,178 814,190 792,190 H746 Z"
        />
      </g>
    </svg>
  )
}

export function LiquidMetalHero() {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [fallback, setFallback] = useState(false)

  const interactionRef = useRef({
    targetX: 0.5,
    targetY: 0.45,
    curX: 0.5,
    curY: 0.45,
    targetActive: 0,
    curActive: 0,
    rippleX: 0.5,
    rippleY: 0.5,
    rippleStart: -10,
    elapsed: 0,
    inView: true,
    reducedMotion: false,
  })

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const gl2 = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    })
    const gl: WebGLRenderingContext | null =
      gl2 ??
      canvas.getContext('webgl', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      })

    if (!gl) {
      setFallback(true)
      return
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER)
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER)
    if (!vs || !fs) {
      setFallback(true)
      return
    }

    const program = gl.createProgram()
    if (!program) {
      setFallback(true)
      return
    }
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setFallback(true)
      return
    }
    gl.useProgram(program)

    const quad = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, quad)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    )
    const posLoc = gl.getAttribLocation(program, 'a_pos')
    gl.enableVertexAttribArray(posLoc)
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0)

    let sdfData: SdfTextureData
    try {
      sdfData = buildDumbSdf()
    } catch {
      setFallback(true)
      return
    }

    const tex = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)

    let uploadedAsFloat = false
    if (gl2) {
      gl2.texImage2D(
        gl2.TEXTURE_2D,
        0,
        gl2.RGBA16F,
        SDF_W,
        SDF_H,
        0,
        gl2.RGBA,
        gl2.FLOAT,
        sdfData.floatData,
      )
      uploadedAsFloat = gl2.getError() === gl2.NO_ERROR
    }
    if (!uploadedAsFloat) {
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        SDF_W,
        SDF_H,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        sdfData.byteData,
      )
    }

    const uSdf = gl.getUniformLocation(program, 'u_sdf')
    const uIsFloat = gl.getUniformLocation(program, 'u_isFloat')
    const uTime = gl.getUniformLocation(program, 'u_time')
    const uRes = gl.getUniformLocation(program, 'u_res')
    const uPointer = gl.getUniformLocation(program, 'u_pointer')
    const uPointerActive = gl.getUniformLocation(program, 'u_pointerActive')
    const uRippleOrigin = gl.getUniformLocation(program, 'u_rippleOrigin')
    const uRippleAge = gl.getUniformLocation(program, 'u_rippleAge')

    gl.uniform1i(uSdf, 0)
    gl.uniform1f(uIsFloat, uploadedAsFloat ? 1.0 : 0.0)

    const st = interactionRef.current
    st.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let width = 1200
    let height = 520

    const draw = (elapsedSec: number) => {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform1f(uTime, elapsedSec)
      gl.uniform2f(uRes, width, height)
      gl.uniform2f(uPointer, st.curX, st.curY)
      gl.uniform1f(uPointerActive, st.curActive)
      gl.uniform2f(uRippleOrigin, st.rippleX, st.rippleY)
      gl.uniform1f(
        uRippleAge,
        st.rippleStart >= 0 ? elapsedSec - st.rippleStart : -1.0,
      )
      gl.drawArrays(gl.TRIANGLES, 0, 6)
    }

    const resize = () => {
      const rect = container.getBoundingClientRect()
      width = Math.max(320, Math.round(rect.width))
      height = Math.max(220, Math.round(rect.height))
      // Phones get a lower pixel-ratio cap: the shader is fill-rate bound and a
      // 3x canvas makes touch scrolling stutter. Desktop keeps the crisp 2x.
      const dprCap = window.innerWidth < 768 ? 1.5 : 2
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      if (st.reducedMotion) {
        draw(0)
      }
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(container)

    const io = new IntersectionObserver(
      (entries) => {
        st.inView = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.02 },
    )
    io.observe(container)

    if (st.reducedMotion) {
      draw(0)
      return () => {
        ro.disconnect()
        io.disconnect()
        gl.deleteTexture(tex)
        gl.deleteBuffer(quad)
        gl.deleteProgram(program)
        gl.deleteShader(vs)
        gl.deleteShader(fs)
      }
    }

    let rafId = 0
    const startTime = performance.now()
    let lastTime = startTime

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick)
      if (!st.inView || document.hidden) {
        lastTime = now
        return
      }
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      const ease = Math.min(1, dt * 7.5)
      st.curX += (st.targetX - st.curX) * ease
      st.curY += (st.targetY - st.curY) * ease
      st.curActive += (st.targetActive - st.curActive) * Math.min(1, dt * 5.0)

      st.elapsed = (now - startTime) / 1000
      draw(st.elapsed)
    }

    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(rafId)
      ro.disconnect()
      io.disconnect()
      gl.deleteTexture(tex)
      gl.deleteBuffer(quad)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [])

  const mapToSdfUv = (clientX: number, clientY: number) => {
    const el = containerRef.current
    if (!el) return { u: 0.5, v: 0.5 }
    const rect = el.getBoundingClientRect()
    let u = (clientX - rect.left) / Math.max(1, rect.width)
    let v = (clientY - rect.top) / Math.max(1, rect.height) - 0.012
    const canvasAspect = rect.width / Math.max(1, rect.height)
    const sdfAspect = SDF_W / SDF_H
    const zoom = canvasAspect < 0.85 ? 0.90 : canvasAspect > 1.75 ? 1.04 : 1.00
    if (canvasAspect > sdfAspect) {
      u = (u - 0.5) * (canvasAspect / sdfAspect) * zoom + 0.5
      v = (v - 0.5) * zoom + 0.5
    } else {
      u = (u - 0.5) * zoom + 0.5
      v = (v - 0.5) * (sdfAspect / canvasAspect) * zoom + 0.5
    }
    return { u, v }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return
    const { u, v } = mapToSdfUv(e.clientX, e.clientY)
    interactionRef.current.targetX = u
    interactionRef.current.targetY = v
    interactionRef.current.targetActive = 1
  }

  const handlePointerLeave = () => {
    interactionRef.current.targetActive = 0
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const { u, v } = mapToSdfUv(e.clientX, e.clientY)
    interactionRef.current.rippleX = u
    interactionRef.current.rippleY = v
    interactionRef.current.rippleStart = interactionRef.current.elapsed
  }

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      className="relative h-full w-full cursor-crosshair select-none"
    >
      {fallback ? (
        <div className="flex h-full w-full items-center justify-center px-4">
          <LiquidMetalSvgFallback />
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="block h-full w-full drop-shadow-[0_34px_60px_rgba(0,0,0,0.62)]"
        />
      )}
    </div>
  )
}
