'use client';

import { useEffect, useState } from 'react';
import { BYOK_KEY, PROVIDERS, loadByok, type Provider } from '@/lib/byok';
import { useHydrated } from '@/lib/use-hydrated';

type Real = Exclude<Provider, 'mock'>;

export default function SettingsPage() {
  const [provider, setProvider] = useState<Real>('anthropic');
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState(PROVIDERS[0].models[0]);
  const [status, setStatus] = useState('');
  const hydrated = useHydrated();

  useEffect(() => {
    const saved = loadByok();
    if (saved && saved.provider !== 'mock') {
      setProvider(saved.provider);
      setApiKey(saved.apiKey);
      setModel(saved.model);
    }
  }, []);

  const p = PROVIDERS.find((x) => x.id === provider)!;

  return (
    <div className="max-w-xl space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">AI settings</h1>
        <p className="text-sm text-slate-600">
          Only &ldquo;Try this skill&rdquo; uses a model; the guard, catalog and run logs never do. Your key is stored in this
          browser&apos;s localStorage and sent straight to the provider: it never reaches this site&apos;s server. Without a
          key, runs go through the author&apos;s shared key, which is slow and queued.
        </p>
      </div>
      <form
        className="card space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          localStorage.setItem(BYOK_KEY, JSON.stringify({ provider, apiKey: apiKey.trim(), model }));
          setStatus('Saved in this browser.');
        }}
      >
        <fieldset disabled={!hydrated} className="space-y-4">
        <div className="space-y-1">
          <label htmlFor="provider" className="block text-sm font-medium">Provider</label>
          <select
            id="provider"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            value={provider}
            onChange={(e) => {
              const next = e.target.value as Real;
              setProvider(next);
              setModel(PROVIDERS.find((x) => x.id === next)!.models[0]);
            }}
          >
            {PROVIDERS.map((x) => (
              <option key={x.id} value={x.id}>{x.label}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label htmlFor="apikey" className="block text-sm font-medium">{p.label} API key</label>
          <input
            id="apikey"
            type="password"
            autoComplete="off"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Paste your key"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="model" className="block text-sm font-medium">Model</label>
          <select
            id="model"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            value={model}
            onChange={(e) => setModel(e.target.value)}
          >
            {p.models.map((m, i) => (
              <option key={m} value={m}>{m}{i === 0 ? ' (default)' : ''}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn" type="submit" disabled={!apiKey.trim()}>Save</button>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              localStorage.removeItem(BYOK_KEY);
              setApiKey('');
              setStatus('Key cleared from this browser.');
            }}
          >
            Clear
          </button>
          {status && <span className="text-sm text-slate-500">{status}</span>}
        </div>
        </fieldset>
      </form>
    </div>
  );
}
