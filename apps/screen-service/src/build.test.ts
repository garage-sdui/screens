import { describe, expect, it } from 'vitest';
import { hasFor, onlyWhatIsUsed, readParams } from './build.js';

const file = { id: 'orders.detail', title: 'Order', params: { id: { type: 'id' as const, required: true }, n: { type: 'number' as const }, kind: { type: 'choice' as const, choices: ['a', 'b'] }, day: { type: 'date' as const, default: '2026-01-02' } }, layout: { root: 'p', elements: {} } };

describe('params', () => {
  it('reads only what the screen declares, typed, with defaults', () => {
    const r = readParams(file, { id: 'o-7', n: '3', kind: 'a', other: 'x' });
    expect(r.params).toEqual({ id: 'o-7', n: '3', kind: 'a', day: '2026-01-02' });
    expect(r.variables).toEqual({ id: 'o-7', n: 3, kind: 'a', day: '2026-01-02' });
  });
  it('refuses a missing id, a bad id, a bad number and a bad date, and drops a choice that is not offered', () => {
    expect(() => readParams(file, {})).toThrow(/needs "id"/);
    expect(() => readParams(file, { id: "x'; drop" })).toThrow(/not a valid id/);
    expect(() => readParams(file, { id: 'a', n: 'abc' })).toThrow(/must be a number/);
    expect(() => readParams(file, { id: 'a', day: 'nope' })).toThrow(/must be a date/);
    expect(readParams(file, { id: 'a', kind: 'zzz' }).params.kind).toBeUndefined();
  });
});

describe('data a screen still uses', () => {
  it('keeps what the remaining elements read, and drops the rest', () => {
    const layout = { root: 'p', elements: { p: { type: 'Text', props: { text: { $state: '/order/name' } } } } } as never;
    const kept = onlyWhatIsUsed({ order: { name: 'A', secret: 1 }, other: { x: 1 } }, layout);
    expect(kept).toEqual({ order: { name: 'A' } });
  });
  it('keeps a field that only the form\'s starting values read, such as the version a form started from', () => {
    const layout = { root: 'p', elements: { p: { type: 'Text', props: { text: 'hi' } } }, state: { form: { expectedVersion: { $state: '/item/version' } } } } as never;
    expect(onlyWhatIsUsed({ item: { version: 3, code: 'x' } }, layout)).toEqual({ item: { version: 3 } });
  });
  it('sends nothing when no element reads data', () => {
    expect(onlyWhatIsUsed({ order: { name: 'A' } }, { root: 'p', elements: { p: { type: 'Text', props: { text: 'hi' } } } } as never)).toEqual({});
  });
});

describe('which components an app has', () => {
  const app = { app: 'garage-web', platform: 'web', rendererVersion: '1.1.0' };
  it('an app that sent nothing is judged by its renderer version', () => {
    expect(hasFor(app)).toBeUndefined();
  });
  it('the list an app sends decides, core included', () => {
    const has = hasFor({ ...app, components: ['core.Card.v1', 'vehicles.VinCard.v1'] })!;
    expect(has('core.Card.v1')).toBe(true);
    expect(has('vehicles.VinCard.v1')).toBe(true);
    expect(has('core.Details.v1')).toBe(false);
  });
  it('an older app names its team components, and has all of core', () => {
    const has = hasFor({ ...app, teamComponents: ['VinCard'] })!;
    expect(has('core.Details.v1')).toBe(true);
    expect(has('vehicles.VinCard.v1')).toBe(true);
    expect(has('upkeep.ServiceTimeline.v1')).toBe(false);
  });
  it('the list wins over the older names', () => {
    expect(hasFor({ ...app, components: ['core.Text.v1'], teamComponents: ['VinCard'] })!('vehicles.VinCard.v1')).toBe(false);
  });
});
