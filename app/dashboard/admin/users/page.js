'use client';

import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, ShieldCheck, UserX, Users } from 'lucide-react';
import { toast } from 'sonner';
import { SmartImage } from '@/components/SmartImage';
import { EmptyState, PageHeader, PageLoader, Spinner } from '@/components/ui';
import { apiFetch } from '@/lib/api';
import { ROLE_LABEL } from '@/lib/constants';
import { fmtDate } from '@/lib/utils';

const ROLE_STYLES = {
  admin: 'bg-clay/15 text-clay-dark',
  operator: 'bg-forest/10 text-forest',
  user: 'bg-sky-100 text-sky-800',
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [role, setRole] = useState('all');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await apiFetch(`/api/admin/users?role=${role}`);
      setUsers(d || []);
    } catch (err) {
      toast.error(err.message || 'Could not load users');
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleVerify = async (u) => {
    setBusyId(u._id);
    try {
      await apiFetch(`/api/admin/users/${u._id}/verify`, { method: 'PATCH', body: { isVerified: !u.isVerified } });
      toast.success(!u.isVerified ? `${u.name} is now a verified operator` : `${u.name} is no longer verified`);
      await load();
    } catch (err) {
      toast.error(err.message || 'Could not update verification');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <PageHeader
        title="Manage Users"
        subtitle="All registered accounts. Verify operator groups so they can post harvest batches."
        action={
          <select className="input w-44" value={role} onChange={(e) => setRole(e.target.value)} aria-label="Filter users by role">
            <option value="all">All Roles</option>
            <option value="user">Users (Buyers)</option>
            <option value="operator">Operators</option>
            <option value="admin">Admins</option>
          </select>
        }
      />

      {loading ? (
        <PageLoader label="Loading users..." />
      ) : users.length === 0 ? (
        <EmptyState icon={Users} title="No users found" text="No accounts match this role filter." />
      ) : (
        <div className="table-wrap">
          <table className="w-full">
            <thead className="border-b border-line bg-cream/60">
              <tr>
                <th className="th">User</th>
                <th className="th">Role</th>
                <th className="th">District</th>
                <th className="th">Joined</th>
                <th className="th">Operator Verification</th>
                <th className="th">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-cream/40">
                  <td className="td">
                    <div className="flex items-center gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-forest text-xs font-bold text-white">
                        {u.image ? (
                          <SmartImage src={u.image} alt={u.name} className="h-10 w-10 rounded-full" iconClass="h-4 w-4" />
                        ) : (
                          (u.name || 'U').charAt(0).toUpperCase()
                        )}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-ink">{u.name}</p>
                        <p className="text-xs text-muted">{u.email}</p>
                        {u.role === 'operator' && u.farmName && <p className="text-xs text-clay">{u.farmName}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="td">
                    <span className={`badge ${ROLE_STYLES[u.role] || 'bg-sand text-ink'}`}>{ROLE_LABEL[u.role] || u.role}</span>
                  </td>
                  <td className="td text-muted">{u.district || '—'}</td>
                  <td className="td text-muted">{fmtDate(u.createdAt)}</td>
                  <td className="td">
                    {u.role === 'operator' ? (
                      u.isVerified ? (
                        <span className="badge bg-emerald-100 text-emerald-800"><CheckCircle2 className="h-3 w-3" /> Verified</span>
                      ) : (
                        <span className="badge bg-amber-100 text-amber-800">Pending verification</span>
                      )
                    ) : (
                      <span className="text-xs text-muted">—</span>
                    )}
                  </td>
                  <td className="td">
                    {u.role === 'operator' ? (
                      <button
                        type="button"
                        onClick={() => toggleVerify(u)}
                        disabled={busyId === u._id}
                        className={u.isVerified ? 'btn-outline btn-sm' : 'btn-primary btn-sm'}
                      >
                        {busyId === u._id ? <Spinner className="h-3.5 w-3.5" /> : u.isVerified ? <UserX className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                        {u.isVerified ? 'Unverify' : 'Verify Operator'}
                      </button>
                    ) : (
                      <span className="text-xs text-muted">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
