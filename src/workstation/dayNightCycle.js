import * as THREE from 'three';

export const TIME_PRESETS = [
  { id: 'live', label: 'Live Local', hour: null },
  { id: 'dawn', label: 'Dawn', hour: 6.1 },
  { id: 'noon', label: 'Midday', hour: 13.0 },
  { id: 'sunset', label: 'Golden Hour', hour: 18.1 },
  { id: 'twilight', label: 'Twilight', hour: 19.35 },
  { id: 'night', label: 'Aurora Night', hour: 23.0 },
];

const KEYFRAMES = [
  {
    hour: 0.0,
    phase: 'Midnight Cosmos',
    zenith: '#030611',
    mid: '#081226',
    horizon: '#10213d',
    roomWall: '#121622',
    roomBg: '#0b0e16',
    sunColor: '#6f96e8',
    sunIntensity: 0.14,
    ambientIntensity: 0.34,
    envIntensity: 0.42,
    sunAlpha: 0.0,
    moonAlpha: 1.0,
    starAlpha: 1.0,
    auroraAlpha: 1.0,
    cloudAlpha: 0.12,
    cityAlpha: 1.0,
    birdsAlpha: 0.0,
    firefliesAlpha: 1.0,
    lampBoost: 1.0,
  },
  {
    hour: 4.5,
    phase: 'Pre-Dawn',
    zenith: '#070c1f',
    mid: '#141736',
    horizon: '#31234a',
    roomWall: '#171928',
    roomBg: '#0e101a',
    sunColor: '#9197e6',
    sunIntensity: 0.18,
    ambientIntensity: 0.4,
    envIntensity: 0.48,
    sunAlpha: 0.0,
    moonAlpha: 0.72,
    starAlpha: 0.82,
    auroraAlpha: 0.72,
    cloudAlpha: 0.22,
    cityAlpha: 0.85,
    birdsAlpha: 0.0,
    firefliesAlpha: 0.75,
    lampBoost: 0.9,
  },
  {
    hour: 6.0,
    phase: 'Sunrise',
    zenith: '#1e396b',
    mid: '#7a5170',
    horizon: '#ff905c',
    roomWall: '#2e2221',
    roomBg: '#1e1615',
    sunColor: '#ffb07a',
    sunIntensity: 1.45,
    ambientIntensity: 0.72,
    envIntensity: 0.78,
    sunAlpha: 0.75,
    moonAlpha: 0.08,
    starAlpha: 0.18,
    auroraAlpha: 0.1,
    cloudAlpha: 0.76,
    cityAlpha: 0.22,
    birdsAlpha: 0.75,
    firefliesAlpha: 0.12,
    lampBoost: 0.45,
  },
  {
    hour: 8.5,
    phase: 'Morning Light',
    zenith: '#1458ba',
    mid: '#4294e3',
    horizon: '#a3d8ff',
    roomWall: '#2d2522',
    roomBg: '#1c1816',
    sunColor: '#ffedd4',
    sunIntensity: 1.25,
    ambientIntensity: 0.58,
    envIntensity: 0.55,
    sunAlpha: 0.92,
    moonAlpha: 0.0,
    starAlpha: 0.0,
    auroraAlpha: 0.0,
    cloudAlpha: 0.88,
    cityAlpha: 0.0,
    birdsAlpha: 0.95,
    firefliesAlpha: 0.0,
    lampBoost: 0.16,
  },
  {
    hour: 13.0,
    phase: 'Bright Midday',
    zenith: '#0f4cb5',
    mid: '#3588df',
    horizon: '#93d0ff',
    roomWall: '#302724',
    roomBg: '#1e1917',
    sunColor: '#fff5e6',
    sunIntensity: 1.38,
    ambientIntensity: 0.62,
    envIntensity: 0.58,
    sunAlpha: 1.0,
    moonAlpha: 0.0,
    starAlpha: 0.0,
    auroraAlpha: 0.0,
    cloudAlpha: 0.95,
    cityAlpha: 0.0,
    birdsAlpha: 0.85,
    firefliesAlpha: 0.0,
    lampBoost: 0.1,
  },
  {
    hour: 16.5,
    phase: 'Warm Afternoon',
    zenith: '#1a52a6',
    mid: '#5287cc',
    horizon: '#f5c28e',
    roomWall: '#2c2320',
    roomBg: '#1c1715',
    sunColor: '#ffd9a8',
    sunIntensity: 1.28,
    ambientIntensity: 0.56,
    envIntensity: 0.52,
    sunAlpha: 0.9,
    moonAlpha: 0.0,
    starAlpha: 0.0,
    auroraAlpha: 0.0,
    cloudAlpha: 0.9,
    cityAlpha: 0.06,
    birdsAlpha: 1.0,
    firefliesAlpha: 0.0,
    lampBoost: 0.22,
  },
  {
    hour: 18.1,
    phase: 'Golden Hour',
    zenith: '#212257',
    mid: '#7a3e65',
    horizon: '#ff6f3d',
    roomWall: '#2d1f1f',
    roomBg: '#1c1314',
    sunColor: '#ff9652',
    sunIntensity: 1.72,
    ambientIntensity: 0.74,
    envIntensity: 0.82,
    sunAlpha: 0.78,
    moonAlpha: 0.12,
    starAlpha: 0.2,
    auroraAlpha: 0.1,
    cloudAlpha: 0.84,
    cityAlpha: 0.56,
    birdsAlpha: 0.7,
    firefliesAlpha: 0.25,
    lampBoost: 0.68,
  },
  {
    hour: 19.35,
    phase: 'Blue Twilight',
    zenith: '#0a122e',
    mid: '#1b214d',
    horizon: '#45316b',
    roomWall: '#191c2b',
    roomBg: '#10131e',
    sunColor: '#8faaff',
    sunIntensity: 0.38,
    ambientIntensity: 0.48,
    envIntensity: 0.56,
    sunAlpha: 0.04,
    moonAlpha: 0.78,
    starAlpha: 0.78,
    auroraAlpha: 0.68,
    cloudAlpha: 0.35,
    cityAlpha: 0.92,
    birdsAlpha: 0.0,
    firefliesAlpha: 0.85,
    lampBoost: 0.95,
  },
  {
    hour: 21.5,
    phase: 'Aurora Night',
    zenith: '#030611',
    mid: '#081329',
    horizon: '#102240',
    roomWall: '#121622',
    roomBg: '#0b0e16',
    sunColor: '#7599f0',
    sunIntensity: 0.18,
    ambientIntensity: 0.36,
    envIntensity: 0.44,
    sunAlpha: 0.0,
    moonAlpha: 1.0,
    starAlpha: 1.0,
    auroraAlpha: 1.0,
    cloudAlpha: 0.14,
    cityAlpha: 1.0,
    birdsAlpha: 0.0,
    firefliesAlpha: 1.0,
    lampBoost: 1.0,
  },
  {
    hour: 24.0,
    phase: 'Midnight Cosmos',
    zenith: '#030611',
    mid: '#081226',
    horizon: '#10213d',
    roomWall: '#121622',
    roomBg: '#0b0e16',
    sunColor: '#6f96e8',
    sunIntensity: 0.14,
    ambientIntensity: 0.34,
    envIntensity: 0.42,
    sunAlpha: 0.0,
    moonAlpha: 1.0,
    starAlpha: 1.0,
    auroraAlpha: 1.0,
    cloudAlpha: 0.12,
    cityAlpha: 1.0,
    birdsAlpha: 0.0,
    firefliesAlpha: 1.0,
    lampBoost: 1.0,
  },
];

const cA = new THREE.Color();
const cB = new THREE.Color();

function lerpHex(hexA, hexB, t, outColor) {
  cA.set(hexA);
  cB.set(hexB);
  return outColor.copy(cA).lerp(cB, t);
}

export function getLiveDecimalHour(date = new Date()) {
  return date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600;
}

export function formatHourLabel(hour) {
  const normalized = ((hour % 24) + 24) % 24;
  const h24 = Math.floor(normalized);
  const mins = Math.floor((normalized - h24) * 60);
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(mins).padStart(2, '0')} ${suffix}`;
}

export function getLocalTimeZoneLabel() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return tz ? tz.replace(/_/g, ' ') : 'Local Time';
  } catch {
    return 'Local Time';
  }
}

export function sampleDayNightState(rawHour, out = {}) {
  const hour = ((rawHour % 24) + 24) % 24;
  let k0 = KEYFRAMES[0];
  let k1 = KEYFRAMES[KEYFRAMES.length - 1];

  for (let i = 0; i < KEYFRAMES.length - 1; i += 1) {
    if (hour >= KEYFRAMES[i].hour && hour <= KEYFRAMES[i + 1].hour) {
      k0 = KEYFRAMES[i];
      k1 = KEYFRAMES[i + 1];
      break;
    }
  }

  const span = Math.max(0.001, k1.hour - k0.hour);
  const t = THREE.MathUtils.smoothstep((hour - k0.hour) / span, 0, 1);

  out.zenith = lerpHex(k0.zenith, k1.zenith, t, out.zenith || new THREE.Color());
  out.mid = lerpHex(k0.mid, k1.mid, t, out.mid || new THREE.Color());
  out.horizon = lerpHex(k0.horizon, k1.horizon, t, out.horizon || new THREE.Color());
  out.roomWall = lerpHex(k0.roomWall, k1.roomWall, t, out.roomWall || new THREE.Color());
  out.roomBg = lerpHex(k0.roomBg, k1.roomBg, t, out.roomBg || new THREE.Color());
  out.sunColor = lerpHex(k0.sunColor, k1.sunColor, t, out.sunColor || new THREE.Color());

  const num = (key) => THREE.MathUtils.lerp(k0[key], k1[key], t);
  out.sunIntensity = num('sunIntensity');
  out.ambientIntensity = num('ambientIntensity');
  out.envIntensity = num('envIntensity');
  out.sunAlpha = num('sunAlpha');
  out.moonAlpha = num('moonAlpha');
  out.starAlpha = num('starAlpha');
  out.auroraAlpha = num('auroraAlpha');
  out.cloudAlpha = num('cloudAlpha');
  out.cityAlpha = num('cityAlpha');
  out.birdsAlpha = num('birdsAlpha');
  out.firefliesAlpha = num('firefliesAlpha');
  out.lampBoost = num('lampBoost');
  out.isNight = hour < 5.75 || hour >= 18.9;
  out.phase = t < 0.5 ? k0.phase : k1.phase;
  out.hour = hour;

  // Sun arc across window UV space (x: 0.14..0.86, y: 0.22..0.84)
  const dayT = THREE.MathUtils.clamp((hour - 5.5) / 13.0, 0, 1);
  out.sunUvX = THREE.MathUtils.lerp(0.14, 0.86, dayT);
  out.sunUvY = 0.2 + Math.sin(dayT * Math.PI) * 0.62;

  // Moon arc during night hours (18:30 -> 06:00)
  const nightHour = hour >= 18.5 ? hour - 18.5 : hour + 5.5;
  const nightT = THREE.MathUtils.clamp(nightHour / 11.5, 0, 1);
  out.moonUvX = THREE.MathUtils.lerp(0.2, 0.82, nightT);
  out.moonUvY = 0.28 + Math.sin(nightT * Math.PI) * 0.54;

  return out;
}
