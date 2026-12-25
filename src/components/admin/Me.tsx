'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { boleh, type Akses, type Me } from '@/lib/roles';

const Ctx = createContext<Me | null>(null);

export function MeProvider({ me, children }: { me: Me | null; children: ReactNode }) {
  return <Ctx.Provider value={me}>{children}</Ctx.Provider>;
}

export function useMe() {
  const me = useContext(Ctx);
  return { nama: me?.nama || '', user: me?.user || '', peran: me?.peran || [], bisa: (a: Akses) => Boolean(me && boleh(me.peran, a)) };
}
