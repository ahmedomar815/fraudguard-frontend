import { useCallback, useEffect, useMemo, useState } from 'react';
import PageTitle from '../components/PageTitle.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import TablePagination from '../components/TablePagination.jsx';
import {
  createStaffAccount, createStaffRole, deleteStaffRole, getPermissionCatalog,
  getStaffRoles, getStaffUsers, updateRolePermissions, updateStaffAccount,
  updateStaffRoles, updateStaffStatus,
} from '../services/staffService.js';

const permissionLabels = {
  'transactions.read': 'View transactions',
  'overview.read': 'View overview dashboard',
  'reports.read': 'View reports and analytics',
  'fraud-cases.read': 'View fraud cases',
  'customers.read': 'View customers',
  'fraud-cases.assign': 'Assign fraud cases',
  'fraud-cases.manage': 'Manage fraud cases',
  'staff.manage': 'Manage staff accounts',
  'permissions.manage': 'Manage roles and permissions',
};

const emptyAccount = { fullName: '', email: '', nationalId: '', phoneNumber: '', password: '', roleName: '' };
const staffPageSize = 25;

export default function StaffManagementPage() {
  const { hasPermission } = useAuth();
  const canManageStaff = hasPermission('staff.manage');
  const canManagePermissions = hasPermission('permissions.manage');
  const [staff, setStaff] = useState([]);
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [staffTotalCount, setStaffTotalCount] = useState(0);
  const [account, setAccount] = useState(emptyAccount);
  const [editing, setEditing] = useState(null);
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [roleName, setRoleName] = useState('');
  const [newRolePermissions, setNewRolePermissions] = useState([]);
  const [activeRole, setActiveRole] = useState('');
  const [rolePermissions, setRolePermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const tasks = [
        canManageStaff ? getStaffUsers({ page, pageSize: staffPageSize, search }) : Promise.resolve({ items: [], totalCount: 0 }),
        (canManagePermissions || canManageStaff) ? getStaffRoles() : Promise.resolve([]),
        canManagePermissions ? getPermissionCatalog() : Promise.resolve([]),
      ];
      const [staffResult, roleResult, permissionResult] = await Promise.all(tasks);
      setStaff(staffResult.items || []);
      setStaffTotalCount(staffResult.totalCount || 0);
      setRoles(roleResult || []);
      setPermissions(permissionResult || []);
      setActiveRole(current => (roleResult || []).some(role => role.name === current)
        ? current : (roleResult || [])[0]?.name || '');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [canManagePermissions, canManageStaff, page, search]);

  useEffect(() => { loadData(); }, [loadData]);

  const chosenRole = useMemo(() => roles.find(role => role.name === activeRole), [roles, activeRole]);
  useEffect(() => { setRolePermissions(chosenRole?.permissions || []); }, [chosenRole]);

  if (!canManagePermissions && !canManageStaff) {
    return <><PageTitle eyebrow="Access control" title="Team & Permissions" description="Staff access and role permissions are managed by authorized administrators." />
      <div className="api-error" role="alert">You need staff.manage or permissions.manage to open this page.</div></>;
  }

  const toggleValue = (values, setValues, value) => setValues(current =>
    current.includes(value) ? current.filter(item => item !== value) : [...current, value]);

  async function runAction(action, successMessage) {
    setBusy(true); setError(''); setNotice('');
    try {
      await action();
      setNotice(successMessage);
      await loadData();
    } catch (requestError) {
      setError(requestError.message);
      return false;
    } finally {
      setBusy(false);
    }
    return true;
  }

  async function submitAccount(event) {
    event.preventDefault();
    if (editing && canManagePermissions && selectedRoles.length === 0) {
      setError('Assign at least one role to this staff member.');
      return;
    }
    if (editing) {
      const saved = await runAction(async () => {
        await updateStaffAccount(editing.id, {
          fullName: account.fullName,
          email: account.email,
          nationalId: account.nationalId,
          phoneNumber: account.phoneNumber,
        });
        if (canManagePermissions) {
          await updateStaffRoles(editing.id, selectedRoles);
        }
      }, 'Staff account updated.');
      if (!saved) return;
    } else {
      const saved = await runAction(() => createStaffAccount(account), 'Staff account created.');
      if (!saved) return;
    }
    setEditing(null); setAccount(emptyAccount); setSelectedRoles([]);
  }

  function beginEdit(member) {
    setEditing(member);
    setAccount({
      fullName: member.fullName,
      email: member.email,
      nationalId: member.nationalId || '',
      phoneNumber: member.phoneNumber || '',
      password: '',
      roleName: '',
    });
    setSelectedRoles(member.roles || []);
    setNotice(''); setError('');
  }

  return <>
    <PageTitle eyebrow="Access control" title="Team & Permissions" description="Build your team, shape role access, and keep every account aligned with its responsibilities." />
    {error && <div className="api-error" role="alert">{error}</div>}
    {notice && <div className="staff-notice" role="status">{notice}</div>}

    {canManageStaff && <>
      <section className="panel staff-panel">
        <div className="staff-panel-heading"><div><h2>{editing ? 'Edit staff account' : 'Create staff account'}</h2><p>{editing ? 'Update the account details and role assignments.' : 'New accounts must have a strong password and at least one role.'}</p></div></div>
        <form className="staff-form-grid" onSubmit={submitAccount}>
          <label>Full name<input className="control" required minLength="2" maxLength="120" value={account.fullName} onChange={event => setAccount({ ...account, fullName: event.target.value })} /></label>
          <label>Email<input className="control" type="email" required maxLength="160" value={account.email} onChange={event => setAccount({ ...account, email: event.target.value })} /></label>
          <label>National ID<input className="control" type="text" inputMode="numeric" autoComplete="off" required minLength="14" maxLength="14" pattern="[0-9]{14}" title="Enter exactly 14 digits." value={account.nationalId} onChange={event => setAccount({ ...account, nationalId: event.target.value.replace(/\D/g, '').slice(0, 14) })} /><small>Enter exactly 14 digits.</small></label>
          <label>Phone number<input className="control" type="tel" autoComplete="tel" required minLength="7" maxLength="20" value={account.phoneNumber} onChange={event => setAccount({ ...account, phoneNumber: event.target.value })} placeholder="e.g. +20 10 1234 5678" /><small>Add a country code when needed.</small></label>
          {!editing && <label>Temporary password<input className="control" type="password" required minLength="12" autoComplete="new-password" value={account.password} onChange={event => setAccount({ ...account, password: event.target.value })} /><small>At least 12 characters. Share it with the staff member securely.</small></label>}
          {editing ? canManagePermissions ? <fieldset className="permission-checks"><legend>Assigned roles</legend>{roles.map(role => <label key={role.id}><input type="checkbox" checked={selectedRoles.includes(role.name)} onChange={() => toggleValue(selectedRoles, setSelectedRoles, role.name)} />{role.name}</label>)}</fieldset>
            : <p className="muted-text">Current roles: {editing.roles?.join(', ') || 'None'}. Only a role administrator can change role assignments.</p>
            : <label>Initial role<select className="control" required value={account.roleName} onChange={event => setAccount({ ...account, roleName: event.target.value })}><option value="" disabled>Select a role</option>{roles.map(role => <option key={role.id} value={role.name}>{role.name}</option>)}</select></label>}
          <div className="staff-form-actions"><button className="button button-lime" disabled={busy || roles.length === 0}>{busy ? 'Saving…' : editing ? 'Save account' : 'Create account'}</button>{editing && <button type="button" className="button button-dark" onClick={() => { setEditing(null); setAccount(emptyAccount); setSelectedRoles([]); }}>Cancel</button>}</div>
        </form>
      </section>

      <section className="panel table-panel staff-table-panel">
        <div className="staff-panel-heading"><div><h2>Staff accounts</h2><p>Manage access for analysts and administrators.</p></div><input className="control search-control" value={search} onChange={event => { setSearch(event.target.value); setPage(1); }} placeholder="Search staff" aria-label="Search staff accounts" /></div>
        <div className="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>National ID</th><th>Phone number</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead><tbody>
          {staff.map(member => <tr key={member.id}><td>{member.fullName}</td><td>{member.email}</td><td>{member.nationalId || '—'}</td><td>{member.phoneNumber || '—'}</td><td>{member.roles?.join(', ') || 'No role'}</td><td><span className="status-pill">{member.status}</span></td><td><div className="staff-row-actions"><button className="button button-dark" onClick={() => beginEdit(member)}>Edit</button><button className={`button ${member.status === 'active' ? 'button-outline-red' : 'button-dark'}`} disabled={busy} onClick={() => runAction(() => updateStaffStatus(member.id, member.status === 'active' ? 'disabled' : 'active'), member.status === 'active' ? 'Staff account disabled.' : 'Staff account enabled.')}>{member.status === 'active' ? 'Disable' : 'Enable'}</button></div></td></tr>)}
        </tbody></table>{!loading && staff.length === 0 && <div className="empty-result">No staff accounts found.</div>}</div>
        <TablePagination page={page} pageSize={staffPageSize} totalCount={staffTotalCount} itemCount={staff.length} label="staff accounts" loading={loading} onPageChange={setPage} />
      </section>
    </>}

    {canManagePermissions && <div className="staff-role-grid">
      <section className="panel staff-panel">
        <div className="staff-panel-heading"><div><h2>Create a role</h2><p>Choose the permissions this role needs.</p></div></div>
        <form onSubmit={async event => { event.preventDefault(); const saved = await runAction(() => createStaffRole({ name: roleName, permissions: newRolePermissions }), 'Role created.'); if (saved) { setRoleName(''); setNewRolePermissions([]); } }}>
          <label className="staff-field">Role name<input className="control" required minLength="2" maxLength="256" value={roleName} onChange={event => setRoleName(event.target.value)} placeholder="e.g. Senior Analyst" /></label>
          <fieldset className="permission-checks"><legend>Permissions</legend>{permissions.map(permission => <label key={permission}><input type="checkbox" checked={newRolePermissions.includes(permission)} onChange={() => toggleValue(newRolePermissions, setNewRolePermissions, permission)} />{permissionLabels[permission] || permission}</label>)}</fieldset>
          <button className="button button-lime" disabled={busy}>Create role</button>
        </form>
      </section>

      <section className="panel staff-panel">
        <div className="staff-panel-heading"><div><h2>Role permissions</h2><p>Update access for an existing role.</p></div></div>
        <label className="staff-field">Select role<select className="control" value={activeRole} onChange={event => setActiveRole(event.target.value)}>{roles.map(role => <option key={role.id} value={role.name}>{role.name}</option>)}</select></label>
        {activeRole && <>
          <fieldset className="permission-checks"><legend>Permissions</legend>{permissions.map(permission => <label key={permission}><input type="checkbox" checked={rolePermissions.includes(permission)} onChange={() => toggleValue(rolePermissions, setRolePermissions, permission)} />{permissionLabels[permission] || permission}</label>)}</fieldset>
          <div className="staff-form-actions"><button className="button button-lime" disabled={busy} onClick={() => runAction(() => updateRolePermissions(activeRole, rolePermissions), 'Role permissions updated.')}>Save permissions</button>{activeRole.toLowerCase() !== 'superadmin' && <button className="button button-outline-red" disabled={busy} title="Delete this role if it is not assigned to a staff account." onClick={() => runAction(() => deleteStaffRole(activeRole), 'Role deleted.')}>Delete role</button>}</div>
          {activeRole.toLowerCase() === 'superadmin' && <p className="muted-text">SuperAdmin must keep all system permissions; the backend enforces this.</p>}
          <p className="muted-text">A role cannot be deleted while it is assigned to staff; the backend checks this before deletion.</p>
        </>}
      </section>
    </div>}
  </>;
}
