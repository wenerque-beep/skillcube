import {foil} from './palettes';
export {foil} from './palettes';
import {drawBrandIconOnCanvas} from '../../lib/brandIcons';
import type {ApiProviderEntry} from '../../types';

export function engrave(c: CanvasRenderingContext2D, entry: ApiProviderEntry, day: boolean, number: number, slots = 6) {
  const {base, accent, shine, font} = foil(entry.id, day);
  c.save();
  c.clearRect(0, 0, 1200, 400);

  const bg = c.createLinearGradient(0, 0, 1200, 400);
  bg.addColorStop(0, base);
  bg.addColorStop(0.42, day ? '#e8edf3' : '#141a22');
  bg.addColorStop(0.68, base);
  bg.addColorStop(1, day ? '#c9d3de' : '#080c11');
  c.fillStyle = bg;
  c.fillRect(0, 0, 1200, 400);

  c.globalAlpha = 0.16;
  for (let i = 0; i < 400; i += 2) {
    const y = i + Math.random() * 1.4;
    c.strokeStyle = i % 6 === 0 ? shine : base;
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(1200, y + (Math.random() - 0.5) * 2.2);
    c.stroke();
  }
  c.globalAlpha = 1;

  const ir = c.createLinearGradient(0, 0, 1200, 400);
  ir.addColorStop(0, 'rgba(255,255,255,0)');
  ir.addColorStop(0.22, accent + '36');
  ir.addColorStop(0.38, shine + '55');
  ir.addColorStop(0.52, 'rgba(255,255,255,0)');
  ir.addColorStop(0.7, accent + '40');
  ir.addColorStop(0.86, shine + '35');
  ir.addColorStop(1, 'rgba(255,255,255,0)');
  c.globalCompositeOperation = 'screen';
  c.fillStyle = ir;
  c.fillRect(0, 0, 1200, 400);
  c.globalCompositeOperation = 'source-over';

  c.save();
  c.globalAlpha = 0.3;
  c.strokeStyle = accent;
  c.lineWidth = 1.2;
  for (let g = 0; g < 16; g++) {
    c.beginPath();
    for (let x = 760; x <= 1200; x += 8) {
      const t = (x - 760) / 440;
      const y = 200 + Math.sin(t * Math.PI * (3 + g * 0.35) + g * 0.6) * (40 + g * 8) + Math.cos(t * Math.PI * 2) * 16;
      if (x === 760) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.stroke();
  }
  c.restore();

  c.fillStyle = shine;
  c.font = '400 17px Orbitron, monospace';
  c.textBaseline = 'alphabetic';
  c.letterSpacing = '4px';
  c.fillText('SERIAL ' + String(number + 1).padStart(6, '0'), 330, 42);
  c.fillStyle = accent;
  c.fillRect(330, 50, 760, 2);

  c.save();
  c.globalAlpha = 0.9;
  for (let b = 0; b < 78; b++) {
    const w = 2 + ((number * 7 + b * 13) % 5);
    const x = 330 + b * 9.6;
    if ((number + b) % 3 !== 0) {
      c.fillStyle = b % 2 ? shine : accent;
      c.fillRect(x, 348, w, 28);
    }
  }
  c.restore();
  c.fillStyle = accent;
  c.font = '400 11px Orbitron, monospace';
  c.fillText('SC / ID PLATE', 330, 390);

  for (const [sx, sy] of [[22, 22], [1178, 22], [22, 378], [1178, 378]] as const) {
    const sg = c.createRadialGradient(sx - 4, sy - 4, 1, sx, sy, 15);
    sg.addColorStop(0, shine);
    sg.addColorStop(0.55, '#6b7480');
    sg.addColorStop(1, day ? '#8e98a3' : '#20262e');
    c.fillStyle = sg;
    c.beginPath();
    c.arc(sx, sy, 14, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = accent;
    c.lineWidth = 1;
    c.stroke();
    c.strokeStyle = '#1a2027';
    c.beginPath();
    c.moveTo(sx - 8, sy);
    c.lineTo(sx + 8, sy);
    c.stroke();
  }

  c.save();
  c.translate(186, 200);
  c.scale(1, Math.min(1.20, slots / 7.8));
  c.translate(-186, -200);

  c.save();
  c.translate(186, 200);
  for (let r = 4; r >= 0; r--) {
    c.beginPath();
    c.arc(0, 0, 96 - r * 11, 0, Math.PI * 2);
    c.lineWidth = r === 2 ? 4 : 1.6;
    c.strokeStyle = r % 2 ? accent : shine;
    c.globalAlpha = r === 2 ? 0.95 : 0.55;
    c.stroke();
  }
  c.globalAlpha = 1;
  for (let t = 0; t < 72; t++) {
    const a = (t / 72) * Math.PI * 2;
    const inner = t % 6 === 0 ? 78 : 84;
    c.beginPath();
    c.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
    c.lineTo(Math.cos(a) * 92, Math.sin(a) * 92);
    c.lineWidth = t % 6 === 0 ? 2.2 : 1;
    c.strokeStyle = t % 12 === 0 ? accent : shine;
    c.stroke();
  }
  c.restore();

  c.save();
  c.shadowColor = 'rgba(0,0,0,0.75)';
  c.shadowBlur = 28;
  c.shadowOffsetY = 10;
  c.fillStyle = day ? '#f3f7fb' : '#0b1118';
  c.beginPath();
  c.arc(186, 200, 101, 0, Math.PI * 2);
  c.fill();
  c.restore();
  c.strokeStyle = accent;
  c.lineWidth = 3;
  c.beginPath();
  c.arc(186, 200, 101, 0, Math.PI * 2);
  c.stroke();
  drawBrandIconOnCanvas(c, entry.id, 82, 104, 192, accent);

  c.restore();

  const label = entry.name[day ? 'zh' : 'en'].replace(/ \(.+\)/, '');
  const isZh = /[\u4e00-\u9fff]/.test(label);
  const family = isZh ? 'ZCOOL QingKe HuangYou' : font;
  const weight = font === 'Orbitron' && !isZh ? 900 : 400;
  let size = 158;
  c.save();
  c.font = weight + ' ' + size + 'px "' + family + '", sans-serif';
  const maxW = 760;
  const measured = Math.max(1, c.measureText(label).width);
  if (measured > maxW) {
    size = Math.max(34, Math.floor(size * (maxW / measured)));
    c.font = weight + ' ' + size + 'px "' + family + '", sans-serif';
  }
  c.restore();

  c.save();
  c.translate(330, 200);
  c.transform(1, 0, -0.075, 1, 0, 0);
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.font = weight + ' ' + size + 'px "' + family + '", sans-serif';
  const textW = c.measureText(label).width;
  const x = Math.max(0, (760 - textW) / 2);
  const y = 8;
  const softShadow = day && isZh;

  c.save();
  c.shadowColor = softShadow ? 'rgba(0,0,0,0.22)' : 'rgba(0,0,0,0.65)';
  c.shadowBlur = softShadow ? 4 : 10;
  c.shadowOffsetX = softShadow ? 2 : 7;
  c.shadowOffsetY = softShadow ? 2 : 9;
  c.fillStyle = day ? '#b7c1cd' : '#05080c';
  for (let d = 7; d >= 1; d--) {
    c.fillText(label, x + d, y + d);
  }
  c.restore();

  c.fillStyle = accent;
  c.fillText(label, x + 3, y + 3);
  c.fillStyle = day ? '#10151b' : '#f4f8fc';
  c.fillText(label, x, y);

  c.save();
  const eg = c.createLinearGradient(x, y - size * 0.55, x + textW, y + size * 0.45);
  eg.addColorStop(0, 'rgba(255,255,255,0.02)');
  eg.addColorStop(0.4, shine + '00');
  eg.addColorStop(0.5, shine + 'aa');
  eg.addColorStop(0.56, 'rgba(255,255,255,0)');
  eg.addColorStop(1, 'rgba(0,0,0,0.2)');
  c.fillStyle = eg;
  c.fillText(label, x, y);
  c.restore();

  c.lineWidth = Math.max(1.2, size * 0.012);
  c.strokeStyle = shine;
  c.globalAlpha = 0.9;
  c.strokeText(label, x, y);
  c.globalAlpha = 1;
  c.strokeStyle = accent;
  c.lineWidth = Math.max(1, size * 0.006);
  c.strokeText(label, x - 1.2, y - 1.2);

  c.restore();

  c.strokeStyle = accent;
  c.globalAlpha = 0.5;
  c.lineWidth = 2;
  c.strokeRect(10, 10, 1180, 380);
  c.globalAlpha = 1;
  c.restore();
}
