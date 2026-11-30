'use client';

import { useState, useTransition } from 'react';
import {
  AccessPointRecord,
  createAccessPoint,
} from '@/app/actions/access-points';

interface AccessPointsManagerProps {
  routerId: string;
  businessId: string;
  routerName: string;
  initialAccessPoints: AccessPointRecord[];
}

export default function AccessPointsManager({
  routerId,
  businessId,
  routerName,
  initialAccessPoints,
}: AccessPointsManagerProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [locationZone, setLocationZone] = useState('');
  const [macAddress, setMacAddress] = useState('');
  const [ipAddress, setIpAddress] = useState('');
  const [wifiSsid, setWifiSsid] = useState('');
  const [channel24ghz, setChannel24ghz] = useState<string>('1');
  const [clientIsolation, setClientIsolation] = useState(true);

  const maxAps = 5;
  const remainingSlots = Math.max(0, maxAps - initialAccessPoints.length);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    startTransition(async () => {
      const result = await createAccessPoint({
        routerId,
        businessId,
        name,
        locationZone,
        macAddress,
        ipAddress,
        wifiSsid,
        channel24ghz: channel24ghz ? Number(channel24ghz) : null,
        clientIsolationEnabled: clientIsolation,
      });

      if (!result.success) {
        setError(result.error || 'Imeshindwa kuongeza Access Point.');
        return;
      }

      setSuccessMsg('Access Point imeongezwa kikamilifu.');
      setName('');
      setLocationZone('');
      setMacAddress('');
      setIpAddress('');
      setWifiSsid('');
      setChannel24ghz('1');
    });
  };

  return (
    <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Access Points ({initialAccessPoints.length}/{maxAps})
          </h2>
          <p className="text-sm text-slate-500">
            Router Kuu: <span className="font-medium text-slate-700">{routerName}</span> — Nafasi zilizobaki: {remainingSlots}
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
          Bridge / AP Mode
        </span>
      </div>

      {/* Orodha ya Access Points zilizosajiliwa */}
      {initialAccessPoints.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
          Hakuna Access Point iliyosajiliwa kwenye router hii bado. Unaweza kufunga hadi AP 5 ili kupanua eneo la Wi-Fi.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {initialAccessPoints.map((ap) => (
            <div
              key={ap.id}
              className="flex flex-col justify-between rounded-lg border border-slate-200 p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-medium text-slate-900">{ap.name}</h3>
                  {ap.location_zone && (
                    <p className="text-xs text-slate-500">Eneo: {ap.location_zone}</p>
                  )}
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    ap.status === 'online'
                      ? 'bg-emerald-100 text-emerald-700'
                      : ap.status === 'maintenance'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {ap.status}
                </span>
              </div>

              <div className="mt-3 space-y-1 border-t border-slate-100 pt-2 text-xs text-slate-600">
                {ap.wifi_ssid && <p>SSID: {ap.wifi_ssid}</p>}
                {ap.ip_address && <p>IP: {ap.ip_address}</p>}
                {ap.mac_address && <p>MAC: {ap.mac_address}</p>}
                <p>
                  Channel 2.4GHz: {ap.channel_24ghz ?? 'Auto'} • Client Isolation:{' '}
                  {ap.client_isolation_enabled ? 'Washa' : 'Zima'}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Fomu ya kuongeza AP mpya */}
      {remainingSlots > 0 ? (
        <form onSubmit={handleSubmit} className="space-y-4 border-t border-slate-100 pt-4">
          <h3 className="text-sm font-semibold text-slate-800">
            Ongeza Access Point Mpya
          </h3>

          {error && (
            <div className="rounded-lg bg-red-50 p-3 text-xs text-red-700">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-700">
              {successMsg}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Jina la AP *
              </label>
              <input
                type="text"
                required
                placeholder="Mfano: AP-1 Reception"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Eneo / Zone
              </label>
              <input
                type="text"
                placeholder="Mfano: Ghorofa ya 1 / Bustani"
                value={locationZone}
                onChange={(e) => setLocationZone(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Jina la Wi-Fi (SSID)
              </label>
              <input
                type="text"
                placeholder="Mfano: IGONEX_HOTSPOT"
                value={wifiSsid}
                onChange={(e) => setWifiSsid(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                2.4 GHz Channel
              </label>
              <select
                value={channel24ghz}
                onChange={(e) => setChannel24ghz(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              >
                <option value="1">Channel 1 (Inashauriwa)</option>
                <option value="6">Channel 6 (Inashauriwa)</option>
                <option value="11">Channel 11 (Inashauriwa)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Static IP Address (Hiari)
              </label>
              <input
                type="text"
                placeholder="Mfano: 192.168.88.2"
                value={ipAddress}
                onChange={(e) => setIpAddress(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                MAC Address (Hiari)
              </label>
              <input
                type="text"
                placeholder="AA:BB:CC:DD:EE:FF"
                value={macAddress}
                onChange={(e) => setMacAddress(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase focus:border-slate-900 focus:outline-none"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={clientIsolation}
              onChange={(e) => setClientIsolation(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300"
            />
            Washa Client Isolation (Zuia wateja kuonana vifaa vyao)
          </label>

          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {isPending ? 'Inahifadhi...' : 'Hifadhi Access Point'}
          </button>
        </form>
      ) : (
        <div className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
          Umeshafikia kikomo cha Access Points 5 kwa router hii.
        </div>
      )}
    </div>
  );
    }
