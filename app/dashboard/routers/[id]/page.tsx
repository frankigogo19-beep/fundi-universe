import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import AccessPointsManager from '@/components/AccessPointsManager';
import { AccessPointRecord } from '@/app/actions/access-points';

interface RouterPageProps {
  params: Promise<{ id: string }>;
}

export default async function RouterDetailPage({ params }: RouterPageProps) {
  const { id: routerId } = await params;
  const supabase = await createClient();

  const { data: router, error: routerError } = await supabase
    .from('routers')
    .select('id, business_id, name, identity, ip_address, status')
    .eq('id', routerId)
    .single();

  if (routerError || !router) {
    notFound();
  }

  const { data: accessPoints, error: apError } = await supabase
    .from('access_points')
    .select('*')
    .eq('router_id', router.id)
    .order('created_at', { ascending: true });

  if (apError) {
    throw new Error(`Imeshindwa kupakia Access Points: ${apError.message}`);
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold text-slate-900">{router.name}</h1>
            <p className="text-sm text-slate-500">
              Identity: {router.identity || '—'} • IP: {router.ip_address || '—'}
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
            Status: {router.status}
          </span>
        </div>
      </div>

      <AccessPointsManager
        routerId={router.id}
        businessId={router.business_id}
        routerName={router.name}
        initialAccessPoints={(accessPoints ?? []) as AccessPointRecord[]}
      />
    </main>
  );
    }
