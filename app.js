(function () {
  'use strict';

  // ---------- Constants & Data ----------
  const KAABA = { lat: 21.4225, lng: 39.8262 };
  const STORAGE_KEY = 'waqt_pwa_state_v1';
  const VALID_TABS = ['today', 'widgets', 'alerts', 'qibla', 'settings'];

  const CITIES = [
    // Pakistan
    { id: 'karachi', zone: 'Asia/Karachi', group: 'Pakistan', name: 'Karachi', country: 'Pakistan', lat: 24.8607, lng: 67.0011, tz: 5, defaultMethod: 'karachi', defaultAsr: 'hanafi' },
    { id: 'lahore', zone: 'Asia/Karachi', group: 'Pakistan', name: 'Lahore', country: 'Pakistan', lat: 31.5204, lng: 74.3587, tz: 5, defaultMethod: 'karachi', defaultAsr: 'hanafi' },
    { id: 'islamabad', zone: 'Asia/Karachi', group: 'Pakistan', name: 'Islamabad', country: 'Pakistan', lat: 33.6844, lng: 73.0479, tz: 5, defaultMethod: 'karachi', defaultAsr: 'hanafi' },
    { id: 'rawalpindi', zone: 'Asia/Karachi', group: 'Pakistan', name: 'Rawalpindi', country: 'Pakistan', lat: 33.5651, lng: 73.0169, tz: 5, defaultMethod: 'karachi', defaultAsr: 'hanafi' },
    { id: 'peshawar', zone: 'Asia/Karachi', group: 'Pakistan', name: 'Peshawar', country: 'Pakistan', lat: 34.0151, lng: 71.5249, tz: 5, defaultMethod: 'karachi', defaultAsr: 'hanafi' },
    { id: 'multan', zone: 'Asia/Karachi', group: 'Pakistan', name: 'Multan', country: 'Pakistan', lat: 30.1575, lng: 71.5249, tz: 5, defaultMethod: 'karachi', defaultAsr: 'hanafi' },
    { id: 'quetta', zone: 'Asia/Karachi', group: 'Pakistan', name: 'Quetta', country: 'Pakistan', lat: 30.1798, lng: 66.9750, tz: 5, defaultMethod: 'karachi', defaultAsr: 'hanafi' },
    { id: 'faisalabad', zone: 'Asia/Karachi', group: 'Pakistan', name: 'Faisalabad', country: 'Pakistan', lat: 31.4504, lng: 73.1350, tz: 5, defaultMethod: 'karachi', defaultAsr: 'hanafi' },
    // Global
    { id: 'makkah', zone: 'Asia/Riyadh', group: 'Global', name: 'Makkah', country: 'Saudi Arabia', lat: 21.3891, lng: 39.8579, tz: 3, defaultMethod: 'makkah', defaultAsr: 'standard' },
    { id: 'madinah', zone: 'Asia/Riyadh', group: 'Global', name: 'Madinah', country: 'Saudi Arabia', lat: 24.5247, lng: 39.5692, tz: 3, defaultMethod: 'makkah', defaultAsr: 'standard' },
    { id: 'dubai', zone: 'Asia/Dubai', group: 'Global', name: 'Dubai', country: 'UAE', lat: 25.2048, lng: 55.2708, tz: 4, defaultMethod: 'mwl', defaultAsr: 'standard' },
    { id: 'istanbul', zone: 'Europe/Istanbul', group: 'Global', name: 'Istanbul', country: 'Turkey', lat: 41.0082, lng: 28.9784, tz: 3, defaultMethod: 'mwl', defaultAsr: 'hanafi' },
    { id: 'cairo', zone: 'Africa/Cairo', group: 'Global', name: 'Cairo', country: 'Egypt', lat: 30.0444, lng: 31.2357, tz: 2, defaultMethod: 'egypt', defaultAsr: 'standard' },
    { id: 'london', zone: 'Europe/London', group: 'Global', name: 'London', country: 'UK', lat: 51.5072, lng: -0.1276, tz: 0, defaultMethod: 'mwl', defaultAsr: 'hanafi' },
    { id: 'newyork', zone: 'America/New_York', group: 'Global', name: 'New York', country: 'USA', lat: 40.7128, lng: -74.0060, tz: -5, defaultMethod: 'isna', defaultAsr: 'standard' },
    { id: 'kualalumpur', zone: 'Asia/Kuala_Lumpur', group: 'Global', name: 'Kuala Lumpur', country: 'Malaysia', lat: 3.1390, lng: 101.6869, tz: 8, defaultMethod: 'mwl', defaultAsr: 'standard' },
    { id: 'jakarta', zone: 'Asia/Jakarta', group: 'Global', name: 'Jakarta', country: 'Indonesia', lat: -6.2088, lng: 106.8456, tz: 7, defaultMethod: 'mwl', defaultAsr: 'standard' }
  ];

  const METHODS = {
    karachi: { name: 'Univ. of Islamic Sciences, Karachi', short: 'Karachi', fajr: 18, isha: 18, ishaMin: null },
    mwl: { name: 'Muslim World League (MWL)', short: 'MWL', fajr: 18, isha: 17, ishaMin: null },
    makkah: { name: 'Umm al-Qura, Makkah', short: 'Umm al-Qura', fajr: 18.5, isha: null, ishaMin: 90 },
    isna: { name: 'ISNA (North America)', short: 'ISNA', fajr: 15, isha: 15, ishaMin: null },
    egypt: { name: 'Egyptian General Authority', short: 'Egypt', fajr: 19.5, isha: 17.5, ishaMin: null }
  };

  const FIVE_PRAYERS = [
    { key: 'fajr', label: 'Fajr', arabic: 'الفجر' },
    { key: 'dhuhr', label: 'Dhuhr', arabic: 'الظهر' },
    { key: 'asr', label: 'Asr', arabic: 'العصر' },
    { key: 'maghrib', label: 'Maghrib', arabic: 'المغرب' },
    { key: 'isha', label: 'Isha', arabic: 'العشاء' }
  ];

  const ALERT_MODES = [
    { id: 'adhan', label: 'Adhan Call' },
    { id: 'chime', label: 'Soft Chime' },
    { id: 'silent', label: 'Silent' },
    { id: 'off', label: 'Off' }
  ];

  const DEFAULT_STATE = {
    activeTab: 'today',
    clockMode: 'digital',
    appTheme: 'auto',
    cityId: 'karachi',
    customCityName: 'Custom Location',
    lat: 24.8607,
    lng: 67.0011,
    tz: 5,
    method: 'karachi',
    asrMethod: 'hanafi',
    timeFormat: '12',
    hijriOffset: 0,
    offsets: { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
    alerts: {
      fajr: { mode: 'adhan', preMin: 15 },
      dhuhr: { mode: 'adhan', preMin: 10 },
      asr: { mode: 'adhan', preMin: 10 },
      maghrib: { mode: 'adhan', preMin: 5 },
      isha: { mode: 'chime', preMin: 10 }
    },
    fajrGuard: true,
    autoSilentMin: 15,
    widgetTheme: 'emerald',
    widgetShowArabic: true,
    widgetShowSunrise: true,
    widgetShowSeconds: false,
    extraOpen: false,
    prayedByDate: {},
    phoneHeading: 0,
    installDismissed: false,
    zone: null,
    tasbih: 0,
    qaza: {},
    adhanSound: 'melodic',
    compassOn: false
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        ...clone(DEFAULT_STATE),
        ...parsed,
        offsets: { ...DEFAULT_STATE.offsets, ...(parsed.offsets || {}) },
        alerts: { ...DEFAULT_STATE.alerts, ...(parsed.alerts || {}) },
        prayedByDate: parsed.prayedByDate || {}
      };
    } catch (e) {
      return clone(DEFAULT_STATE);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage errors
    }
  }

  let state = loadState();
  let toastTimer = null;
  let lastListHtml = '';
  const firedAlerts = new Set();
  let compassListening = false;
  let sensorTilted = false;
  let deferredInstallPrompt = null;
  let swRegistration = null;
  let waitingWorker = null;

  // Apply URL hash tab shortcut (e.g. ./index.html#qibla)
  const initialHash = (location.hash || '').replace('#', '').toLowerCase();
  if (VALID_TABS.includes(initialHash)) {
    state.activeTab = initialHash;
  }

  // ---------- App Theme ----------
  function getEffectiveTheme() {
    if (state.appTheme === 'light' || state.appTheme === 'dark') return state.appTheme;
    return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
  }

  function applyAppTheme() {
    const root = document.documentElement;
    const meta = document.getElementById('metaThemeColor');
    const effective = getEffectiveTheme();

    if (state.appTheme === 'light' || state.appTheme === 'dark') {
      root.setAttribute('data-theme', state.appTheme);
    } else {
      root.removeAttribute('data-theme');
    }
    if (meta) meta.setAttribute('content', effective === 'dark' ? '#0b1412' : '#0b4f41');

    const sun = document.getElementById('themeIconSun');
    const moon = document.getElementById('themeIconMoon');
    const btn = document.getElementById('headerThemeBtn');
    if (sun && moon) {
      sun.classList.toggle('hidden', effective !== 'dark');
      moon.classList.toggle('hidden', effective === 'dark');
    }
    if (btn) {
      const label = effective === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
    }
    document.querySelectorAll('.theme-mode-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.themeChoice === state.appTheme);
    });
  }

  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onSchemeChange = () => {
      if (state.appTheme === 'auto') applyAppTheme();
    };
    if (mq.addEventListener) mq.addEventListener('change', onSchemeChange);
    else if (mq.addListener) mq.addListener(onSchemeChange);
  }

  // ---------- Astronomical Prayer Time Engine ----------
  const dtr = (d) => (d * Math.PI) / 180;
  const rtd = (r) => (r * 180) / Math.PI;
  const sinD = (d) => Math.sin(dtr(d));
  const cosD = (d) => Math.cos(dtr(d));
  const tanD = (d) => Math.tan(dtr(d));
  const arcsinD = (x) => rtd(Math.asin(Math.max(-1, Math.min(1, x))));
  const arccosD = (x) => rtd(Math.acos(Math.max(-1, Math.min(1, x))));
  const arctan2D = (y, x) => rtd(Math.atan2(y, x));
  const arccotD = (x) => rtd(Math.atan(1 / x));
  const fixAngle = (a, b) => {
    const v = a - b * Math.floor(a / b);
    return v < 0 ? v + b : v;
  };
  const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  function julianDate(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    const A = Math.floor(y / 100);
    const B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }

  function sunPosition(jd) {
    const D = jd - 2451545.0;
    const g = fixAngle(357.529 + 0.98560028 * D, 360);
    const q = fixAngle(280.459 + 0.98564736 * D, 360);
    const L = fixAngle(q + 1.915 * sinD(g) + 0.020 * sinD(2 * g), 360);
    const e = 23.439 - 0.00000036 * D;
    const RA = arctan2D(cosD(e) * sinD(L), cosD(L)) / 15;
    let eqt = q / 15 - fixAngle(RA, 24);
    if (eqt > 12) eqt -= 24;
    if (eqt < -12) eqt += 24;
    const decl = arcsinD(sinD(e) * sinD(L));
    return { decl, eqt };
  }

  function computeDayMinutes(y, m, d, lat, lng, tz, methodId, asrMethod, offsets) {
    const method = METHODS[methodId] || METHODS.karachi;
    const jDate = julianDate(y, m, d) - lng / (15 * 24);
    const midDay = (t) => fixAngle(12 - sunPosition(jDate + t).eqt, 24);

    const sunAngleTime = (angle, t, ccw) => {
      const decl = sunPosition(jDate + t).decl;
      const noon = midDay(t);
      const cosH = (-sinD(angle) - sinD(decl) * sinD(lat)) / (cosD(decl) * cosD(lat));
      if (Math.abs(cosH) > 1) return null;
      const h = arccosD(cosH) / 15;
      return noon + (ccw ? -h : h);
    };

    const asrTime = (factor, t) => {
      const decl = sunPosition(jDate + t).decl;
      const angle = -arccotD(factor + tanD(Math.abs(lat - decl)));
      return sunAngleTime(angle, t, false);
    };

    let fajrH = sunAngleTime(method.fajr, 5 / 24, true);
    let sunriseH = sunAngleTime(0.833, 6 / 24, true);
    const dhuhrH = midDay(12 / 24);
    let asrH = asrTime(asrMethod === 'hanafi' ? 2 : 1, 13 / 24);
    let maghribH = sunAngleTime(0.833, 18 / 24, false);
    let ishaH = method.ishaMin != null
      ? (maghribH != null ? maghribH + method.ishaMin / 60 : null)
      : sunAngleTime(method.isha, 18 / 24, false);

    // High-latitude fallback: One-Seventh of Night rule
    if (sunriseH == null) sunriseH = dhuhrH - 6;
    if (maghribH == null) maghribH = dhuhrH + 6;
    const nightLen = fixAngle(sunriseH + 24 - maghribH, 24);
    if (fajrH == null) fajrH = sunriseH - nightLen / 7;
    if (ishaH == null) ishaH = maghribH + nightLen / 7;
    if (asrH == null) asrH = dhuhrH + 3.5;

    const shift = (tz - lng / 15) * 60;
    const toMin = (h, off) => Math.round(h * 60 + shift) + (off || 0);

    const fajr = toMin(fajrH, offsets.fajr);
    const sunrise = toMin(sunriseH, 0);
    const dhuhr = toMin(dhuhrH, offsets.dhuhr);
    const asr = toMin(asrH, offsets.asr);
    const maghrib = toMin(maghribH, offsets.maghrib);
    const isha = toMin(ishaH, offsets.isha);

    const ishraq = sunrise + 15;
    const nightTotalMin = (fajr + 1440 - maghrib) % 1440;
    const midnight = (maghrib + Math.round(nightTotalMin / 2)) % 1440;
    const tahajjud = (maghrib + Math.round((nightTotalMin * 2) / 3)) % 1440;

    return { fajr, sunrise, dhuhr, asr, maghrib, isha, ishraq, midnight, tahajjud };
  }

  function computeQibla(lat, lng) {
    const phi1 = dtr(lat);
    const phi2 = dtr(KAABA.lat);
    const dLon = dtr(KAABA.lng - lng);

    const y = Math.sin(dLon) * Math.cos(phi2);
    const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLon);
    const bearing = fixAngle(rtd(Math.atan2(y, x)), 360);

    const R = 6371;
    const dPhi = phi2 - phi1;
    const a = Math.sin(dPhi / 2) ** 2 + Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLon / 2) ** 2;
    const distKm = 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    return { bearing, distKm, cardinal: dirs[Math.round(bearing / 22.5) % 16] };
  }

  // ---------- Time Helpers ----------
  function tzAt(ms) {
    const city = CITIES.find((c) => c.id === state.cityId);
    const zone = city ? city.zone : state.zone;
    if (!zone) return state.tz;
    try {
      const p = {};
      new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' })
        .formatToParts(new Date(ms)).forEach((x) => { p[x.type] = Number(x.value); });
      return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - ms) / 900000) / 4;
    } catch (e) {
      return state.tz;
    }
  }

  function getCityNow() {
    state.tz = tzAt(Date.now());
    const now = new Date();
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    const d = new Date(utcMs + state.tz * 3600000);
    return {
      dateObj: d,
      y: d.getFullYear(),
      m: d.getMonth() + 1,
      d: d.getDate(),
      hh: d.getHours(),
      mm: d.getMinutes(),
      ss: d.getSeconds(),
      minutesSinceMidnight: d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60,
      dateKey: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    };
  }

  function formatMinutes(totalMin, format) {
    const norm = ((Math.round(totalMin) % 1440) + 1440) % 1440;
    const h24 = Math.floor(norm / 60);
    const m = norm % 60;
    if ((format || state.timeFormat) === '24') {
      return `${String(h24).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    }
    const ap = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 || 12;
    return `${h12}:${String(m).padStart(2, '0')} ${ap}`;
  }

  function formatDuration(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }

  function getGregorianLabel(cityNow) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return `${days[cityNow.dateObj.getDay()]}, ${cityNow.d} ${months[cityNow.m - 1]} ${cityNow.y}`;
  }

  function getHijriLabel(cityNow) {
    const adj = new Date(cityNow.dateObj.getTime() + state.hijriOffset * 86400000);
    try {
      return new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(adj);
    } catch (e) {
      const jd = Math.floor(julianDate(adj.getFullYear(), adj.getMonth() + 1, adj.getDate()) + 0.5);
      const l = jd - 1948440 + 10632;
      const n = Math.floor((l - 1) / 10631);
      const l2 = l - 10631 * n + 354;
      const j = Math.floor((10985 - l2) / 5316) * Math.floor((50 * l2) / 17719) + Math.floor(l2 / 5670) * Math.floor((43 * l2) / 15238);
      const l3 = l2 - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
      const hm = Math.floor((24 * l3) / 709);
      const hd = l3 - Math.floor((709 * hm) / 24);
      const hy = 30 * n + j - 30;
      const hMonths = ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhu al-Qadah', 'Dhu al-Hijjah'];
      return `${hd} ${hMonths[(hm - 1) % 12]} ${hy} AH`;
    }
  }

  function getCurrentCityName() {
    const found = CITIES.find((c) => c.id === state.cityId);
    return found ? found.name : (state.customCityName || 'Custom Location');
  }

  function computeStreak(cityNow) {
    const isComplete = (key) => {
      const m = state.prayedByDate[key];
      return m && FIVE_PRAYERS.every((p) => m[p.key]);
    };
    let streak = 0;
    const cursor = new Date(cityNow.y, cityNow.m - 1, cityNow.d);
    if (!isComplete(cityNow.dateKey)) {
      cursor.setDate(cursor.getDate() - 1);
    }
    for (let i = 0; i < 365; i++) {
      const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`;
      if (isComplete(key)) {
        streak++;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }

  function getScheduleContext(cityNow) {
    const today = computeDayMinutes(cityNow.y, cityNow.m, cityNow.d, state.lat, state.lng, state.tz, state.method, state.asrMethod, state.offsets);
    const nowMin = cityNow.minutesSinceMidnight;

    let nextKey = 'fajr';
    let nextMin = today.fajr + 1440;
    let prevKey = 'isha';
    let prevMin = today.isha;

    if (nowMin < today.fajr) {
      nextKey = 'fajr'; nextMin = today.fajr; prevKey = 'isha'; prevMin = today.isha - 1440;
    } else if (nowMin < today.dhuhr) {
      nextKey = 'dhuhr'; nextMin = today.dhuhr; prevKey = 'fajr'; prevMin = today.fajr;
    } else if (nowMin < today.asr) {
      nextKey = 'asr'; nextMin = today.asr; prevKey = 'dhuhr'; prevMin = today.dhuhr;
    } else if (nowMin < today.maghrib) {
      nextKey = 'maghrib'; nextMin = today.maghrib; prevKey = 'asr'; prevMin = today.asr;
    } else if (nowMin < today.isha) {
      nextKey = 'isha'; nextMin = today.isha; prevKey = 'maghrib'; prevMin = today.maghrib;
    }

    const totalWindow = Math.max(1, nextMin - prevMin);
    const elapsed = Math.max(0, Math.min(totalWindow, nowMin - prevMin));
    const pct = Math.round((elapsed / totalWindow) * 100);
    const remainingSec = Math.max(0, (nextMin - nowMin) * 60);

    let activePrayerKey = prevKey;
    let windowStatusLabel = `Current: ${capitalize(prevKey)}`;
    if (prevKey === 'fajr' && nowMin >= today.sunrise) {
      activePrayerKey = null;
      windowStatusLabel = 'Post-Sunrise · Dhuhr upcoming';
    }

    return { today, nextKey, nextMin, prevKey, prevMin, pct, remainingSec, activePrayerKey, windowStatusLabel };
  }

  // ---------- Respectful Synthesized Audio (Offline Web Audio API) ----------
  let audioCtx = null;
  function unlockAudio() {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state !== 'running') audioCtx.resume().catch(() => {});
    } catch (e) { /* no audio on this device */ }
  }
  ['pointerdown', 'keydown', 'touchend'].forEach((t) => document.addEventListener(t, unlockAudio, true));
  document.addEventListener('visibilitychange', () => { if (!document.hidden && audioCtx) unlockAudio(); });

  // Real adhan recording (CC0, Wikimedia Commons: "Beautiful adhan.ogg" by Adam-synagda)
  const SOUNDS = { melodic: 'Beautiful_adhan.ogg', spoken: 'Adhan_wiki.oga', azan: 'Azan.ogg' };
  const adhanAudio = new Audio();
  async function playCallTone(type) {
    unlockAudio();
    if (type === 'adhan') {
      try { adhanAudio.src = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + (SOUNDS[state.adhanSound] || SOUNDS.melodic); await adhanAudio.play(); return true; } catch (e) { /* offline or unsupported: use tone */ }
    }
    if (!audioCtx) return false;
    if (audioCtx.state !== 'running') {
      await Promise.race([audioCtx.resume().catch(() => {}), new Promise((r) => setTimeout(r, 400))]);
    }
    if (audioCtx.state !== 'running') return false;
    const notes = type === 'adhan'
      ? [[293.66, 0, 0.7], [311.13, 0.6, 0.6], [369.99, 1.15, 0.8], [392, 1.9, 1.1], [440, 2.9, 0.7], [392, 3.5, 1.6]]
      : [[659.25, 0, 0.8], [880, 0.3, 1.2]];
    const now = audioCtx.currentTime + 0.05;
    notes.forEach(([f, t, d]) => {
      [[1, 0.32], [2, 0.08]].forEach(([mult, level]) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.frequency.value = f * mult;
        gain.gain.setValueAtTime(0.0001, now + t);
        gain.gain.exponentialRampToValueAtTime(level, now + t + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + t + d);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + t);
        osc.stop(now + t + d + 0.05);
      });
    });
    return true;
  }

  // ---------- Toast & Service Worker Notifications ----------
  function showToast(title, body, fireSystemNotif, tag, silent) {
    document.getElementById('toastTitle').textContent = title;
    document.getElementById('toastBody').textContent = body;
    document.getElementById('alertToast').classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => document.getElementById('alertToast').classList.add('hidden'), 6000);

    if (window.WaqtAndroid) return;
    if (fireSystemNotif && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      if (swRegistration && swRegistration.active) {
        swRegistration.active.postMessage({
          type: 'SHOW_NOTIFICATION',
          payload: { title, body, tag: tag || 'waqt-prayer', url: './index.html#today', silent: !!silent }
        });
      } else {
        try {
          new Notification(title, { body, icon: './icons/icon-192.png', silent: !!silent });
        } catch (e) {
          // Ignore constructor block
        }
      }
    }
  }

  function updateNotifStatusUI() {
    const el = document.getElementById('notifPermissionStatus');
    const btn = document.getElementById('enableNotifBtn');
    if (typeof Notification === 'undefined') {
      el.textContent = 'Browser notifications unavailable — use in-app banners or .ics export.';
      btn.textContent = 'In-App Ready';
      btn.disabled = true;
      return;
    }
    const perm = Notification.permission;
    if (perm === 'granted') {
      el.textContent = 'System & in-app prayer notifications are active.';
      btn.textContent = 'Enabled';
      btn.disabled = true;
    } else if (perm === 'denied') {
      el.textContent = 'Blocked in browser settings — use .ics export for phone alarms.';
      btn.textContent = 'Blocked';
      btn.disabled = false;
    } else {
      el.textContent = 'Enable alerts for live prayer calls via Service Worker.';
      btn.textContent = 'Enable Alerts';
      btn.disabled = false;
    }
  }

  // ---------- 7-Day .ics Calendar Export (True OS-Level Locked-Phone Alarms) ----------
  function exportIcsCalendar() {
    const cityNow = getCityNow();
    const cityName = getCurrentCityName();
    const methodShort = (METHODS[state.method] || METHODS.karachi).short;
    const toIcsUtc = (ms) => {
      const d = new Date(ms);
      return `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}T${String(d.getUTCHours()).padStart(2, '0')}${String(d.getUTCMinutes()).padStart(2, '0')}00Z`;
    };
    const stamp = toIcsUtc(Date.now());
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Waqt Prayer App//Offline PWA//EN',
      'CALSCALE:GREGORIAN',
      `X-WR-CALNAME:Waqt Prayers (${cityName})`
    ];

    for (let dayOff = 0; dayOff < 7; dayOff++) {
      const target = new Date(Date.UTC(cityNow.y, cityNow.m - 1, cityNow.d + dayOff));
      const y = target.getUTCFullYear();
      const m = target.getUTCMonth() + 1;
      const d = target.getUTCDate();
      const tz = tzAt(Date.UTC(y, m - 1, d, 12));
      const times = computeDayMinutes(y, m, d, state.lat, state.lng, tz, state.method, state.asrMethod, state.offsets);

      FIVE_PRAYERS.forEach((p) => {
        const cfg = state.alerts[p.key] || { mode: 'adhan', preMin: 10 };
        if (cfg.mode === 'off') return;

        const normMin = ((times[p.key] % 1440) + 1440) % 1440;
        const startUtcMs = Date.UTC(y, m - 1, d, 0, normMin) - tz * 3600000;
        const endUtcMs = startUtcMs + (Math.max(10, state.autoSilentMin || 15)) * 60000;
        const uid = `waqt-${p.key}-${y}${String(m).padStart(2, '0')}${String(d).padStart(2, '0')}@waqt.local`;

        lines.push(
          'BEGIN:VEVENT',
          `UID:${uid}`,
          `DTSTAMP:${stamp}`,
          `DTSTART:${toIcsUtc(startUtcMs)}`,
          `DTEND:${toIcsUtc(endUtcMs)}`,
          `SUMMARY:${p.label} Prayer (${p.arabic})`,
          `LOCATION:${cityName}`,
          `DESCRIPTION:Calculated by Waqt (${methodShort}, ${state.asrMethod === 'hanafi' ? 'Hanafi' : "Shafi'i"}).`,
          'BEGIN:VALARM',
          'ACTION:DISPLAY',
          `DESCRIPTION:Time for ${p.label} prayer in ${cityName}`,
          'TRIGGER:PT0M',
          'END:VALARM'
        );
        if (cfg.preMin > 0) {
          lines.push(
            'BEGIN:VALARM',
            'ACTION:DISPLAY',
            `DESCRIPTION:${p.label} prayer in ${cfg.preMin} minutes`,
            `TRIGGER:-PT${cfg.preMin}M`,
            'END:VALARM'
          );
        }
        if (p.key === 'fajr' && state.fajrGuard) {
          lines.push(
            'BEGIN:VALARM',
            'ACTION:DISPLAY',
            'DESCRIPTION:Fajr follow-up wake-up reminder',
            'TRIGGER:PT5M',
            'END:VALARM'
          );
        }
        lines.push('END:VEVENT');
      });
    }

    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `waqt-prayers-${cityName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-7d.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Calendar exported (.ics)', 'Open the downloaded file to add 7 days of alarms to Google or Apple Calendar.', false);
  }

  // ---------- Static SVG Ticks ----------
  function initStaticSvgs() {
    let ticks = '';
    for (let i = 0; i < 60; i++) {
      const major = i % 5 === 0;
      const r1 = major ? 76 : 80;
      ticks += `<line x1="100" y1="15" x2="100" y2="${100 - r1}" transform="rotate(${i * 6} 100 100)" stroke="${major ? 'var(--text)' : 'var(--text-muted)'}" stroke-width="${major ? 2.2 : 1}" stroke-linecap="round" opacity="${major ? 0.85 : 0.45}" />`;
    }
    document.getElementById('analogTicks').innerHTML = ticks;

    let cTicks = '';
    for (let i = 0; i < 72; i++) {
      const major = i % 9 === 0;
      cTicks += `<line x1="120" y1="16" x2="120" y2="${major ? 24 : 20}" transform="rotate(${i * 5} 120 120)" stroke="var(--text-muted)" stroke-width="${major ? 1.8 : 0.9}" opacity="${major ? 0.8 : 0.4}" />`;
    }
    document.getElementById('compassTicks').innerHTML = cTicks;
  }

  function alertIconSvg(mode) {
    if (mode === 'adhan') {
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
    }
    if (mode === 'chime') {
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>';
    }
    if (mode === 'silent') {
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';
    }
    return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" opacity="0.55"><path d="M13.73 21a2 2 0 0 1-3.46 0"/><path d="M18.63 13A17.89 17.89 0 0 1 18 8"/><path d="M6.26 6.26A5.86 5.86 0 0 0 6 8c0 7-3 9-3 9h14"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
  }

  // ---------- Render Functions ----------
  function renderHeader() {
    const methodShort = (METHODS[state.method] || METHODS.karachi).short;
    const asrShort = state.asrMethod === 'hanafi' ? 'Hanafi' : "Shafi'i";
    document.getElementById('headerCityLabel').textContent = getCurrentCityName();
    document.getElementById('headerSubtitle').textContent = `${methodShort} · ${asrShort}`;
    const dot = document.getElementById('connDot');
    const online = navigator.onLine;
    dot.classList.toggle('offline', !online);
    dot.title = online ? 'Online · Offline cache active' : 'Offline mode · All calculations working locally';
  }

  function renderTodayTab(cityNow, ctx) {
    document.getElementById('gregorianDateLabel').textContent = getGregorianLabel(cityNow);
    document.getElementById('hijriDateLabel').textContent = getHijriLabel(cityNow);

    document.querySelectorAll('.clock-mode-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.clockMode === state.clockMode);
    });
    document.getElementById('digitalClockWrap').classList.toggle('hidden', state.clockMode !== 'digital');
    document.getElementById('analogClockWrap').classList.toggle('hidden', state.clockMode !== 'analog');

    const tzSign = state.tz >= 0 ? '+' : '';
    const h12 = cityNow.hh % 12 || 12;
    const ap = cityNow.hh >= 12 ? 'PM' : 'AM';
    const mmStr = String(cityNow.mm).padStart(2, '0');
    const ssStr = String(cityNow.ss).padStart(2, '0');

    if (state.timeFormat === '24') {
      document.getElementById('liveClockHM').textContent = `${String(cityNow.hh).padStart(2, '0')}:${mmStr}`;
      document.getElementById('liveClockAmPm').textContent = '24H';
    } else {
      document.getElementById('liveClockHM').textContent = `${h12}:${mmStr}`;
      document.getElementById('liveClockAmPm').textContent = ap;
    }
    document.getElementById('liveClockSec').textContent = ssStr;
    document.getElementById('liveClockTzNote').textContent = `Local time in ${getCurrentCityName()} (UTC${tzSign}${state.tz})`;

    document.getElementById('handSec').setAttribute('transform', `rotate(${cityNow.ss * 6} 100 100)`);
    document.getElementById('handMin').setAttribute('transform', `rotate(${cityNow.mm * 6 + cityNow.ss * 0.1} 100 100)`);
    document.getElementById('handHour').setAttribute('transform', `rotate(${(cityNow.hh % 12) * 30 + cityNow.mm * 0.5} 100 100)`);

    const nextNorm = ((ctx.nextMin % 1440) + 1440) % 1440;
    document.getElementById('analogNextMarker').setAttribute('transform', `rotate(${((nextNorm / 60) % 12) * 30} 100 100)`);
    document.getElementById('analogDigitalSub').textContent = state.timeFormat === '24'
      ? `${String(cityNow.hh).padStart(2, '0')}:${mmStr}:${ssStr}`
      : `${h12}:${mmStr}:${ssStr} ${ap}`;

    document.getElementById('nextPrayerName').textContent = capitalize(ctx.nextKey);
    document.getElementById('nextPrayerTime').textContent = formatMinutes(ctx.nextMin);
    document.getElementById('nextPrayerCountdown').textContent = `in ${formatDuration(ctx.remainingSec)}`;
    document.getElementById('prayerProgressBar').style.width = `${ctx.pct}%`;
    document.getElementById('currentWindowLabel').textContent = ctx.windowStatusLabel;
    document.getElementById('windowProgressPct').textContent = `${ctx.pct}%`;

    const prayedMap = state.prayedByDate[cityNow.dateKey] || {};
    const prayedCount = FIVE_PRAYERS.filter((p) => prayedMap[p.key]).length;
    document.getElementById('trackerSummaryPill').textContent = `${prayedCount} / 5 prayed`;

    const streak = computeStreak(cityNow);
    const streakEl = document.getElementById('streakBadge');
    streakEl.textContent = `${streak}d streak`;
    streakEl.classList.toggle('hidden', streak < 1);

    let html = '';
    FIVE_PRAYERS.forEach((p) => {
      const isNext = p.key === ctx.nextKey;
      const isCurrent = p.key === ctx.activePrayerKey && !isNext;
      const isPrayed = !!prayedMap[p.key];
      const mode = (state.alerts[p.key] && state.alerts[p.key].mode) || 'adhan';
      const offset = state.offsets[p.key] || 0;
      const activeAlert = mode === 'adhan' || mode === 'chime';

      html += `
        <div class="prayer-row ${isNext ? 'is-next' : ''}">
          <div class="prayer-left">
            <button type="button" class="check-btn ${isPrayed ? 'done' : ''}" data-pray-check="${p.key}" aria-label="Mark ${p.label} as prayed">
              ${isPrayed ? '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>' : ''}
            </button>
            <div style="min-width:0">
              <div class="prayer-name-line">
                <span class="prayer-name">${p.key === 'dhuhr' && cityNow.dateObj.getDay() === 5 ? 'Jumu’ah' : p.label}</span>
                <span class="prayer-ar ar">${p.arabic}</span>
                ${isNext ? '<span class="tag-next">Next</span>' : ''}
                ${isCurrent ? '<span class="tag-now">Now</span>' : ''}
              </div>
              ${offset !== 0 ? `<div class="prayer-offset">Offset ${offset > 0 ? '+' : ''}${offset}m</div>` : ''}
            </div>
          </div>
          <div class="prayer-right">
            <span class="prayer-time tabular">${formatMinutes(ctx.today[p.key])}</span>
            <button type="button" class="alert-cycle-btn ${activeAlert ? 'active' : ''}" data-cycle-alert="${p.key}" title="Alert mode: ${mode}" aria-label="Cycle ${p.label} alert mode">
              ${alertIconSvg(mode)}
            </button>
          </div>
        </div>
      `;

      if (p.key === 'fajr') {
        html += `
          <div class="sunrise-row">
            <span class="sunrise-label">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v2m4.93 1.07-1.41 1.41M20 12h2M2 12h2m2.48-5.52L5.07 5.07M17 17a5 5 0 0 0-10 0m-4 4h18"/></svg>
              Sunrise · Shuruq (Fajr ends)
            </span>
            <span class="sunrise-time tabular">${formatMinutes(ctx.today.sunrise)}</span>
          </div>
        `;
      }
    });
    if (html !== lastListHtml) { document.getElementById('prayerList').innerHTML = html; lastListHtml = html; }
    renderExtras();

    const extraBody = document.getElementById('extraTimesBody');
    extraBody.classList.toggle('hidden', !state.extraOpen);
    document.getElementById('extraTimesChevron').style.transform = state.extraOpen ? 'rotate(180deg)' : 'rotate(0deg)';
    const t = ctx.today;
    const range = (a, b) => `${formatMinutes(a)} – ${formatMinutes(b)}`;
    extraBody.innerHTML = `
      <div class="extra-row"><span class="extra-label">Sehri ends</span><span class="extra-val tabular">${formatMinutes(t.fajr)}</span></div>
      <div class="extra-row"><span class="extra-label">Iftar</span><span class="extra-val tabular">${formatMinutes(t.maghrib)}</span></div>
      <div class="extra-row"><span class="extra-label">No nafl: sunrise (approx.)</span><span class="extra-val tabular">${range(t.sunrise, t.ishraq)}</span></div>
      <div class="extra-row"><span class="extra-label">No prayer: zawal (approx.)</span><span class="extra-val tabular">${range(t.dhuhr - 7, t.dhuhr)}</span></div>
      <div class="extra-row"><span class="extra-label">No nafl: sunset (approx.)</span><span class="extra-val tabular">${range(t.maghrib - 15, t.maghrib)}</span></div>
      <div class="extra-row"><span class="extra-label">Ishraq (approx. +15m after sunrise)</span><span class="extra-val tabular">${formatMinutes(ctx.today.ishraq)}</span></div>
      <div class="extra-row"><span class="extra-label">Islamic Midnight (mid-night)</span><span class="extra-val tabular">${formatMinutes(ctx.today.midnight)}</span></div>
      <div class="extra-row"><span class="extra-label">Tahajjud (last third of night)</span><span class="extra-val tabular">${formatMinutes(ctx.today.tahajjud)}</span></div>
    `;

    const m = METHODS[state.method] || METHODS.karachi;
    const ishaNote = m.ishaMin != null ? `${m.ishaMin}m after Maghrib` : `${m.isha}°`;
    document.getElementById('methodSummaryNote').textContent =
      `${m.name} · Fajr ${m.fajr}° / Isha ${ishaNote} · ${state.asrMethod === 'hanafi' ? 'Hanafi' : "Shafi'i"} Asr`;
  }

  function renderWidgetsTab(cityNow, ctx) {
    const theme = state.widgetTheme || 'emerald';
    const wCls = `w-${theme}`;
    document.getElementById('widgetShowcaseBg').className = `wallpaper wallpaper-${theme}`;

    const labelCol = theme === 'sand' ? '#3d301e' : (theme === 'auto' ? 'var(--text)' : '#e5e7eb');
    ['widgetLabelLock', 'widgetLabelSmall', 'widgetLabelMedium', 'widgetLabelLarge'].forEach((id) => {
      document.getElementById(id).style.color = labelCol;
    });

    document.querySelectorAll('.swatch-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.widgetTheme === theme);
    });
    document.getElementById('widgetShowArabic').checked = state.widgetShowArabic;
    document.getElementById('widgetShowSunrise').checked = state.widgetShowSunrise;
    document.getElementById('widgetShowSeconds').checked = state.widgetShowSeconds;

    const mmStr = String(cityNow.mm).padStart(2, '0');
    const ssStr = String(cityNow.ss).padStart(2, '0');
    const h12 = cityNow.hh % 12 || 12;
    const ap = cityNow.hh >= 12 ? 'PM' : 'AM';
    const clockStr = state.timeFormat === '24'
      ? `${String(cityNow.hh).padStart(2, '0')}:${mmStr}${state.widgetShowSeconds ? ':' + ssStr : ''}`
      : `${h12}:${mmStr}${state.widgetShowSeconds ? ':' + ssStr : ''} ${ap}`;

    const nextLabel = capitalize(ctx.nextKey);
    const nextAr = FIVE_PRAYERS.find((p) => p.key === ctx.nextKey).arabic;
    const cd = formatDuration(ctx.remainingSec);
    const q = computeQibla(state.lat, state.lng);

    const lockEl = document.getElementById('widgetLockPreview');
    lockEl.className = `w-card ${wCls}`;
    lockEl.innerHTML = `
      <div class="row-between">
        <div>
          <div class="w-muted" style="font-size:12px">${getCurrentCityName()} · ${getHijriLabel(cityNow)}</div>
          <div class="tabular" style="font-size:24px;font-weight:700;letter-spacing:-0.02em;margin-top:2px">${clockStr}</div>
        </div>
        <div style="text-align:right">
          <div class="w-muted" style="font-size:12px">${nextLabel}${state.widgetShowArabic ? ` · <span class="ar">${nextAr}</span>` : ''}</div>
          <div class="w-accent tabular" style="font-size:14px;font-weight:700">${formatMinutes(ctx.nextMin)}</div>
          <div class="w-muted mono tabular" style="font-size:12px">in ${cd}</div>
        </div>
      </div>
    `;

    const circ = 2 * Math.PI * 26;
    const dashOff = circ * (1 - ctx.pct / 100);
    const sc = document.getElementById('widgetSmallClock');
    sc.className = `w-card w-sq ${wCls}`;
    sc.innerHTML = `
      <div class="row-between" style="font-size:12px">
        <span class="w-muted">Waqt</span>
        <span class="w-accent tabular" style="font-weight:700">${ctx.pct}%</span>
      </div>
      <div style="display:flex;justify-content:center;margin:2px 0">
        <svg width="68" height="68" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" stroke-opacity="0.16" stroke-width="5"/>
          <circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"
            stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOff.toFixed(1)}" transform="rotate(-90 32 32)" class="w-accent"/>
          <text x="32" y="36" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">${state.timeFormat === '24' ? String(cityNow.hh).padStart(2, '0') + ':' + mmStr : h12 + ':' + mmStr}</text>
        </svg>
      </div>
      <div class="w-muted" style="font-size:12px;text-align:center">${getCurrentCityName()}</div>
    `;

    const sn = document.getElementById('widgetSmallCountdown');
    sn.className = `w-card w-sq ${wCls}`;
    const short = cd.slice(0, state.widgetShowSeconds ? 8 : 5);
    sn.innerHTML = `
      <div style="font-size:14px;font-weight:700">${nextLabel} ${state.widgetShowArabic ? `<span class="w-muted ar">${nextAr}</span>` : ''}</div>
      <div><div class="w-big tabular">${short}</div><div class="w-muted" style="font-size:12px">${state.widgetShowSeconds ? 'h:m:s' : 'hours:min'} left</div></div>
      <div class="w-accent tabular" style="font-weight:700">at ${formatMinutes(ctx.nextMin)}</div>
    `;

    const barItems = state.widgetShowSunrise
      ? [
          { k: 'fajr', l: 'Fajr' },
          { k: 'sunrise', l: 'Rise' },
          { k: 'dhuhr', l: 'Dhuhr' },
          { k: 'asr', l: 'Asr' },
          { k: 'maghrib', l: 'Maghrib' },
          { k: 'isha', l: 'Isha' }
        ]
      : FIVE_PRAYERS.map((p) => ({ k: p.key, l: p.label }));

    const mb = document.getElementById('widgetMediumBar');
    mb.className = `w-card ${wCls}`;
    mb.innerHTML = `
      <div class="row-between">
        <div style="display:flex;align-items:baseline;gap:8px;min-width:0">
          <span class="tabular" style="font-size:14px;font-weight:700">${clockStr}</span>
          <span class="w-muted" style="font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${getCurrentCityName()}</span>
        </div>
        <span class="w-accent mono tabular" style="font-size:12px;white-space:nowrap">${nextLabel} in ${cd}</span>
      </div>
      <div class="w-bar-grid ${state.widgetShowSunrise ? 'cols-6' : 'cols-5'}">
        ${barItems.map((it) => {
          const isN = it.k === ctx.nextKey;
          return `
            <div class="w-bar-cell ${isN ? 'w-subtle' : ''}">
              <div class="${isN ? 'w-accent' : 'w-muted'}" style="font-size:12px;font-weight:${isN ? 700 : 500}">${it.l}</div>
              <div class="tabular" style="font-size:12px;font-weight:650;margin-top:2px">${formatMinutes(ctx.today[it.k]).replace(/ [AP]M/, '')}</div>
            </div>
          `;
        }).join('')}
      </div>
      <div class="w-track"><div class="w-fill" style="width:${ctx.pct}%"></div></div>
    `;

    const lc = document.getElementById('widgetLargeCard');
    lc.className = `w-card ${wCls}`;
    lc.innerHTML = `
      <div class="row-between" style="padding-bottom:10px;margin-bottom:8px;border-bottom:1px solid rgba(128,128,128,0.22);align-items:flex-start">
        <div>
          <div class="w-muted" style="font-size:12px">${getGregorianLabel(cityNow)}</div>
          <div class="w-muted" style="font-size:12px;margin-top:2px">${getHijriLabel(cityNow)}</div>
        </div>
        <div style="text-align:right">
          <div class="tabular" style="font-size:18px;font-weight:700;line-height:1">${clockStr}</div>
          <div class="w-accent" style="font-size:12px;margin-top:3px">Qibla ${Math.round(q.bearing)}° ${q.cardinal}</div>
        </div>
      </div>
      <div style="margin:4px 0 12px"><div class="w-muted" style="font-size:12px">${nextLabel} in</div><div class="w-big tabular">${cd}</div></div>
      <div style="display:flex;flex-direction:column;gap:4px">
        ${FIVE_PRAYERS.map((p) => {
          const isN = p.key === ctx.nextKey;
          return `
            <div class="row-between ${isN ? 'w-subtle' : ''}" style="font-size:13px;padding:6px 8px;border-radius:9px;opacity:${!isN && ctx.nextKey !== 'fajr' && ctx.today[p.key] < cityNow.minutesSinceMidnight ? 0.55 : 1}">
              <span style="font-weight:${isN ? 700 : 500}" class="${isN ? 'w-accent' : ''}">${p.label}${state.widgetShowArabic ? ` <span class="w-muted ar">${p.arabic}</span>` : ''}</span>
              <span class="tabular ${isN ? 'w-accent' : ''}" style="font-weight:650">${formatMinutes(ctx.today[p.key])}</span>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderAlertsTab(ctx) {
    updateNotifStatusUI();
    document.getElementById('fajrGuardToggle').checked = state.fajrGuard;
    document.getElementById('autoSilentSelect').value = String(state.autoSilentMin);

    document.getElementById('alertRows').innerHTML = FIVE_PRAYERS.map((p) => {
      const cfg = state.alerts[p.key] || { mode: 'adhan', preMin: 10 };
      return `
        <div class="alert-row">
          <div>
            <div style="font-size:14px;font-weight:650">${p.label} <span class="prayer-ar ar">${p.arabic}</span></div>
            <div class="tabular" style="font-size:12px;color:var(--text-muted)">${formatMinutes(ctx.today[p.key])}</div>
          </div>
          <div class="alert-controls">
            <select class="select" data-alert-mode="${p.key}">
              ${ALERT_MODES.map((m) => `<option value="${m.id}" ${cfg.mode === m.id ? 'selected' : ''}>${m.label}</option>`).join('')}
            </select>
            <select class="select" data-alert-pre="${p.key}" title="Pre-prayer reminder">
              <option value="0" ${cfg.preMin === 0 ? 'selected' : ''}>At time</option>
              <option value="5" ${cfg.preMin === 5 ? 'selected' : ''}>5m before</option>
              <option value="10" ${cfg.preMin === 10 ? 'selected' : ''}>10m before</option>
              <option value="15" ${cfg.preMin === 15 ? 'selected' : ''}>15m before</option>
              <option value="30" ${cfg.preMin === 30 ? 'selected' : ''}>30m before</option>
            </select>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderRamadan() {
    const el = document.getElementById('ramadanRows');
    const key = [state.cityId, state.lat, state.lng, state.method, state.asrMethod, state.hijriOffset, JSON.stringify(state.offsets), new Date().toDateString()].join();
    if (el.dataset.key === key) return;
    el.dataset.key = key;
    const hijri = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura', { month: 'numeric', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
    const c = getCityNow();
    let rows = '', year = '', found = false;
    for (let i = 0; i < 420; i++) {
      const date = new Date(Date.UTC(c.y, c.m - 1, c.d + i, 12));
      const parts = hijri.formatToParts(new Date(date.getTime() + state.hijriOffset * 86400000));
      const get = (t) => parseInt(parts.find((p) => p.type === t).value, 10);
      if (get('month') !== 9) { if (found) break; continue; }
      found = true;
      year = parts.find((p) => p.type === 'year' || p.type === 'relatedYear').value;
      const times = computeDayMinutes(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(), state.lat, state.lng, tzAt(date.getTime()), state.method, state.asrMethod, state.offsets);
      const day = date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
      rows += `<tr><td>${get('day')}</td><td>${day}</td><td>${formatMinutes(times.fajr)}</td><td>${formatMinutes(times.maghrib)}</td></tr>`;
    }
    document.getElementById('ramadanTitle').textContent = `Ramadan ${parseInt(year, 10)} calendar`;
    el.innerHTML = `<table class="ramadan tabular"><tr><th>Roza</th><th>Day</th><th>Sehri ends</th><th>Iftar</th></tr>${rows}</table>`;
  }

  function renderExtras() {
    renderRamadan();
    document.getElementById('tasbihBtn').textContent = state.tasbih;
    const html = [...FIVE_PRAYERS, { key: 'witr', label: 'Witr' }].map((p) => `
      <div class="offset-row">
        <span style="font-size:13px">${p.label}</span>
        <div class="stepper">
          <button type="button" class="step-btn" data-qaza="${p.key}" data-delta="-1" aria-label="One ${p.label} made up">−</button>
          <span class="step-val tabular">${state.qaza[p.key] || 0}</span>
          <button type="button" class="step-btn" data-qaza="${p.key}" data-delta="1" aria-label="Add missed ${p.label}">+</button>
        </div>
      </div>`).join('');
    const el = document.getElementById('qazaRows');
    if (el.dataset.html !== html) { el.innerHTML = html; el.dataset.html = html; }
  }

  // Sun direction: a compass check that needs no sensor
  function sunHint(bearing) {
    const now = new Date();
    const { decl, eqt } = sunPosition(now.getTime() / 86400000 + 2440587.5);
    const ut = now.getUTCHours() + now.getUTCMinutes() / 60;
    const H = 15 * (ut + state.lng / 15 + eqt - 12);
    const alt = arcsinD(sinD(state.lat) * sinD(decl) + cosD(state.lat) * cosD(decl) * cosD(H));
    if (alt < 5 || alt > 75) return 'Sun check works when the sun is up and not overhead.';
    const az = fixAngle(arctan2D(sinD(H), cosD(H) * sinD(state.lat) - tanD(decl) * cosD(state.lat)) + 180, 360);
    const turn = ((bearing - az + 540) % 360) - 180;
    return `Sun check: face the sun, then turn ${Math.round(Math.abs(turn))}° to your ${turn >= 0 ? 'right' : 'left'}.`;
  }

  function renderQiblaTab() {
    const q = computeQibla(state.lat, state.lng);
    document.getElementById('qiblaCitySubtitle').textContent = `Bearing from ${getCurrentCityName()} to Makkah al-Mukarramah`;
    document.getElementById('qiblaBearingText').textContent = `${q.bearing.toFixed(1)}°`;
    document.getElementById('qiblaCardinalText').textContent = q.cardinal;
    document.getElementById('qiblaDistanceText').textContent = `${Math.round(q.distKm).toLocaleString()} km`;

    const heading = ((state.phoneHeading % 360) + 360) % 360;
    document.getElementById('headingSlider').value = String(Math.round(heading));
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    document.getElementById('headingValueText').textContent = `${Math.round(heading)}° ${dirs[Math.round(heading / 45) % 8]}`;

    document.getElementById('compassDialGroup').setAttribute('transform', `rotate(${-heading} 120 120)`);
    document.getElementById('qiblaNeedleGroup').setAttribute('transform', `rotate(${q.bearing} 120 120)`);

    const diff = Math.abs((((q.bearing - heading) + 540) % 360) - 180);
    document.getElementById('sunHint').textContent = sunHint(q.bearing);
    const badge = document.getElementById('qiblaAlignedBadge');
    if (compassListening && sensorTilted) {
      badge.textContent = 'Hold the phone flat';
      badge.className = 'align-badge';
    } else if (diff <= 5) {
      badge.textContent = 'Aligned with Qibla — facing Makkah';
      badge.className = 'align-badge aligned';
    } else {
      const turn = (((q.bearing - heading) + 360) % 360) < 180 ? 'right' : 'left';
      badge.textContent = `Turn ${Math.round(diff)}° ${turn} to face Qibla`;
      badge.className = 'align-badge';
    }
  }

  function populateSettingsControls() {
    const pk = CITIES.filter((c) => c.group === 'Pakistan');
    const gl = CITIES.filter((c) => c.group === 'Global');
    document.getElementById('citySelect').innerHTML = `
      <optgroup label="Pakistan">${pk.map((c) => `<option value="${c.id}">${c.name}, ${c.country}</option>`).join('')}</optgroup>
      <optgroup label="Global">${gl.map((c) => `<option value="${c.id}">${c.name}, ${c.country}</option>`).join('')}</optgroup>
      <option value="custom">Custom Coordinates</option>
    `;
    document.getElementById('methodSelect').innerHTML = Object.entries(METHODS)
      .map(([id, m]) => `<option value="${id}">${m.name}</option>`)
      .join('');
  }

  function renderPwaStatus() {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    const statusEl = document.getElementById('pwaStatusText');
    const installBtn = document.getElementById('settingsInstallBtn');
    const iosHint = document.getElementById('iosInstallHint');
    const banner = document.getElementById('installBanner');

    if (isStandalone) {
      statusEl.textContent = 'Installed on Home Screen · Offline ready.';
      installBtn.classList.add('hidden');
      banner.classList.add('hidden');
      iosHint.classList.add('hidden');
    } else {
      const swText = swRegistration ? 'Offline cache active.' : 'Run over HTTPS or localhost to activate offline cache.';
      statusEl.textContent = deferredInstallPrompt ? `Ready to install · ${swText}` : swText;
      installBtn.classList.toggle('hidden', !deferredInstallPrompt);
      banner.classList.toggle('hidden', !deferredInstallPrompt || state.installDismissed);
      iosHint.classList.remove('hidden');
    }
  }

  function renderSettingsTab() {
    renderPwaStatus();
    document.getElementById('citySelect').value = CITIES.some((c) => c.id === state.cityId) ? state.cityId : 'custom';
    document.getElementById('customLat').value = state.lat;
    document.getElementById('customLng').value = state.lng;
    document.getElementById('customTz').value = state.tz;
    document.getElementById('methodSelect').value = state.method;
    document.getElementById('asrMethodSelect').value = state.asrMethod;
    document.getElementById('timeFormatSelect').value = state.timeFormat;
    document.querySelectorAll('.theme-mode-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.themeChoice === state.appTheme);
    });
    document.getElementById('hijriOffsetVal').textContent = `${state.hijriOffset > 0 ? '+' : ''}${state.hijriOffset}d`;

    document.getElementById('offsetRows').innerHTML = FIVE_PRAYERS.map((p) => {
      const val = state.offsets[p.key] || 0;
      return `
        <div class="offset-row">
          <span style="font-size:13px;font-weight:550">${p.label}</span>
          <div class="stepper">
            <button type="button" class="step-btn" data-offset-step="${p.key}" data-delta="-1" aria-label="Subtract 1 minute from ${p.label}">−</button>
            <span class="step-val mono tabular">${val > 0 ? '+' : ''}${val}m</span>
            <button type="button" class="step-btn" data-offset-step="${p.key}" data-delta="1" aria-label="Add 1 minute to ${p.label}">+</button>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderNav() {
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === state.activeTab);
    });
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('hidden', panel.id !== `tab-${state.activeTab}`);
    });
  }

  function checkLiveAlerts(cityNow, ctx) {
    if (window.WaqtAndroid) return;
    const nowMinInt = cityNow.hh * 60 + cityNow.mm;
    const due = (t) => (nowMinInt - t + 1440) % 1440 < 3;

    FIVE_PRAYERS.forEach((p) => {
      const cfg = state.alerts[p.key];
      if (!cfg || cfg.mode === 'off') return;
      const tMin = ((ctx.today[p.key] % 1440) + 1440) % 1440;

      if (due(tMin)) {
        const key = `${cityNow.dateKey}_${p.key}_exact`;
        if (!firedAlerts.has(key)) {
          firedAlerts.add(key);
          if (cfg.mode === 'adhan' || cfg.mode === 'chime') playCallTone(cfg.mode);
          const note = state.autoSilentMin > 0 ? ` Silence phone for ~${state.autoSilentMin} min.` : '';
          showToast(`It is time for ${p.label} (${p.arabic})`, `${formatMinutes(tMin)} in ${getCurrentCityName()}.${note}`, true, key, cfg.mode === 'silent');
        }
      }

      if (cfg.preMin > 0 && due((tMin - cfg.preMin + 1440) % 1440)) {
        const key = `${cityNow.dateKey}_${p.key}_pre`;
        if (!firedAlerts.has(key)) {
          firedAlerts.add(key);
          if (cfg.mode === 'adhan' || cfg.mode === 'chime') playCallTone('chime');
          showToast(`${p.label} in ${cfg.preMin} minutes`, `Starts at ${formatMinutes(tMin)} in ${getCurrentCityName()}.`, true, key, cfg.mode === 'silent');
        }
      }

      if (p.key === 'fajr' && state.fajrGuard && due((tMin + 5) % 1440)) {
        const key = `${cityNow.dateKey}_fajr_guard`;
        if (!firedAlerts.has(key)) {
          firedAlerts.add(key);
          if (cfg.mode !== 'silent') playCallTone('adhan');
          showToast('Fajr Follow-Up Reminder', `Sunrise is at ${formatMinutes(ctx.today.sunrise)}.`, true, key);
        }
      }
    });
  }

  // Android app: hand 30 days of alerts to the system for the widget and adhan
  function syncNative() {
    if (!window.WaqtAndroid) return;
    const c = getCityNow();
    const events = [];
    for (let i = 0; i < 30; i++) {
      const day = new Date(Date.UTC(c.y, c.m - 1, c.d + i, 12));
      const y = day.getUTCFullYear(), m = day.getUTCMonth() + 1, d = day.getUTCDate();
      const tz = tzAt(day.getTime());
      const times = computeDayMinutes(y, m, d, state.lat, state.lng, tz, state.method, state.asrMethod, state.offsets);
      FIVE_PRAYERS.forEach((p) => {
        const cfg = state.alerts[p.key] || { mode: 'adhan', preMin: 10 };
        const t = Date.UTC(y, m - 1, d, 0, times[p.key]) - tz * 3600000;
        events.push({ t, prayer: p.label, title: `It is time for ${p.label}`, mode: cfg.mode });
        if (cfg.mode === 'off') return;
        const soft = cfg.mode === 'silent' ? 'silent' : 'chime';
        if (cfg.preMin > 0) events.push({ t: t - cfg.preMin * 60000, title: `${p.label} in ${cfg.preMin} minutes`, mode: soft });
        if (p.key === 'fajr' && state.fajrGuard) events.push({ t: t + 300000, title: 'Fajr follow-up reminder', mode: cfg.mode });
      });
    }
    events.sort((a, b) => a.t - b.t);
    window.WaqtAndroid.schedule(JSON.stringify({ events, sound: state.adhanSound }));
  }

  function tick(full) {
    if (full) syncNative();
    const cityNow = getCityNow();
    const ctx = getScheduleContext(cityNow);
    renderHeader();
    if (state.activeTab === 'today' || full) renderTodayTab(cityNow, ctx);
    if (state.activeTab === 'qibla') renderQiblaTab();
    if (state.activeTab === 'widgets' || full) renderWidgetsTab(cityNow, ctx);
    if (full) {
      renderAlertsTab(ctx);
      renderQiblaTab();
      renderSettingsTab();
      renderNav();
    }
    checkLiveAlerts(cityNow, ctx);
  }

  function switchTab(tab) {
    if (!VALID_TABS.includes(tab)) return;
    state.activeTab = tab;
    if (history.replaceState) history.replaceState(null, '', `#${tab}`);
    saveState();
    tick(true);
  }

  // ---------- Event Wiring ----------
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  window.addEventListener('hashchange', () => {
    const h = (location.hash || '').replace('#', '').toLowerCase();
    if (VALID_TABS.includes(h) && h !== state.activeTab) {
      state.activeTab = h;
      tick(true);
    }
  });
  window.addEventListener('online', () => renderHeader());
  window.addEventListener('offline', () => renderHeader());

  document.getElementById('headerLocationBtn').addEventListener('click', () => switchTab('settings'));
  document.getElementById('toastClose').addEventListener('click', () => adhanAudio.pause());
  document.getElementById('toastClose').addEventListener('click', () => document.getElementById('alertToast').classList.add('hidden'));

  document.querySelectorAll('.clock-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.clockMode = btn.dataset.clockMode;
      saveState();
      tick(false);
    });
  });

  document.getElementById('toggleExtraTimesBtn').addEventListener('click', () => {
    state.extraOpen = !state.extraOpen;
    saveState();
    tick(false);
  });

  document.getElementById('prayerList').addEventListener('click', (e) => {
    const checkBtn = e.target.closest('[data-pray-check]');
    if (checkBtn) {
      const pKey = checkBtn.dataset.prayCheck;
      const { dateKey } = getCityNow();
      if (!state.prayedByDate[dateKey]) state.prayedByDate[dateKey] = {};
      state.prayedByDate[dateKey][pKey] = !state.prayedByDate[dateKey][pKey];
      saveState();
      tick(false);
      return;
    }
    const cycleBtn = e.target.closest('[data-cycle-alert]');
    if (cycleBtn) {
      const pKey = cycleBtn.dataset.cycleAlert;
      const curr = (state.alerts[pKey] && state.alerts[pKey].mode) || 'adhan';
      const next = ALERT_MODES[(ALERT_MODES.findIndex((m) => m.id === curr) + 1) % ALERT_MODES.length];
      state.alerts[pKey] = { ...(state.alerts[pKey] || { preMin: 10 }), mode: next.id };
      saveState();
      showToast(`${capitalize(pKey)} alert: ${next.label}`, 'Updated in your notification schedule.', false);
      tick(true);
    }
  });

  // Widget Studio
  document.querySelectorAll('.swatch-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.widgetTheme = btn.dataset.widgetTheme;
      saveState();
      tick(false);
    });
  });
  ['widgetShowArabic', 'widgetShowSunrise', 'widgetShowSeconds'].forEach((id) => {
    document.getElementById(id).addEventListener('change', (e) => {
      state[id] = e.target.checked;
      saveState();
      tick(false);
    });
  });
  document.getElementById('copyWidgetSpecBtn').addEventListener('click', async () => {
    const spec = JSON.stringify({
      app: 'Waqt',
      city: getCurrentCityName(),
      lat: state.lat,
      lng: state.lng,
      tz: state.tz,
      method: state.method,
      asr: state.asrMethod,
      theme: state.widgetTheme,
      showArabic: state.widgetShowArabic,
      showSunrise: state.widgetShowSunrise,
      timeFormat: state.timeFormat
    }, null, 2);
    try {
      await navigator.clipboard.writeText(spec);
      showToast('Widget config copied', 'Ready to wire into Android Glance or iOS WidgetKit.', false);
    } catch (e) {
      showToast('Widget spec ready', `${getCurrentCityName()} · ${state.widgetTheme} · ${state.method}`, false);
    }
  });

  // Tap a widget to show it full screen and keep the screen awake
  let wakeLock = null;
  async function toggleFull(card) {
    const open = !card.hasAttribute('data-full');
    document.querySelectorAll('.w-card[data-full]').forEach((c) => c.removeAttribute('data-full'));
    if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; }
    if (!open) return;
    card.setAttribute('data-full', '');
    try { wakeLock = await navigator.wakeLock.request('screen'); } catch (e) { /* not supported */ }
  }
  ['widgetLockPreview', 'widgetSmallClock', 'widgetSmallCountdown', 'widgetMediumBar', 'widgetLargeCard'].forEach((id) => {
    const card = document.getElementById(id);
    card.tabIndex = 0;
    card.addEventListener('click', () => toggleFull(card));
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === 'Escape') toggleFull(card); });
  });
  window.addEventListener('hashchange', () => { const c = document.querySelector('.w-card[data-full]'); if (c) toggleFull(c); });

  // Alerts
  document.getElementById('enableNotifBtn').addEventListener('click', async () => {
    if (typeof Notification === 'undefined') {
      showToast('In-app alerts active', 'Download the .ics file below for locked-phone alarms.', false);
      return;
    }
    try {
      const res = await Notification.requestPermission();
      updateNotifStatusUI();
      showToast(
        res === 'granted' ? 'Notifications enabled' : 'Permission not granted',
        res === 'granted' ? 'Live prayer calls will trigger via Service Worker.' : 'Use .ics export below for guaranteed phone alarms.',
        false
      );
    } catch (e) {
      showToast('In-app alerts active', 'Notification prompt unavailable in this context.', false);
    }
  });

  const soundSel = document.getElementById('adhanSoundSel');
  if (window.WaqtAndroid) soundSel.add(new Option('My own file (from phone)', 'custom'));
  soundSel.value = state.adhanSound;
  soundSel.addEventListener('change', () => {
    state.adhanSound = soundSel.value;
    saveState();
    syncNative();
    if (soundSel.value === 'custom') window.WaqtAndroid.pickSound();
  });
  document.getElementById('stopSoundBtn').addEventListener('click', () => {
    adhanAudio.pause();
    if (window.WaqtAndroid) window.WaqtAndroid.stop();
  });
  document.getElementById('testAdhanSoundBtn').addEventListener('click', () => {
    if (window.WaqtAndroid) { syncNative(); window.WaqtAndroid.test(); return; }
    playCallTone('adhan').then((ok) => showToast(ok ? 'Playing call preview' : 'Sound is blocked', ok ? 'No sound? Raise media volume and turn off silent mode.' : 'Tap the button once more.', false));
  });

  document.getElementById('testNotifBtn').addEventListener('click', () => {
    const ctx = getScheduleContext(getCityNow());
    const nextP = FIVE_PRAYERS.find((p) => p.key === ctx.nextKey);
    playCallTone('chime');
    showToast(`Reminder · ${nextP.label} (${nextP.arabic})`, `Upcoming at ${formatMinutes(ctx.nextMin)} in ${getCurrentCityName()} (in ${formatDuration(ctx.remainingSec)}).`, true, 'waqt-test');
  });

  document.getElementById('exportIcsBtn').addEventListener('click', exportIcsCalendar);

  document.getElementById('alertRows').addEventListener('change', (e) => {
    const modeSel = e.target.closest('[data-alert-mode]');
    if (modeSel) {
      const k = modeSel.dataset.alertMode;
      state.alerts[k] = { ...(state.alerts[k] || { preMin: 10 }), mode: modeSel.value };
      saveState();
      syncNative();
      tick(false);
      return;
    }
    const preSel = e.target.closest('[data-alert-pre]');
    if (preSel) {
      const k = preSel.dataset.alertPre;
      state.alerts[k] = { ...(state.alerts[k] || { mode: 'adhan' }), preMin: Number(preSel.value) };
      saveState();
      syncNative();
    }
  });
  document.getElementById('fajrGuardToggle').addEventListener('change', (e) => {
    state.fajrGuard = e.target.checked;
    saveState();
    syncNative();
  });
  document.getElementById('autoSilentSelect').addEventListener('change', (e) => {
    state.autoSilentMin = Number(e.target.value);
    saveState();
  });

  // Qibla
  document.getElementById('headingSlider').addEventListener('input', (e) => {
    state.phoneHeading = Number(e.target.value);
    renderQiblaTab();
  });
  document.getElementById('alignQiblaQuickBtn').addEventListener('click', () => {
    state.phoneHeading = Math.round(computeQibla(state.lat, state.lng).bearing);
    renderQiblaTab();
  });
  async function startCompass(auto) {
    if (compassListening) return true;
    let gotReading = false;
    const onOrient = (ev) => {
      let heading = null;
      if (typeof ev.webkitCompassHeading === 'number') {
        heading = ev.webkitCompassHeading; // iPhone
      } else if (ev.absolute && ev.alpha != null) {
        heading = 360 - ev.alpha; // only north-referenced readings
      }
      if (heading == null || Number.isNaN(heading)) return;
      gotReading = true;
      const screenAngle = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
      heading = fixAngle(heading + screenAngle, 360);
      const delta = ((heading - state.phoneHeading + 540) % 360) - 180;
      state.phoneHeading = fixAngle(state.phoneHeading + delta * 0.25, 360);
      sensorTilted = Math.abs(ev.beta || 0) > 45 || Math.abs(ev.gamma || 0) > 45;
      renderQiblaTab();
    };
    try {
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        if (await DeviceOrientationEvent.requestPermission(true) !== 'granted') {
          if (!auto) showToast('Compass permission denied', 'Use the sun check below.', false);
          return false;
        }
      }
      const type = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
      window.addEventListener(type, onOrient, true);
      compassListening = true;
      document.getElementById('enableCompassBtn').textContent = 'Sensor Active';
      state.compassOn = true;
      saveState();
      if (!auto) showToast('Compass started', 'Hold the phone flat, away from metal. It will now start by itself.', false);
      setTimeout(() => {
        if (!gotReading) showToast('No compass found', 'This device gives no north reading. Use the sun check below.', false);
      }, 2500);
    } catch (e) {
      if (!auto) showToast('Sensor unavailable', 'Use the sun check below.', false);
      return false;
    }
    return true;
  }
  document.getElementById('enableCompassBtn').addEventListener('click', () => startCompass(false));

  // Tasbih and Qaza
  document.getElementById('tasbihBtn').addEventListener('click', () => {
    state.tasbih += 1;
    if (navigator.vibrate) navigator.vibrate(state.tasbih % 33 === 0 ? 200 : 20);
    saveState();
    renderExtras();
  });
  document.getElementById('tasbihReset').addEventListener('click', () => { state.tasbih = 0; saveState(); renderExtras(); });
  document.getElementById('qazaRows').addEventListener('click', (e) => {
    const b = e.target.closest('[data-qaza]');
    if (!b) return;
    const k = b.dataset.qaza;
    state.qaza[k] = Math.max(0, (state.qaza[k] || 0) + Number(b.dataset.delta));
    saveState();
    renderExtras();
  });

  // Settings
  document.getElementById('citySelect').addEventListener('change', (e) => {
    const found = CITIES.find((c) => c.id === e.target.value);
    if (found) {
      state.cityId = found.id;
      state.lat = found.lat;
      state.lng = found.lng;
      state.tz = found.tz;
      state.method = found.defaultMethod;
      state.asrMethod = found.defaultAsr;
      saveState();
      tick(true);
      showToast(`Location: ${found.name}`, `Using ${METHODS[found.defaultMethod].short} · ${found.defaultAsr === 'hanafi' ? 'Hanafi' : "Shafi'i"}.`, false);
    }
  });

  document.getElementById('applyCustomCoordsBtn').addEventListener('click', () => {
    const lat = parseFloat(document.getElementById('customLat').value);
    const lng = parseFloat(document.getElementById('customLng').value);
    const tz = parseFloat(document.getElementById('customTz').value);
    if (Number.isNaN(lat) || Number.isNaN(lng) || Number.isNaN(tz) || lat < -65 || lat > 65 || lng < -180 || lng > 180) {
      showToast('Invalid coordinates', 'Enter valid lat (−65..65), lng (−180..180), and UTC offset.', false);
      return;
    }
    state.cityId = 'custom';
    state.customCityName = `${lat.toFixed(2)}°, ${lng.toFixed(2)}°`;
    state.lat = lat;
    state.lng = lng;
    state.tz = tz;
    state.zone = null;
    saveState();
    tick(true);
    showToast('Coordinates saved', `Updated for ${state.customCityName} (UTC${tz >= 0 ? '+' : ''}${tz}).`, false);
  });

  document.getElementById('useGpsBtn').addEventListener('click', () => {
    if (!navigator.geolocation) {
      showToast('GPS unavailable', 'Pick a city or enter coordinates manually.', false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        state.cityId = 'custom';
        state.customCityName = 'My GPS Location';
        state.lat = Number(pos.coords.latitude.toFixed(4));
        state.lng = Number(pos.coords.longitude.toFixed(4));
        state.tz = -new Date().getTimezoneOffset() / 60;
        state.zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        saveState();
        tick(true);
        showToast('GPS updated', `${state.lat}°, ${state.lng}°`, false);
      },
      () => showToast('Location access blocked', 'Choose your city from the dropdown below.', false),
      { timeout: 6000 }
    );
  });

  document.getElementById('methodSelect').addEventListener('change', (e) => { state.method = e.target.value; saveState(); tick(true); });
  document.getElementById('asrMethodSelect').addEventListener('change', (e) => { state.asrMethod = e.target.value; saveState(); tick(true); });
  document.getElementById('timeFormatSelect').addEventListener('change', (e) => { state.timeFormat = e.target.value; saveState(); tick(true); });
  document.getElementById('headerThemeBtn').addEventListener('click', () => {
    const next = getEffectiveTheme() === 'dark' ? 'light' : 'dark';
    state.appTheme = next;
    applyAppTheme();
    saveState();
  });
  document.querySelectorAll('.theme-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.appTheme = btn.dataset.themeChoice;
      applyAppTheme();
      saveState();
    });
  });

  document.getElementById('hijriMinusBtn').addEventListener('click', () => { state.hijriOffset = Math.max(-2, state.hijriOffset - 1); saveState(); tick(true); });
  document.getElementById('hijriPlusBtn').addEventListener('click', () => { state.hijriOffset = Math.min(2, state.hijriOffset + 1); saveState(); tick(true); });

  document.getElementById('offsetRows').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-offset-step]');
    if (!btn) return;
    const k = btn.dataset.offsetStep;
    state.offsets[k] = Math.max(-30, Math.min(30, (state.offsets[k] || 0) + Number(btn.dataset.delta)));
    saveState();
    tick(true);
  });

  document.getElementById('resetAllBtn').addEventListener('click', () => {
    if (!window.confirm('Reset all settings, streak and Qaza counts?')) return;
    state = clone(DEFAULT_STATE);
    applyAppTheme();
    saveState();
    tick(true);
    showToast('Settings reset', 'Restored Karachi (Hanafi) defaults.', false);
  });

  // ---------- PWA Install Prompt & Service Worker Lifecycle ----------
  async function triggerInstall() {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    if (outcome === 'accepted') {
      showToast('Waqt installed', 'Launch it anytime from your Home Screen — works offline.', false);
    }
    renderPwaStatus();
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    renderPwaStatus();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    renderPwaStatus();
  });

  document.getElementById('installNowBtn').addEventListener('click', triggerInstall);
  document.getElementById('settingsInstallBtn').addEventListener('click', triggerInstall);
  document.getElementById('installDismissBtn').addEventListener('click', () => {
    state.installDismissed = true;
    saveState();
    renderPwaStatus();
  });

  document.getElementById('reloadUpdateBtn').addEventListener('click', () => {
    if (waitingWorker) {
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    }
  });

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', async () => {
      try {
        swRegistration = await navigator.serviceWorker.register('./sw.js');
        if (swRegistration.waiting) {
          waitingWorker = swRegistration.waiting;
          document.getElementById('updateBanner').classList.remove('hidden');
        }
        swRegistration.addEventListener('updatefound', () => {
          const nw = swRegistration.installing;
          if (!nw) return;
          nw.addEventListener('statechange', () => {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) {
              waitingWorker = nw;
              document.getElementById('updateBanner').classList.remove('hidden');
            }
          });
        });
        let refreshing = false;
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (!refreshing) {
            refreshing = true;
            window.location.reload();
          }
        });
        renderPwaStatus();
      } catch (e) {
        // Registration failed (e.g. file://)
      }
    });
  }

  // ---------- Init ----------
  applyAppTheme();
  initStaticSvgs();
  populateSettingsControls();
  tick(true);
  setInterval(() => tick(false), 1000);
  if (state.compassOn) {
    // iPhone only allows this after a tap, so retry on the first one
    startCompass(true).then((ok) => { if (!ok) document.addEventListener('click', () => startCompass(true), { once: true }); });
  }
})();
