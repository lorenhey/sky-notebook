/**
 * sky-notebook - AltAzPlotter
 * Carta técnica SVG de altitud y masa de aire (18:00 a 06:00 hora local).
 * Usa variables CSS para adaptarse sin filtros a Claro, Oscuro, Sistema, Luz roja e impresión.
 */

const AltAzPlotter = (() => {
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getLang() {
    if (typeof window !== 'undefined' && window.SkyLang && typeof window.SkyLang.getLang === 'function') {
      return window.SkyLang.getLang();
    }
    return 'es';
  }

  function render(container, trajectory, target, site, dateLabel) {
    const isEn = getLang() === 'en';
    if (!container || !trajectory || !trajectory.samples || trajectory.samples.length === 0) {
      if (container) {
        container.innerHTML = `<p class="status-line">${isEn ? 'No trajectory data available.' : 'Sin datos de trayectoria disponibles.'}</p>`;
      }
      return;
    }

    const width = 820;
    const height = 310;
    const padding = { top: 22, right: 76, bottom: 44, left: 60 };
    const plotW = width - padding.left - padding.right;
    const plotH = height - padding.top - padding.bottom;

    const samples = trajectory.samples;
    const numSamples = samples.length;

    const minAlt = -20;
    const maxAlt = 90;
    const altRange = maxAlt - minAlt;

    function getY(alt) {
      const clamped = Math.max(minAlt, Math.min(maxAlt, alt));
      return padding.top + plotH * (1.0 - (clamped - minAlt) / altRange);
    }

    function getX(i) {
      return padding.left + (i / (numSamples - 1)) * plotW;
    }

    let pathD = '';
    let peakIdx = 0;
    let peakAlt = -999;

    samples.forEach((s, i) => {
      const x = getX(i);
      const y = getY(s.altitude);
      pathD += (i === 0 ? 'M ' : ' L ') + `${x.toFixed(1)} ${y.toFixed(1)}`;
      if (s.altitude > peakAlt) {
        peakAlt = s.altitude;
        peakIdx = i;
      }
    });

    // Horizontales de altitud
    const gridAlts = [-20, 0, 15, 30, 45, 60, 75, 90];
    let gridLinesSvg = '';
    gridAlts.forEach(alt => {
      const y = getY(alt);
      const isHorizon = alt === 0;
      const isAirmass2 = alt === 30;
      const isMajorLabel = alt === 0 || alt === 30 || alt === 60 || alt === 90;
      const stroke = isHorizon
        ? 'var(--chart-horizon)'
        : isAirmass2
          ? 'var(--chart-airmass2)'
          : 'var(--chart-grid)';
      const strokeDash = isHorizon ? '5 3' : isAirmass2 ? '6 4' : '2 2';
      const strokeWidth = isHorizon ? '1.3' : isAirmass2 ? '1.1' : '0.8';

      gridLinesSvg += `<line x1="${padding.left}" y1="${y.toFixed(1)}" x2="${width - padding.right}" y2="${y.toFixed(1)}" stroke="${stroke}" stroke-dasharray="${strokeDash}" stroke-width="${strokeWidth}" />`;

      if (isMajorLabel) {
        const labelFill = isHorizon ? 'var(--chart-horizon)' : 'var(--fg-muted)';
        gridLinesSvg += `<text x="${padding.left - 8}" y="${(y + 3.5).toFixed(1)}" fill="${labelFill}" font-size="11" text-anchor="end" font-family="Consolas, Liberation Mono, monospace">${alt}°</text>`;
      }
    });

    // Eje derecho: masa de aire (X)
    const airmassLabels = [
      { alt: 90, label: 'X=1.00' },
      { alt: 60, label: 'X=1.15' },
      { alt: 30, label: 'X=2.00' },
      { alt: 15, label: 'X=3.82' }
    ];
    let airmassSvg = '';
    airmassLabels.forEach(item => {
      const y = getY(item.alt);
      airmassSvg += `<text x="${width - padding.right + 8}" y="${(y + 3.5).toFixed(1)}" fill="var(--fg-muted)" font-size="11" text-anchor="start" font-family="Consolas, Liberation Mono, monospace">${item.label}</text>`;
    });

    // Eje X: marcas horarias (cada 4 muestras = 1 h; etiqueta cada 8 muestras = 2 h)
    let timeTicksSvg = '';
    for (let i = 0; i < numSamples; i += 4) {
      const x = getX(i);
      const isLabeled = i % 8 === 0;
      timeTicksSvg += `<line x1="${x.toFixed(1)}" y1="${padding.top}" x2="${x.toFixed(1)}" y2="${height - padding.bottom}" stroke="var(--chart-grid)" stroke-dasharray="2 3" stroke-width="${isLabeled ? '0.9' : '0.5'}" />`;
      timeTicksSvg += `<line x1="${x.toFixed(1)}" y1="${height - padding.bottom}" x2="${x.toFixed(1)}" y2="${height - padding.bottom + (isLabeled ? 5 : 3)}" stroke="var(--border-strong)" stroke-width="1" />`;
      if (isLabeled) {
        timeTicksSvg += `<text x="${x.toFixed(1)}" y="${height - padding.bottom + 18}" fill="var(--fg-muted)" font-size="11" text-anchor="middle" font-family="Consolas, Liberation Mono, monospace">${samples[i].timeStr}</text>`;
      }
    }

    // Marcador de altura máxima dentro de la ventana 18:00–06:00
    const peakSample = samples[peakIdx];
    const peakX = getX(peakIdx);
    const peakY = getY(peakSample.altitude);
    let peakAnchor = 'middle';
    let peakLabelX = peakX;
    if (peakX > width - padding.right - 95) {
      peakAnchor = 'end';
      peakLabelX = peakX - 8;
    } else if (peakX < padding.left + 95) {
      peakAnchor = 'start';
      peakLabelX = peakX + 8;
    }
    const peakLabelY = peakSample.altitude > 76 ? peakY + 18 : peakY - 10;

    const headerHtml = `
      <div class="chart-header">
        <div>
          <strong>${escapeHtml(target.name)}</strong>
          <span class="mono">(${escapeHtml(target.id.toUpperCase())})</span>
        </div>
        <div class="chart-site">
          ${escapeHtml(site.name)} · Lat ${site.latitude.toFixed(2)}° · Lon ${site.longitude.toFixed(2)}°${dateLabel ? (isEn ? ' · Night ' : ' · Noche ') + escapeHtml(dateLabel) : ''}
        </div>
      </div>
    `;

    const svgHtml = `
      <div class="chart-frame">
        <svg viewBox="0 0 ${width} ${height}" id="altaz-svg-root" role="img" aria-label="${isEn ? 'Altitude and airmass curve for ' : 'Curva de altitud y masa de aire para '}${escapeHtml(target.name)}">
          <rect x="0" y="0" width="${width}" height="${height}" fill="var(--bg)" />

          <!-- Banda óptima: altitud >= 30° (X <= 2.0) -->
          <rect x="${padding.left}" y="${getY(90).toFixed(1)}" width="${plotW}" height="${(getY(30) - getY(90)).toFixed(1)}" fill="var(--chart-opt-fill)" />

          <!-- Marco del área de trazado -->
          <rect x="${padding.left}" y="${padding.top}" width="${plotW}" height="${plotH}" fill="none" stroke="var(--border-strong)" stroke-width="1" />

          ${gridLinesSvg}
          ${airmassSvg}
          ${timeTicksSvg}

          <!-- Curva de altitud -->
          <path d="${pathD}" fill="none" stroke="var(--chart-curve)" stroke-width="2.2" stroke-linejoin="round" />

          <!-- Máximo en la ventana nocturna -->
          ${peakSample.altitude > minAlt ? `
            <line x1="${peakX.toFixed(1)}" y1="${peakY.toFixed(1)}" x2="${peakX.toFixed(1)}" y2="${height - padding.bottom}" stroke="var(--chart-transit)" stroke-dasharray="3 3" stroke-width="1" />
            <circle cx="${peakX.toFixed(1)}" cy="${peakY.toFixed(1)}" r="4" fill="var(--chart-transit)" stroke="var(--bg)" stroke-width="1.5" />
            <text x="${peakLabelX.toFixed(1)}" y="${peakLabelY.toFixed(1)}" fill="var(--fg)" font-size="11" font-weight="bold" text-anchor="${peakAnchor}" font-family="Consolas, Liberation Mono, monospace">
              ${isEn ? 'Max' : 'Máx'}: ${peakSample.altitude.toFixed(1)}° (${peakSample.timeStr})
            </text>
          ` : ''}

          <!-- Títulos de ejes -->
          <text x="16" y="${height / 2}" fill="var(--fg-muted)" font-size="11" text-anchor="middle" transform="rotate(-90 16 ${height / 2})" font-family="Verdana, Arial, sans-serif">
            ${isEn ? 'Altitude (°)' : 'Altitud (°)'}
          </text>
          <text x="${width - 12}" y="${height / 2}" fill="var(--fg-muted)" font-size="11" text-anchor="middle" transform="rotate(90 ${width - 12} ${height / 2})" font-family="Verdana, Arial, sans-serif">
            ${isEn ? 'Airmass (X)' : 'Masa de aire (X)'}
          </text>
          <text x="${padding.left + plotW / 2}" y="${height - 8}" fill="var(--fg-muted)" font-size="11" text-anchor="middle" font-family="Verdana, Arial, sans-serif">
            ${isEn ? 'Local time (24 h)' : 'Hora local (formato 24 h)'}
          </text>

          <!-- Cursor interactivo -->
          <g id="hover-group" style="display: none;">
            <line id="hover-line" x1="0" y1="${padding.top}" x2="0" y2="${height - padding.bottom}" stroke="var(--chart-hover)" stroke-width="1" stroke-dasharray="3 2" />
            <circle id="hover-circle" cx="0" cy="0" r="4" fill="var(--chart-hover)" stroke="var(--bg)" stroke-width="1.5" />
            <rect id="hover-box" x="0" y="0" width="164" height="54" fill="var(--bg)" stroke="var(--border-strong)" stroke-width="1" />
            <text id="hover-text-1" x="0" y="0" fill="var(--fg)" font-size="11" font-family="Consolas, Liberation Mono, monospace" font-weight="bold"></text>
            <text id="hover-text-2" x="0" y="0" fill="var(--fg)" font-size="11" font-family="Consolas, Liberation Mono, monospace"></text>
            <text id="hover-text-3" x="0" y="0" fill="var(--fg-muted)" font-size="11" font-family="Consolas, Liberation Mono, monospace"></text>
          </g>
        </svg>
      </div>
    `;

    container.innerHTML = headerHtml + svgHtml;

    const svgEl = container.querySelector('#altaz-svg-root');
    const hoverGroup = container.querySelector('#hover-group');
    const hoverLine = container.querySelector('#hover-line');
    const hoverCircle = container.querySelector('#hover-circle');
    const hoverBox = container.querySelector('#hover-box');
    const hoverText1 = container.querySelector('#hover-text-1');
    const hoverText2 = container.querySelector('#hover-text-2');
    const hoverText3 = container.querySelector('#hover-text-3');

    if (!svgEl) return;

    svgEl.addEventListener('mousemove', (e) => {
      const rect = svgEl.getBoundingClientRect();
      if (!rect.width) return;
      const clientX = e.clientX - rect.left;
      const svgX = (clientX / rect.width) * width;

      if (svgX < padding.left || svgX > width - padding.right) {
        hoverGroup.style.display = 'none';
        return;
      }

      const ratio = (svgX - padding.left) / plotW;
      const sampleIdx = Math.max(0, Math.min(numSamples - 1, Math.round(ratio * (numSamples - 1))));
      const s = samples[sampleIdx];
      const curX = getX(sampleIdx);
      const curY = getY(s.altitude);

      hoverGroup.style.display = 'block';
      hoverLine.setAttribute('x1', curX.toFixed(1));
      hoverLine.setAttribute('x2', curX.toFixed(1));
      hoverCircle.setAttribute('cx', curX.toFixed(1));
      hoverCircle.setAttribute('cy', curY.toFixed(1));

      let boxX = curX + 10;
      if (boxX + 168 > width - padding.right) {
        boxX = curX - 174;
      }
      let boxY = Math.min(curY - 14, height - padding.bottom - 58);
      if (boxY < padding.top + 4) boxY = padding.top + 4;

      hoverBox.setAttribute('x', boxX.toFixed(1));
      hoverBox.setAttribute('y', boxY.toFixed(1));

      hoverText1.setAttribute('x', (boxX + 8).toFixed(1));
      hoverText1.setAttribute('y', (boxY + 16).toFixed(1));
      hoverText1.textContent = `${isEn ? 'Time' : 'Hora'}: ${s.timeStr}`;

      hoverText2.setAttribute('x', (boxX + 8).toFixed(1));
      hoverText2.setAttribute('y', (boxY + 32).toFixed(1));
      hoverText2.textContent = `Alt ${s.altitude.toFixed(1)}° | Az ${s.azimuth.toFixed(0)}°`;

      hoverText3.setAttribute('x', (boxX + 8).toFixed(1));
      hoverText3.setAttribute('y', (boxY + 47).toFixed(1));
      hoverText3.textContent = s.airmass < 50 ? `X = ${s.airmass.toFixed(2)}` : (isEn ? 'Below horizon' : 'Bajo horizonte');
    });

    svgEl.addEventListener('mouseleave', () => {
      hoverGroup.style.display = 'none';
    });
  }

  return { render };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = AltAzPlotter;
}
