/**
 * sky-notebook - AstroCalc
 * Conversión de coordenadas ecuatoriales/horizontales, tiempo sidéreo local,
 * masa de aire (Rozenberg 1966), fase lunar aproximada y parámetros ópticos.
 */

const AstroCalc = (() => {
  const DEG2RAD = Math.PI / 180.0;
  const RAD2DEG = 180.0 / Math.PI;

  function parseRA(str) {
    if (typeof str === 'number') return str;
    if (!str || typeof str !== 'string') return 0;
    const clean = str.trim();
    const hms = clean.match(/^([+-]?\d+(?:\.\d+)?)[hH:\s]+(\d+(?:\.\d+)?)[mM:\s]+(\d+(?:\.\d+)?)s?$/);
    if (hms) {
      const h = parseFloat(hms[1]);
      const m = parseFloat(hms[2]);
      const s = parseFloat(hms[3]);
      return (h + m / 60.0 + s / 3600.0) * 15.0;
    }
    const val = parseFloat(clean);
    return isNaN(val) ? 0 : val;
  }

  function parseDec(str) {
    if (typeof str === 'number') return str;
    if (!str || typeof str !== 'string') return 0;
    const clean = str.trim();
    const sign = clean.startsWith('-') ? -1 : 1;
    const dms = clean.match(/^[+-]?(\d+(?:\.\d+)?)[dD°:\s]+(\d+(?:\.\d+)?)[mM':\s]+(\d+(?:\.\d+)?)[s"]?$/);
    if (dms) {
      const d = parseFloat(dms[1]);
      const m = parseFloat(dms[2]);
      const s = parseFloat(dms[3]);
      return sign * (d + m / 60.0 + s / 3600.0);
    }
    const val = parseFloat(clean);
    return isNaN(val) ? 0 : val;
  }

  function formatRA(deg) {
    let hrs = (deg / 15.0) % 24.0;
    if (hrs < 0) hrs += 24.0;
    const h = Math.floor(hrs);
    const remM = (hrs - h) * 60.0;
    const m = Math.floor(remM);
    const s = ((remM - m) * 60.0).toFixed(1);
    return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(4, '0')}s`;
  }

  function formatDec(deg) {
    const sign = deg < 0 ? '-' : '+';
    const abs = Math.abs(deg);
    const d = Math.floor(abs);
    const remM = (abs - d) * 60.0;
    const m = Math.floor(remM);
    const s = Math.round((remM - m) * 60.0);
    return `${sign}${String(d).padStart(2, '0')}° ${String(m).padStart(2, '0')}' ${String(s).padStart(2, '0')}"`;
  }

  function formatTime24(date) {
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  }

  function toJulianDate(date) {
    return date.getTime() / 86400000.0 + 2440587.5;
  }

  function getGMST(jd) {
    const T = (jd - 2451545.0) / 36525.0;
    let gmst =
      280.46061837 +
      360.98564736629 * (jd - 2451545.0) +
      0.000387933 * T * T -
      (T * T * T) / 38710000.0;
    gmst = gmst % 360.0;
    if (gmst < 0) gmst += 360.0;
    return gmst;
  }

  function getLST(date, lonDeg) {
    const jd = toJulianDate(date);
    const gmst = getGMST(jd);
    let lst = (gmst + lonDeg) % 360.0;
    if (lst < 0) lst += 360.0;
    return lst;
  }

  function getHorizontalCoordinates(raDeg, decDeg, latDeg, lonDeg, date) {
    const lstDeg = getLST(date, lonDeg);
    let haDeg = lstDeg - raDeg;
    while (haDeg < -180.0) haDeg += 360.0;
    while (haDeg > 180.0) haDeg -= 360.0;

    const haRad = haDeg * DEG2RAD;
    const decRad = decDeg * DEG2RAD;
    const latRad = latDeg * DEG2RAD;

    const sinAlt =
      Math.sin(latRad) * Math.sin(decRad) +
      Math.cos(latRad) * Math.cos(decRad) * Math.cos(haRad);
    const altRad = Math.asin(Math.max(-1.0, Math.min(1.0, sinAlt)));
    const altDeg = altRad * RAD2DEG;

    const cosAlt = Math.cos(altRad);
    let azDeg = 0;
    if (Math.abs(cosAlt) > 1e-6) {
      let cosAz = (Math.sin(decRad) - Math.sin(latRad) * sinAlt) / (Math.cos(latRad) * cosAlt);
      cosAz = Math.max(-1.0, Math.min(1.0, cosAz));
      azDeg = Math.acos(cosAz) * RAD2DEG;
      if (Math.sin(haRad) > 0) {
        azDeg = 360.0 - azDeg;
      }
    }

    // Masa de aire (Rozenberg, 1966)
    let airmass = Infinity;
    if (altDeg > 0) {
      airmass = 1.0 / (Math.sin(altRad) + 0.001867 * Math.pow(altDeg + 3.8299, -1.2536));
      if (airmass < 1.0) airmass = 1.0;
    }

    return {
      altitude: altDeg,
      azimuth: azDeg,
      hourAngleHours: haDeg / 15.0,
      airmass: altDeg > 0 ? airmass : 99.0
    };
  }

  function getMoonInfo(date) {
    const jd = toJulianDate(date);
    const daysSinceNew = (jd - 2451549.5) % 29.53058867;
    const age = daysSinceNew < 0 ? daysSinceNew + 29.53058867 : daysSinceNew;
    const phaseFraction = age / 29.53058867;
    const illumination = 0.5 * (1 - Math.cos(phaseFraction * 2 * Math.PI));

    let phaseKey = 'new';
    let phaseName = 'Luna nueva';
    if (age >= 1.8 && age < 5.5) { phaseKey = 'waxing_crescent'; phaseName = 'Creciente cóncava'; }
    else if (age >= 5.5 && age < 9.2) { phaseKey = 'first_quarter'; phaseName = 'Cuarto creciente'; }
    else if (age >= 9.2 && age < 12.9) { phaseKey = 'waxing_gibbous'; phaseName = 'Creciente gibosa'; }
    else if (age >= 12.9 && age < 16.6) { phaseKey = 'full'; phaseName = 'Luna llena'; }
    else if (age >= 16.6 && age < 20.3) { phaseKey = 'waning_gibbous'; phaseName = 'Menguante gibosa'; }
    else if (age >= 20.3 && age < 24.0) { phaseKey = 'last_quarter'; phaseName = 'Cuarto menguante'; }
    else if (age >= 24.0 && age < 27.7) { phaseKey = 'waning_crescent'; phaseName = 'Menguante cóncava'; }

    return {
      ageDays: age,
      phaseFraction,
      illuminationPercent: Math.round(illumination * 100),
      phaseKey,
      phaseName
    };
  }

  function calculateOpticalMetrics(apertureMm, focalLengthMm, pixelSizeUm, sensorWidthPx, sensorHeightPx) {
    const fRatio = focalLengthMm / apertureMm;
    const imageScaleArcsec = (206.265 * pixelSizeUm) / focalLengthMm;
    const dawesLimitArcsec = 116.0 / apertureMm;
    const rayleighArcsec = 138.0 / apertureMm;
    const sensorWidthMm = (sensorWidthPx * pixelSizeUm) / 1000.0;
    const sensorHeightMm = (sensorHeightPx * pixelSizeUm) / 1000.0;
    const fovXArcmin = (sensorWidthMm / focalLengthMm) * (180.0 / Math.PI) * 60.0;
    const fovYArcmin = (sensorHeightMm / focalLengthMm) * (180.0 / Math.PI) * 60.0;
    const lightGrasp = Math.pow(apertureMm / 7.0, 2);

    return {
      focalRatio: fRatio.toFixed(2),
      imageScaleArcsec: imageScaleArcsec.toFixed(2),
      dawesLimitArcsec: dawesLimitArcsec.toFixed(2),
      rayleighArcsec: rayleighArcsec.toFixed(2),
      sensorWidthMm: sensorWidthMm.toFixed(2),
      sensorHeightMm: sensorHeightMm.toFixed(2),
      fovXArcmin: fovXArcmin.toFixed(1),
      fovYArcmin: fovYArcmin.toFixed(1),
      lightGrasp: Math.round(lightGrasp)
    };
  }

  /**
   * Genera la trayectoria nocturna entre las 18:00 y las 06:00 (hora local),
   * muestreada cada 15 minutos (49 puntos exactos).
   */
  function generateNightTrajectory(raDeg, decDeg, site, observingNightDate) {
    const samples = [];
    const baseDate = new Date(observingNightDate);
    baseDate.setHours(18, 0, 0, 0);

    let peakSample = null;
    let optimalMinutes = 0;

    for (let i = 0; i <= 48; i++) {
      const pointDate = new Date(baseDate.getTime() + i * 15 * 60 * 1000);
      const coords = getHorizontalCoordinates(raDeg, decDeg, site.latitude, site.longitude, pointDate);
      const sample = {
        time: pointDate,
        timeStr: formatTime24(pointDate),
        altitude: coords.altitude,
        azimuth: coords.azimuth,
        airmass: coords.airmass,
        isUp: coords.altitude > 0,
        isOptimal: coords.altitude >= 30.0
      };
      samples.push(sample);
      if (!peakSample || sample.altitude > peakSample.altitude) {
        peakSample = sample;
      }
      if (i < 48 && sample.isOptimal) {
        optimalMinutes += 15;
      }
    }

    const theoreticalMaxAlt = 90.0 - Math.abs(site.latitude - decDeg);

    return {
      samples,
      maxAltitude: theoreticalMaxAlt,
      transitCulmination: theoreticalMaxAlt.toFixed(1),
      nightPeakAltitude: peakSample ? peakSample.altitude.toFixed(1) : '0.0',
      nightPeakTime: peakSample ? peakSample.timeStr : 'UNKNOWN',
      optimalHours: (optimalMinutes / 60).toFixed(1)
    };
  }

  return {
    parseRA,
    parseDec,
    formatRA,
    formatDec,
    formatTime24,
    toJulianDate,
    getGMST,
    getLST,
    getHorizontalCoordinates,
    getMoonInfo,
    calculateOpticalMetrics,
    generateNightTrajectory
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = AstroCalc;
}
