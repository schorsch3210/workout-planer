import test from 'node:test';
import assert from 'node:assert/strict';
import { TEMPLATES, buildTemplate } from '../js/templates.js';
import { segments } from '../js/edit.js';
import { estimateLoad, flatten, totalSeconds, validate } from '../js/model.js';

const all = (steering) => TEMPLATES.flatMap((t) => t.variants.map((v) => ({ t, v, w: buildTemplate(t, v, steering) })));

test('alle Vorlagen sind in jeder Steuerung gültig', () => {
  for (const steering of [{ target: 'POWER', unit: '%' }, { target: 'POWER', unit: 'W', ftp: 200 }, { target: 'HR', unit: '%' }]) {
    for (const { t, w } of all(steering)) {
      assert.deepEqual(validate(w), [], w.name);
      assert.equal(w.target, steering.target === 'HR' && t.hr ? 'HR' : 'POWER', w.name);
      assert.equal(w.unit, steering.unit, w.name);
      assert.ok(flatten(w.blocks).every((s) => Number.isFinite(s.low)), w.name);
    }
  }
});

test('Dauer und Belastung liegen im sinnvollen Rahmen', () => {
  for (const { w } of all({ target: 'POWER', unit: '%' })) {
    const minutes = totalSeconds(w) / 60;
    const { tss, intensity } = estimateLoad(w);
    assert.ok(minutes >= 30 && minutes <= 180, `${w.name}: ${minutes} min`);
    assert.ok(tss <= 150 && intensity < 100, `${w.name}: ${tss} TSS, ${intensity} %`);
  }
});

test('Belastung nach Puls und nach Watt passt ungefähr zusammen', () => {
  for (const t of TEMPLATES.filter((x) => x.hr)) {
    for (const v of t.variants) {
      const [power, hr] = ['POWER', 'HR'].map((target) => estimateLoad(buildTemplate(t, v, { target, unit: '%' })).tss);
      assert.ok(Math.abs(hr - power) <= Math.max(5, power * 0.15), `${t.name} ${v.label}: ${power} / ${hr}`);
    }
  }
});

test('längere Varianten einer Vorlage belasten mehr oder gleich stark', () => {
  for (const t of TEMPLATES.filter((x) => !['Schwelle'].includes(x.name))) {
    const loads = t.variants.map((v) => estimateLoad(buildTemplate(t, v, { target: 'POWER', unit: '%' })).tss);
    assert.deepEqual(loads, [...loads].sort((a, b) => a - b), t.name);
  }
});

test('Grundlage dauert genau so lange wie angegeben, Namen sind eindeutig', () => {
  const list = all({ target: 'POWER', unit: '%' });
  const base = list.filter((x) => x.t.name === 'Grundlage');
  assert.deepEqual(base.map((x) => totalSeconds(x.w) / 60), [60, 90, 120, 180]);
  assert.equal(new Set(list.map((x) => x.w.name)).size, list.length);
});

test('nach Watt haben alle Vorlagen feste Werte statt Bereiche', () => {
  for (const steering of [{ target: 'POWER', unit: '%' }, { target: 'POWER', unit: 'W', ftp: 213 }]) {
    for (const { w } of all(steering)) {
      const steps = (blocks) => blocks.flatMap((b) => (b.type === 'repeat' ? steps(b.blocks) : b.type === 'step' ? [b] : []));
      assert.ok(steps(w.blocks).every((s) => s.low === s.high), w.name);
    }
  }
});

test('Einfahren, Grundlage und Ausfahren haben die gewünschten Werte', () => {
  const ends = (w) => [w.blocks[0], w.blocks.at(-1)].map((b) => [b.from, b.to]);
  for (const { t, w } of all({ target: 'POWER', unit: '%' }).filter((x) => x.t.name !== 'Erholung')) {
    assert.deepEqual(ends(w), [[55, ['Grundlage', 'Tempo'].includes(t.name) ? 65 : 70], [65, 55]], w.name);
    if (t.name === 'Grundlage') assert.equal(w.blocks[1].low, 65);
  }
  for (const { t, w } of all({ target: 'HR', unit: '%' }).filter((x) => x.w.target === 'HR' && x.t.name !== 'Erholung')) {
    assert.deepEqual(ends(w), [[65, 80], [80, 65]], w.name);
    if (t.name === 'Grundlage') assert.deepEqual([w.blocks[1].low, w.blocks[1].high], [78, 85]);
  }
});

test('Grundlage liegt nach Watt und nach Puls in Zone 2', () => {
  for (const target of ['POWER', 'HR']) {
    for (const { w } of all({ target, unit: '%' }).filter((x) => x.t.name === 'Grundlage')) {
      assert.equal(segments(w).find((s) => s.path[0] === 1).zone, 2, `${w.name} ${target}`);
    }
  }
});
