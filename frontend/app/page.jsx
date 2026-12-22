'use client';

import { useEffect, useState } from 'react';
import { api, errorMessage } from './api-client';
import UserDialog from './user-dialog';
import UsersTable from './users-table';

const pageSize = 5;

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [department, setDepartment] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [version, setVersion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [listError, setListError] = useState('');
  const [departmentError, setDepartmentError] = useState('');
  const [actionError, setActionError] = useState('');
  const [success, setSuccess] = useState('');
  const [dialog, setDialog] = useState(null);
  const pageCount = Math.max(1, Math.ceil(total / pageSize));

  useEffect(() => {
    const request = new AbortController();

    async function loadDepartments() {
      try {
        const { data } = await api.get('/departments', { signal: request.signal });
        setDepartments(data);
        setDepartmentError('');
      } catch (error) {
        if (!request.signal.aborted) setDepartmentError(errorMessage(error));
      }
    }

    loadDepartments();
    return () => request.abort();
  }, [version]);

  useEffect(() => {
    const request = new AbortController();
    setLoading(true);
    setListError('');

    async function loadUsers() {
      try {
        const { data } = await api.get('/users', {
          signal: request.signal,
          params: { search, status: status || undefined, department_id: department || undefined, page, limit: pageSize },
        });
        const lastPage = Math.max(1, Math.ceil(data.total / pageSize));
        if (page > lastPage) {
          setPage(lastPage);
          return;
        }
        setUsers(data.users);
        setTotal(data.total);
      } catch (error) {
        if (!request.signal.aborted) setListError(errorMessage(error));
      } finally {
        if (!request.signal.aborted) setLoading(false);
      }
    }

    loadUsers();
    return () => request.abort();
  }, [search, status, department, page, version]);

  async function openDialog(mode, user) {
    setActionError('');
    setSuccess('');
    if (mode !== 'Info') {
      setDialog({ mode, user });
      return;
    }
    setBusy(true);
    try {
      const { data } = await api.get(`/users/${user.id}`);
      setDialog({ mode, user: data });
    } catch (error) {
      setActionError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  function closeDialog() {
    setDialog(null);
    setActionError('');
  }

  async function saveUser(payload) {
    const { mode, user } = dialog;
    setActionError('');
    setBusy(true);
    try {
      if (mode === 'Add') {
        await api.post('/users', payload);
        setSuccess('User added.');
      } else if (mode === 'Edit') {
        await api.patch(`/users/${user.id}`, payload);
        setSuccess('User updated.');
      } else {
        await api.delete(`/users/${user.id}`);
        setSuccess('User deleted.');
      }
      closeDialog();
      setVersion((current) => current + 1);
    } catch (error) {
      setActionError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function toggleStatus(user) {
    setActionError('');
    setSuccess('');
    setBusy(true);
    try {
      await api.patch(`/users/${user.id}/status`, { status: !user.status });
      setSuccess('Status updated.');
      setVersion((current) => current + 1);
    } catch (error) {
      setActionError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-4 py-4 sm:px-8">
          <span aria-hidden="true" className="grid size-9 place-items-center rounded-xl bg-indigo-700 text-lg font-bold text-white">P</span>
          <span className="font-semibold">PostgreSQL CRUD</span>
        </div>
      </header>
      <main className="mx-auto max-w-[1440px] px-4 py-7 sm:px-8 sm:py-10">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h1 className="text-3xl font-bold tracking-tight">Users</h1>
          <button className="button primary" disabled={busy || Boolean(departmentError)} onClick={() => openDialog('Add')}>+ Add User</button>
        </div>
        {success && <p role="status" className="mb-3 rounded-lg bg-emerald-100 px-4 py-2 text-sm text-emerald-900">{success}</p>}
        {!dialog && actionError && <p role="alert" className="mb-3 text-sm text-rose-700">{actionError}</p>}
        <section aria-label="User directory" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="grid gap-3 p-4 sm:grid-cols-[minmax(12rem,1fr)_minmax(8rem,12rem)_minmax(8rem,12rem)]">
            <label className="grid gap-1 text-sm font-medium">
              Search
              <input className="field" type="search" placeholder="Name or email" maxLength={255} value={search}
                onChange={(event) => { setSearch(event.target.value); setPage(1); }} />
            </label>
            <label className="grid gap-1 text-sm font-medium">
              Status
              <select className="field" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
                <option value="">All statuses</option><option value="true">Active</option><option value="false">Inactive</option>
              </select>
            </label>
            <label className="grid gap-1 text-sm font-medium">
              Department
              <select className="field" value={department} onChange={(event) => { setDepartment(event.target.value); setPage(1); }}>
                <option value="">All departments</option>
                {departments.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </select>
            </label>
          </div>
          {(listError || departmentError) && (
            <div role="alert" className="flex flex-wrap items-center gap-3 px-4 pb-3 text-sm text-rose-700">
              {listError || departmentError}
              <button className="button" onClick={() => setVersion((current) => current + 1)}>Retry</button>
            </div>
          )}
          {loading && <p role="status" className="border-t border-slate-200 p-4 text-sm">Loading users…</p>}
          {!loading && !listError && (users.length
            ? <UsersTable users={users} busy={busy} onAction={openDialog} onToggle={toggleStatus} />
            : <p className="border-t border-slate-200 p-4 text-sm text-slate-600">No users found.</p>)}
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 p-4 text-sm">
            <span>{total} {total === 1 ? 'user' : 'users'}</span>
            <div className="flex items-center gap-2">
              <button className="button" disabled={loading || page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
              <span>{page} / {pageCount}</span>
              <button className="button" disabled={loading || page >= pageCount} onClick={() => setPage(page + 1)}>Next</button>
            </div>
          </footer>
        </section>
      </main>
      {dialog && <UserDialog {...dialog} departments={departments} busy={busy} error={actionError} onClose={closeDialog} onSubmit={saveUser} />}
    </>
  );
}
