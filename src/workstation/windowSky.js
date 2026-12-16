import * as THREE from 'three';

const SKY_VERTEX = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const NOISE_GLSL = `
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p *= 2.04;
    a *= 0.5;
  }
  return v;
}
`;

const SKY_FRAGMENT = `
precision highp float;
varying vec2 vUv;

uniform float uTime;
uniform vec3 uZenithColor;
uniform vec3 uMidColor;
uniform vec3 uHorizonColor;
uniform vec2 uSunPos;
uniform float uSunAlpha;
uniform vec3 uSunColor;
uniform vec2 uMoonPos;
uniform float uMoonAlpha;
uniform float uCloudAlpha;
uniform float uAuroraAlpha;
uniform vec3 uAuroraPrimary;
uniform vec3 uAuroraSecondary;

${NOISE_GLSL}

void main() {
  vec2 uv = vUv;

  // Base atmospheric gradient + subtle low horizon haze scattering
  vec3 sky = mix(uHorizonColor, uMidColor, smoothstep(0.06, 0.52, uv.y));
  sky = mix(sky, uZenithColor, smoothstep(0.42, 0.96, uv.y));
  float horizonHaze = exp(-abs(uv.y - 0.14) * 7.5) * 0.24;
  sky = mix(sky, uHorizonColor * 1.12, horizonHaze);

  vec2 aspectUv = vec2(uv.x * 1.65, uv.y);

  // Solar disc + multi-lobe Mie & Rayleigh scattering glow
  if (uSunAlpha > 0.01) {
    vec2 sunAspect = vec2(uSunPos.x * 1.65, uSunPos.y);
    float dSun = distance(aspectUv, sunAspect);
    float sunDisc = smoothstep(0.048, 0.031, dSun);
    float innerAureole = exp(-dSun * 6.8) * 0.65;
    float outerScatter = exp(-dSun * 2.1) * 0.28;
    sky += uSunColor * (innerAureole + outerScatter) * uSunAlpha * 0.9;
    sky = mix(sky, mix(uSunColor, vec3(1.0, 0.98, 0.92), 0.7), sunDisc * uSunAlpha);
  }

  // Shaded Lunar disc + subtle crater maria + cool silver atmospheric corona
  if (uMoonAlpha > 0.01) {
    vec2 moonAspect = vec2(uMoonPos.x * 1.65, uMoonPos.y);
    float dMoon = distance(aspectUv, moonAspect);
    float moonDisc = smoothstep(0.041, 0.032, dMoon);
    vec2 localMoon = (aspectUv - moonAspect) / 0.041;
    float maria = 0.84 + 0.16 * fbm(localMoon * 5.2 + vec2(1.7, 3.1));
    float limb = smoothstep(-0.75, 0.45, localMoon.x * 0.72 + localMoon.y * 0.28 + 0.32);
    float moonGlow = exp(-dMoon * 7.2) * 0.36 + exp(-dMoon * 2.6) * 0.09;
    sky += vec3(0.56, 0.74, 1.0) * moonGlow * uMoonAlpha;
    vec3 moonSurf = vec3(0.95, 0.97, 1.0) * maria * (0.28 + 0.72 * limb);
    sky = mix(sky, moonSurf, moonDisc * uMoonAlpha);
  }

  // Flowing Aurora Borealis curtains with vertical geomagnetic striations
  if (uAuroraAlpha > 0.01) {
    float t = uTime * 0.14;
    float baseArc = 0.56 + 0.09 * sin(uv.x * 3.4 - t * 0.8);
    float vertMask = smoothstep(baseArc - 0.22, baseArc + 0.02, uv.y) * smoothstep(0.98, baseArc + 0.04, uv.y);

    float sway1 = sin(uv.x * 7.2 + t * 1.5 + fbm(vec2(uv.x * 2.6 - t * 0.35, uv.y * 1.5)) * 4.4);
    float sway2 = cos(uv.x * 4.6 - t * 1.1 + fbm(vec2(uv.x * 3.3 + t * 0.28, uv.y * 1.9)) * 3.8);
    float curtain1 = smoothstep(0.18, 0.96, 0.5 + 0.5 * sway1);
    float curtain2 = smoothstep(0.28, 0.96, 0.5 + 0.5 * sway2);

    // Tall vertical ionospheric ray pillars
    float rays = 0.45 + 0.75 * fbm(vec2(uv.x * 22.0 + t * 0.45 + sway1 * 0.35, uv.y * 1.35 - t * 0.18));
    float altFrac = clamp((uv.y - (baseArc - 0.16)) / 0.45, 0.0, 1.0);
    vec3 auroraCol = mix(uAuroraPrimary, uAuroraSecondary, smoothstep(0.25, 0.88, altFrac + sway2 * 0.08));
    float intensity = vertMask * (curtain1 * 0.74 + curtain2 * 0.52) * rays;
    sky += auroraCol * intensity * uAuroraAlpha * 0.92;
  }

  // High wispy cirrus layer (fast upper winds)
  if (uCloudAlpha > 0.01) {
    float cirrusMask = smoothstep(0.32, 0.64, uv.y) * smoothstep(0.98, 0.68, uv.y);
    float cirrus = fbm(vec2(uv.x * 2.1 + uTime * 0.014, uv.y * 7.8));
    float cirrusAlpha = smoothstep(0.54, 0.82, cirrus) * cirrusMask * uCloudAlpha * 0.38;
    vec3 cirrusCol = mix(vec3(0.92, 0.95, 1.0), uSunColor, clamp(uSunAlpha * 0.55, 0.0, 0.6));
    sky = mix(sky, cirrusCol, cirrusAlpha);

    // Sculpted drifting cumulus banks with sunlit silver/gold rims
    vec2 cloudUv = vec2(uv.x * 3.0 + uTime * 0.022, uv.y * 5.2);
    float cBase = fbm(cloudUv);
    float cDetail = fbm(cloudUv * 1.95 - vec2(uTime * 0.014, 0.004));
    float density = smoothstep(0.45, 0.76, cBase * 0.68 + cDetail * 0.32);

    // Sample slightly toward upper/sun side for sunlit cloud ridge highlight
    vec2 sunDir = normalize(vec2(uSunPos.x - 0.5, max(0.25, uSunPos.y - 0.3)) + 0.001);
    float cShadow = fbm(cloudUv + sunDir * 0.12);
    float crestLight = clamp((cBase - cShadow) * 3.2 + 0.55, 0.0, 1.0);

    float altMask = smoothstep(0.14, 0.34, uv.y) * smoothstep(0.92, 0.56, uv.y);
    vec3 cloudShadowCol = mix(uMidColor * 0.72, uHorizonColor * 0.86, 0.35);
    vec3 cloudRimCol = mix(vec3(0.94, 0.96, 1.0), uSunColor * 1.08, uSunAlpha * 0.65);
    vec3 cloudCol = mix(cloudShadowCol, cloudRimCol, crestLight);
    if (uAuroraAlpha > 0.05) {
      cloudCol = mix(cloudCol, uMidColor * 0.65 + uAuroraPrimary * 0.12, uAuroraAlpha * 0.65);
    }
    sky = mix(sky, cloudCol, density * altMask * uCloudAlpha * 0.74);
  }

  gl_FragColor = vec4(sky, 1.0);
}
`;

const WATER_FRAGMENT = `
precision highp float;
varying vec2 vUv;

uniform float uTime;
uniform vec3 uHorizonColor;
uniform vec3 uMidColor;
uniform vec2 uSunPos;
uniform float uSunAlpha;
uniform vec3 uSunColor;
uniform vec2 uMoonPos;
uniform float uMoonAlpha;
uniform float uAuroraAlpha;
uniform vec3 uAuroraPrimary;
uniform float uCityAlpha;

${NOISE_GLSL}

void main() {
  vec2 uv = vUv;
  // Perspective foreshortening: waves get denser toward the far shoreline (uv.y -> 1.0)
  float depth = mix(2.5, 18.0, pow(uv.y, 1.4));
  float t = uTime * 0.85;

  float w1 = sin(uv.x * 26.0 + depth * 1.4 - t * 1.7 + noise(vec2(uv.x * 8.0, depth * 0.6)) * 2.5);
  float w2 = cos(uv.x * 41.0 - depth * 2.1 + t * 1.25);
  float micro = fbm(vec2(uv.x * 16.0 + t * 0.18, depth * 0.8 - t * 0.22));
  float ripple = (w1 * 0.42 + w2 * 0.32 + (micro - 0.5) * 0.75);

  // Base water reflection color darkened slightly from sky reflection
  vec3 water = mix(uMidColor * 0.52, uHorizonColor * 0.78, smoothstep(0.05, 0.95, uv.y));
  water *= 0.84 + 0.16 * ripple;

  // Specular sun glitter path dancing across ripples
  if (uSunAlpha > 0.01) {
    float dx = abs((uv.x + ripple * 0.018) - uSunPos.x);
    float bandWidth = mix(0.14, 0.032, uv.y);
    float shimmer = exp(-dx / bandWidth) * smoothstep(0.08, 0.82, 0.5 + 0.5 * w1 + micro * 0.35);
    water += uSunColor * shimmer * uSunAlpha * 0.95;
  }

  // Lunar glitter path on midnight water
  if (uMoonAlpha > 0.01) {
    float dx = abs((uv.x + ripple * 0.016) - uMoonPos.x);
    float bandWidth = mix(0.11, 0.025, uv.y);
    float shimmer = exp(-dx / bandWidth) * smoothstep(0.12, 0.85, 0.5 + 0.5 * w2 + micro * 0.32);
    water += vec3(0.68, 0.82, 1.0) * shimmer * uMoonAlpha * 0.82;
  }

  // Aurora water shimmer at night
  if (uAuroraAlpha > 0.02) {
    float auroraBand = 0.5 + 0.5 * sin(uv.x * 8.0 + uTime * 0.45 + ripple * 0.6);
    water += uAuroraPrimary * auroraBand * uAuroraAlpha * 0.18 * (0.4 + 0.6 * uv.y);
  }

  // Warm city light vertical reflections near shoreline
  if (uCityAlpha > 0.02) {
    float shoreDist = smoothstep(0.28, 0.98, uv.y);
    float cityColumns = pow(max(0.0, noise(vec2(floor(uv.x * 34.0), 1.5))), 2.2);
    float colTwinkle = 0.55 + 0.45 * sin(uTime * 2.6 + uv.x * 48.0 + ripple * 3.0);
    water += vec3(1.0, 0.78, 0.46) * shoreDist * cityColumns * colTwinkle * uCityAlpha * 0.55;
  }

  // Misty atmospheric blend right at the far shoreline edge
  float mistEdge = smoothstep(0.84, 1.0, uv.y);
  water = mix(water, uHorizonColor * 0.82, mistEdge * 0.62);

  gl_FragColor = vec4(water, 1.0);
}
`;

const STARS_VERTEX = `
attribute float aSeed;
attribute float aSize;
attribute vec3 aTint;
uniform float uTime;
uniform float uPixelRatio;
varying float vTwinkle;
varying vec3 vTint;

void main() {
  vTint = aTint;
  float wave1 = sin(uTime * (1.2 + fract(aSeed) * 2.4) + aSeed * 12.0);
  float wave2 = cos(uTime * (0.7 + fract(aSeed * 3.1) * 1.7) + aSeed * 5.0);
  vTwinkle = 0.52 + 0.48 * (0.6 * wave1 + 0.4 * wave2);

  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = clamp(aSize * uPixelRatio * (5.2 / max(1.0, -mvPos.z)), 1.5, 9.0);
  gl_Position = projectionMatrix * mvPos;
}
`;

const STARS_FRAGMENT = `
precision highp float;
uniform float uOpacity;
varying float vTwinkle;
varying vec3 vTint;

void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float core = smoothstep(0.48, 0.06, d);
  float sparkle = exp(-d * 6.5);
  gl_FragColor = vec4(vTint, (core * 0.55 + sparkle * 0.7) * vTwinkle * uOpacity);
}
`;

const MIST_FRAGMENT = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec3 uMistColor;
uniform float uOpacity;

${NOISE_GLSL}

void main() {
  vec2 uv = vUv;
  float n1 = fbm(vec2(uv.x * 2.6 - uTime * 0.028, uv.y * 2.2));
  float n2 = fbm(vec2(uv.x * 4.1 + uTime * 0.017, uv.y * 3.4));
  float wisps = smoothstep(0.32, 0.78, n1 * 0.65 + n2 * 0.35);
  float edgeX = smoothstep(0.0, 0.16, uv.x) * smoothstep(1.0, 0.84, uv.x);
  float edgeY = smoothstep(0.0, 0.35, uv.y) * smoothstep(1.0, 0.25, uv.y);
  gl_FragColor = vec4(uMistColor, wisps * edgeX * edgeY * uOpacity);
}
`;

export function createWindowSkyMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: SKY_VERTEX,
    fragmentShader: SKY_FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uZenithColor: { value: new THREE.Color('#1455b8') },
      uMidColor: { value: new THREE.Color('#4596e3') },
      uHorizonColor: { value: new THREE.Color('#a4d9ff') },
      uSunPos: { value: new THREE.Vector2(0.5, 0.75) },
      uSunAlpha: { value: 1.0 },
      uSunColor: { value: new THREE.Color('#fff7ea') },
      uMoonPos: { value: new THREE.Vector2(0.7, 0.6) },
      uMoonAlpha: { value: 0.0 },
      uCloudAlpha: { value: 0.9 },
      uAuroraAlpha: { value: 0.0 },
      uAuroraPrimary: { value: new THREE.Color('#2ef2a4') },
      uAuroraSecondary: { value: new THREE.Color('#7c5cff') },
    },
    depthWrite: false,
  });
}

export function createWindowWaterMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: SKY_VERTEX,
    fragmentShader: WATER_FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uHorizonColor: { value: new THREE.Color('#a4d9ff') },
      uMidColor: { value: new THREE.Color('#4596e3') },
      uSunPos: { value: new THREE.Vector2(0.5, 0.75) },
      uSunAlpha: { value: 1.0 },
      uSunColor: { value: new THREE.Color('#fff7ea') },
      uMoonPos: { value: new THREE.Vector2(0.7, 0.6) },
      uMoonAlpha: { value: 0.0 },
      uAuroraAlpha: { value: 0.0 },
      uAuroraPrimary: { value: new THREE.Color('#2ef2a4') },
      uCityAlpha: { value: 0.0 },
    },
    depthWrite: true,
  });
}

export function createWindowStarsMaterial(pixelRatio = 1) {
  return new THREE.ShaderMaterial({
    vertexShader: STARS_VERTEX,
    fragmentShader: STARS_FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uPixelRatio: { value: pixelRatio },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

export function createWindowMistMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: SKY_VERTEX,
    fragmentShader: MIST_FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uMistColor: { value: new THREE.Color('#b8d4ec') },
      uOpacity: { value: 0.16 },
    },
    transparent: true,
    depthWrite: false,
  });
}
