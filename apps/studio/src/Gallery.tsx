'use client';
import { ScreenView } from '@garage/components-web';
import './team';
import type { AppActions, ScreenAnswer } from '@garage/renderer';

const noop: AppActions = { navigate: () => undefined, setParams: () => undefined, refresh: () => undefined, toast: () => undefined, submit: async () => undefined };
const sample = { items: [{ id: '1', name: 'First', count: 3, status: 'active' }, { id: '2', name: 'Second', count: 5, status: 'done' }], page: { next: '2' } };

export function Gallery({ core, team }: { core: { type: string; description: string; since: string; example: Record<string, unknown>; container: boolean; fallback: unknown }[]; team: { type: string; description: string; since: string; module: string }[] }) {
  return (
    <div className="flex flex-col gap-lg">
      <h1 className="font-display text-2xl">Components</h1>
      <p className="text-muted">Everything a screen can use. A component says which app version first draws it, and what an older app draws instead.</p>
      {core.map((c) => {
        const screen: ScreenAnswer = { id: 'gallery.sample', version: 1, params: {}, problems: [], data: sample, layout: { root: 'x', elements: { x: { type: c.type, props: c.example, ...(c.container ? { children: ['t'] } : {}) }, ...(c.container ? { t: { type: 'Text', props: { text: 'Inside' } } } : {}) } } };
        return (
          <section key={c.type} id={c.type} className="rounded-sm border border-line bg-surface p-md">
            <h2 className="font-display text-lg">{c.type} <span className="text-sm text-muted">since app {c.since}</span></h2>
            <p className="text-sm text-muted">{c.description}</p>
            <div className="my-sm rounded-sm border border-dashed border-line bg-paper p-md"><ScreenView screen={screen} app={noop} hrefFor={(s) => `/${s}`} /></div>
            <details><summary className="cursor-pointer text-sm font-semibold">Example props</summary><pre className="overflow-auto text-xs">{JSON.stringify(c.example, null, 2)}</pre></details>
            {c.fallback ? <p className="text-sm">Older apps draw: <code>{JSON.stringify(c.fallback)}</code></p> : null}
          </section>
        );
      })}
      {team.length > 0 ? <section><h2 className="font-display text-lg">Team components</h2><ul>{team.map((t) => <li key={`${t.module}:${t.type}`}><strong>{t.type}</strong> from {t.module}: {t.description} (since app {t.since})</li>)}</ul></section> : null}
    </div>
  );
}
