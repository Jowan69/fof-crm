import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { ActivityEntry, ActivityType, CommercialSignal, Member } from '../types';
import { SEED_MEMBERS } from '../data/seed';

interface StoreValue {
  members: Member[];
  addMember: (m: Omit<Member, 'id' | 'activityLog'> & { activityLog?: ActivityEntry[] }) => string;
  updateMember: (id: string, patch: Partial<Member>) => void;
  addActivity: (id: string, entry: { date: string; type: ActivityType; note: string }) => void;
  updateOwner: (id: string, owner: string) => void;
  updateNextAction: (id: string, nextAction: string, nextActionDueDate: string | null) => void;
  updateCommercialSignal: (id: string, signal: CommercialSignal) => void;
  getMember: (id: string) => Member | undefined;
}

const StoreContext = createContext<StoreValue | null>(null);

let idCounter = 1000;
function nextId(prefix: string) {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [members, setMembers] = useState<Member[]>(SEED_MEMBERS);

  const addMember: StoreValue['addMember'] = useCallback((m) => {
    const id = nextId('m');
    setMembers((prev) => [...prev, { ...m, id, activityLog: m.activityLog ?? [] }]);
    return id;
  }, []);

  const updateMember: StoreValue['updateMember'] = useCallback((id, patch) => {
    setMembers((prev) => prev.map((mem) => (mem.id === id ? { ...mem, ...patch } : mem)));
  }, []);

  const addActivity: StoreValue['addActivity'] = useCallback((id, entry) => {
    setMembers((prev) =>
      prev.map((mem) =>
        mem.id === id
          ? { ...mem, activityLog: [...mem.activityLog, { id: nextId('act'), ...entry }] }
          : mem,
      ),
    );
  }, []);

  const updateOwner: StoreValue['updateOwner'] = useCallback((id, owner) => {
    setMembers((prev) => prev.map((mem) => (mem.id === id ? { ...mem, owner } : mem)));
  }, []);

  const updateNextAction: StoreValue['updateNextAction'] = useCallback((id, nextAction, nextActionDueDate) => {
    setMembers((prev) =>
      prev.map((mem) => (mem.id === id ? { ...mem, nextAction, nextActionDueDate } : mem)),
    );
  }, []);

  const updateCommercialSignal: StoreValue['updateCommercialSignal'] = useCallback((id, signal) => {
    setMembers((prev) => prev.map((mem) => (mem.id === id ? { ...mem, commercialSignal: signal } : mem)));
  }, []);

  const getMember = useCallback((id: string) => members.find((m) => m.id === id), [members]);

  const value = useMemo(
    () => ({ members, addMember, updateMember, addActivity, updateOwner, updateNextAction, updateCommercialSignal, getMember }),
    [members, addMember, updateMember, addActivity, updateOwner, updateNextAction, updateCommercialSignal, getMember],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
