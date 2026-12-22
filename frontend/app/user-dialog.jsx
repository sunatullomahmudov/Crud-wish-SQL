import { useEffect, useRef } from 'react';
import { Avatar } from './users-table';

const fields = [
  { key: 'name', label: 'Name', required: true, maxLength: 100 },
  { key: 'email', label: 'Email', type: 'email', required: true, maxLength: 255 },
  { key: 'phone', label: 'Phone', type: 'tel', maxLength: 30 },
  { key: 'age', label: 'Age', type: 'number', min: 0, max: 130 },
  { key: 'image', label: 'Photo URL', type: 'url', maxLength: 2048 },
];

export default function UserDialog({ mode, user, departments, busy, error, onClose, onSubmit }) {
  const dialog = useRef(null);
  useEffect(() => {
    dialog.current.showModal();
  }, []);

  function submit(event) {
    event.preventDefault();
    if (mode === 'Delete') {
      onSubmit();
      return;
    }
    const data = new FormData(event.currentTarget);
    onSubmit({
      name: data.get('name'),
      email: data.get('email'),
      phone: data.get('phone') || null,
      age: data.get('age') === '' ? null : Number(data.get('age')),
      image: data.get('image') || null,
      department_id: data.get('department_id') ? Number(data.get('department_id')) : null,
      status: data.has('status'),
    });
  }

  const title = { Add: 'Add user', Edit: 'Edit user', Info: 'User details', Delete: 'Delete user' }[mode];
  return (
    <dialog ref={dialog} aria-labelledby="dialog-title"
      onCancel={(event) => { event.preventDefault(); if (!busy) onClose(); }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-auto rounded-2xl bg-white p-6 shadow-xl backdrop:bg-slate-950/55">
      <h2 id="dialog-title" className="mb-4 text-xl font-bold">{title}</h2>
      {mode === 'Info' ? (
        <>
          <Avatar user={user} />
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            {[
              ['ID', user.id], ['Name', user.name], ['Email', user.email],
              ['Phone', user.phone], ['Age', user.age], ['Department', user.department_name],
              ['Status', user.status ? 'Active' : 'Inactive'],
              ['Created', new Date(user.created_at).toLocaleString()],
            ].map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="font-semibold">{label}</dt><dd className="break-all">{value ?? '—'}</dd>
              </div>
            ))}
          </dl>
          <button className="button mt-5" onClick={onClose}>Close</button>
        </>
      ) : (
        <form onSubmit={submit}>
          {mode === 'Delete' ? (
            <p className="text-sm">Delete {user.name} from the user list?</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {fields.map(({ key, label, type = 'text', ...rules }) => (
                <label key={key} className="grid gap-1 text-sm">
                  {label}
                  <input name={key} type={type} {...rules} defaultValue={user?.[key] ?? ''} className="field" />
                </label>
              ))}
              <label className="grid gap-1 text-sm">
                Department
                <select name="department_id" defaultValue={user?.department_id ?? ''} className="field">
                  <option value="">No department</option>
                  {departments.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                </select>
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="status" defaultChecked={user?.status ?? true} /> Active
              </label>
            </div>
          )}
          {error && <p role="alert" className="mt-4 text-sm text-rose-700">{error}</p>}
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" className="button" onClick={onClose} disabled={busy}>Cancel</button>
            <button type="submit" className={`button ${mode === 'Delete' ? 'danger' : 'primary'}`} disabled={busy}>
              {busy ? 'Saving…' : mode === 'Delete' ? 'Delete' : 'Save user'}
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
