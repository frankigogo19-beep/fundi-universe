'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

export type AccessPointStatus = 'online' | 'offline' | 'maintenance';

export interface AccessPointRecord {
  id: string;
  router_id: string;
  business_id: string;
  name: string;
  location_zone: string | null;
  mac_address: string | null;
  ip_address: string | null;
  wifi_ssid: string | null;
  channel_24ghz: number | null;
  channel_5ghz: number | null;
  client_isolation_enabled: boolean;
  status: AccessPointStatus;
  last_seen: string | null;
  created_at: string;
}

export interface CreateAccessPointInput {
  routerId: string;
  businessId: string;
  name: string;
  locationZone?: string;
  macAddress?: string;
  ipAddress?: string;
  wifiSsid?: string;
  channel24ghz?: number | null;
  channel5ghz?: number | null;
  clientIsolationEnabled?: boolean;
}

export async function getAccessPointsByRouter(routerId: string): Promise<{
  data: AccessPointRecord[];
  error: string | null;
}> {
  if (!routerId) {
    return { data: [], error: 'Router ID inahitajika.' };
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('access_points')
    .select('*')
    .eq('router_id', routerId)
    .order('created_at', { ascending: true });

  if (error) {
    return { data: [], error: error.message };
  }

  return { data: (data ?? []) as AccessPointRecord[], error: null };
}

export async function createAccessPoint(input: CreateAccessPointInput): Promise<{
  success: boolean;
  error: string | null;
}> {
  const name = input.name.trim();
  if (!name) {
    return { success: false, error: 'Tafadhali weka jina la Access Point.' };
  }

  if (!input.routerId || !input.businessId) {
    return { success: false, error: 'Taarifa za Router au Biashara hazijakamilika.' };
  }

  const supabase = await createClient();

  const normalizedMac = input.macAddress?.trim()
    ? input.macAddress.trim().toUpperCase()
    : null;

  const { error } = await supabase.from('access_points').insert({
    router_id: input.routerId,
    business_id: input.businessId,
    name,
    location_zone: input.locationZone?.trim() || null,
    mac_address: normalizedMac,
    ip_address: input.ipAddress?.trim() || null,
    wifi_ssid: input.wifiSsid?.trim() || null,
    channel_24ghz: input.channel24ghz ?? null,
    channel_5ghz: input.channel5ghz ?? null,
    client_isolation_enabled: input.clientIsolationEnabled ?? true,
    status: 'offline',
  });

  if (error) {
    if (error.message.includes('Kikomo cha Access Points')) {
      return { success: false, error: 'Umeshafikia kikomo cha Access Points 5 kwa router hii.' };
    }
    if (error.code === '23505') {
      return { success: false, error: 'MAC Address hii tayari imesajiliwa.' };
    }
    return { success: false, error: error.message };
  }

  revalidatePath('/dashboard');
  return { success: true, error: null };
  }
