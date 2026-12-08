import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { FiTrash2, FiSearch, FiShield, FiUserX, FiUserCheck } from 'react-icons/fi';
import { adminUserApi } from '../../api/orderApi';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { PageLoader } from '../../components/common/Loader';
import { formatDate } from '../../utils/format';
import { useAuth } from '../../hooks/useAuth';

const Users = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await adminUserApi.getAll();
      setUsers(data.users);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleActive = async (u) => {
    try {
      const data = await adminUserApi.update(u._id, { isActive: !u.isActive });
      setUsers((prev) => prev.map((x) => (x._id === u._id ? data.user : x)));
      toast.success(`User ${data.user.isActive ? 'activated' : 'deactivated'}`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const toggleRole = async (u) => {
    try {
      const newRole = u.role === 'admin' ? 'customer' : 'admin';
      const data = await adminUserApi.update(u._id, { role: newRole });
      setUsers((prev) => prev.map((x) => (x._id === u._id ? data.user : x)));
      toast.success(`${data.user.name} is now ${newRole === 'admin' ? 'an admin' : 'a customer'}`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    try {
      await adminUserApi.remove(deleteTarget._id);
      toast.success('User deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const filtered = users.filter(
    (u) => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <PageLoader />;

  return (
    <div>
      <Helmet>
        <title>Manage Users — Habijabi Admin</title>
      </Helmet>

      <h1 className="text-2xl sm:text-3xl font-display font-semibold text-ink-50 mb-6">Users</h1>

      <div className="relative mb-5 max-w-sm">
        <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email…"
          className="input pl-11 text-sm"
        />
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink-700/60 text-ink-400 text-left">
              <th className="px-5 py-3 font-medium">Name</th>
              <th className="px-5 py-3 font-medium">Email</th>
              <th className="px-5 py-3 font-medium">Role</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium">Joined</th>
              <th className="px-5 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => (
              <tr key={u._id} className="border-b border-ink-800 last:border-0 hover:bg-ink-800/40">
                <td className="px-5 py-3 text-ink-100 font-medium">{u.name}</td>
                <td className="px-5 py-3 text-ink-400">{u.email}</td>
                <td className="px-5 py-3">
                  <span className={u.role === 'admin' ? 'badge-gold' : 'badge-neutral'}>{u.role}</span>
                </td>
                <td className="px-5 py-3">
                  {u.isActive ? (
                    <span className="badge bg-green-500/15 text-green-400 border border-green-500/25">Active</span>
                  ) : (
                    <span className="badge-red">Deactivated</span>
                  )}
                </td>
                <td className="px-5 py-3 text-ink-400">{formatDate(u.createdAt)}</td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-1 justify-end">
                    {u._id !== currentUser._id && (
                      <>
                        <button
                          onClick={() => toggleRole(u)}
                          title="Toggle admin role"
                          className="p-2 rounded-lg text-ink-400 hover:text-gold-300 hover:bg-ink-800"
                        >
                          <FiShield size={15} />
                        </button>
                        <button
                          onClick={() => toggleActive(u)}
                          title={u.isActive ? 'Deactivate' : 'Activate'}
                          className="p-2 rounded-lg text-ink-400 hover:text-gold-300 hover:bg-ink-800"
                        >
                          {u.isActive ? <FiUserX size={15} /> : <FiUserCheck size={15} />}
                        </button>
                        <button
                          onClick={() => setDeleteTarget(u)}
                          className="p-2 rounded-lg text-ink-400 hover:text-red-400 hover:bg-ink-800"
                        >
                          <FiTrash2 size={15} />
                        </button>
                      </>
                    )}
                    {u._id === currentUser._id && <span className="text-xs text-ink-500 px-2">You</span>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete this user?"
        description={`"${deleteTarget?.name}" will be permanently removed. This cannot be undone.`}
        confirmLabel="Delete"
      />
    </div>
  );
};

export default Users;
