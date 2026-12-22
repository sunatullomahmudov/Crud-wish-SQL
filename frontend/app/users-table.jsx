export function Avatar({ user }) {
  if (user.image) {
    return <div className="size-9 overflow-hidden rounded-full bg-indigo-100">
      <img src={user.image} alt={user.name} className="size-full object-cover" />
    </div>;
  }
  const initials = user.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('');
  return <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-indigo-100 text-xs font-bold uppercase text-indigo-800">{initials}</span>;
}

export default function UsersTable({ users, busy, onAction, onToggle }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full whitespace-nowrap text-left text-sm">
        <thead className="border-y border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
          <tr>
            {['ID', 'Photo', 'Name', 'Email', 'Phone', 'Age', 'Department', 'Status', 'Actions'].map((label) => (
              <th key={label} scope="col" className="px-3 py-3">{label}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {users.map((user) => (
            <tr key={user.id} className="hover:bg-slate-50">
              <td className="px-3 py-3 text-slate-500">{user.id}</td>
              <td className="px-3 py-3"><Avatar user={user} /></td>
              <th scope="row" className="px-3 py-3 font-semibold">{user.name}</th>
              <td className="px-3 py-3">{user.email}</td>
              <td className="px-3 py-3">{user.phone || '—'}</td>
              <td className="px-3 py-3">{user.age ?? '—'}</td>
              <td className="px-3 py-3">{user.department_name || '—'}</td>
              <td className="px-3 py-3">
                <button type="button" role="switch" aria-label={`Active status for ${user.name}`}
                  aria-checked={user.status} disabled={busy} onClick={() => onToggle(user)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-50 ${user.status ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'}`}>
                  {user.status ? 'Active' : 'Inactive'}
                </button>
              </td>
              <td className="px-3 py-3">
                <div className="flex gap-1">
                  {['Info', 'Edit', 'Delete'].map((action) => (
                    <button key={action} type="button" className={`button ${action === 'Delete' ? 'text-rose-700' : ''}`}
                      aria-label={`${action} ${user.name}`} disabled={busy}
                      onClick={() => onAction(action, user)}>{action}</button>
                  ))}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
