import { useMemo } from 'react';
import { useStore } from '../state/store';
import { computeStatus } from '../lib/status';
import { MemberTable } from '../components/MemberTable';

export function AtRiskDormant({ navigate }: { navigate: (page: string, id?: string) => void }) {
  const { members } = useStore();
  const atRisk = useMemo(() => members.filter((m) => computeStatus(m).status === 'At risk'), [members]);
  const dormant = useMemo(() => members.filter((m) => computeStatus(m).status === 'Dormant'), [members]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">At Risk / Dormant</h1>
        <p className="mt-0.5 text-sm text-neutral-500">Members who were active but have gone quiet, or have no recent engagement.</p>
      </div>

      <div>
        <h2 className="mb-2 text-sm font-semibold text-amber-700 dark:text-amber-400">
          At risk — last activity 31–60 days ago ({atRisk.length})
        </h2>
        <MemberTable members={atRisk} onSelect={(id) => navigate('member', id)} />
      </div>

      <div>
        <h2 className="mb-2 text-sm font-semibold text-neutral-600 dark:text-neutral-400">
          Dormant — last activity 60+ days ago, or none since joining ({dormant.length})
        </h2>
        <MemberTable members={dormant} onSelect={(id) => navigate('member', id)} />
      </div>
    </div>
  );
}
