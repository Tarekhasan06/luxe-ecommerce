import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { FiUser, FiMapPin, FiLock, FiPlus, FiEdit2, FiTrash2, FiStar } from 'react-icons/fi';
import { updateProfile, fetchMe } from '../store/slices/authSlice';
import { authApi } from '../api/authApi';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Modal from '../components/common/Modal';

const emptyAddress = {
  label: 'Home',
  fullName: '',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'Bangladesh',
  isDefault: false,
};

const TABS = [
  { key: 'info', label: 'Personal Info', icon: FiUser },
  { key: 'addresses', label: 'Addresses', icon: FiMapPin },
  { key: 'security', label: 'Security', icon: FiLock },
];

const Profile = () => {
  const [tab, setTab] = useState('info');
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);

  const [infoForm, setInfoForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [savingInfo, setSavingInfo] = useState(false);

  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [addressForm, setAddressForm] = useState(emptyAddress);
  const [savingAddress, setSavingAddress] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [changingPassword, setChangingPassword] = useState(false);

  const handleInfoSubmit = async (e) => {
    e.preventDefault();
    setSavingInfo(true);
    const result = await dispatch(updateProfile(infoForm));
    setSavingInfo(false);
    if (updateProfile.fulfilled.match(result)) {
      toast.success('Profile updated');
    } else {
      toast.error(result.payload || 'Update failed');
    }
  };

  const openAddAddress = () => {
    setEditingAddress(null);
    setAddressForm(emptyAddress);
    setAddressModalOpen(true);
  };

  const openEditAddress = (addr) => {
    setEditingAddress(addr);
    setAddressForm(addr);
    setAddressModalOpen(true);
  };

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    setSavingAddress(true);
    try {
      if (editingAddress) {
        await authApi.updateAddress(editingAddress._id, addressForm);
        toast.success('Address updated');
      } else {
        await authApi.addAddress(addressForm);
        toast.success('Address added');
      }
      await dispatch(fetchMe());
      setAddressModalOpen(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingAddress(false);
    }
  };

  const handleDeleteAddress = async () => {
    try {
      await authApi.deleteAddress(deleteTarget._id);
      await dispatch(fetchMe());
      toast.success('Address removed');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    setChangingPassword(true);
    try {
      await authApi.updatePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      toast.success('Password updated successfully');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <div className="container-page py-10">
      <Helmet>
        <title>My Profile — Habijabi</title>
      </Helmet>
      <h1 className="text-3xl sm:text-4xl font-display font-semibold text-ink-50 mb-8">My Account</h1>

      <div className="grid lg:grid-cols-4 gap-8">
        <aside className="lg:col-span-1">
          <div className="card p-3 flex lg:flex-col gap-1 overflow-x-auto">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  tab === t.key ? 'bg-gold-gradient text-ink-950' : 'text-ink-300 hover:bg-ink-800'
                }`}
              >
                <t.icon size={16} /> {t.label}
              </button>
            ))}
          </div>
        </aside>

        <div className="lg:col-span-3">
          {tab === 'info' && (
            <div className="card p-6 sm:p-8">
              <h3 className="font-display font-semibold text-lg text-ink-50 mb-6">Personal Information</h3>
              <form onSubmit={handleInfoSubmit} className="flex flex-col gap-4 max-w-md">
                <div>
                  <label className="label">Full name</label>
                  <input
                    value={infoForm.name}
                    onChange={(e) => setInfoForm({ ...infoForm, name: e.target.value })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Email address</label>
                  <input value={user?.email} disabled className="input opacity-60 cursor-not-allowed" />
                </div>
                <div>
                  <label className="label">Phone number</label>
                  <input
                    value={infoForm.phone}
                    onChange={(e) => setInfoForm({ ...infoForm, phone: e.target.value })}
                    className="input"
                    placeholder="+880 1XXXXXXXXX"
                  />
                </div>
                <button type="submit" disabled={savingInfo} className="btn-primary self-start mt-2">
                  {savingInfo ? 'Saving…' : 'Save Changes'}
                </button>
              </form>
            </div>
          )}

          {tab === 'addresses' && (
            <div className="card p-6 sm:p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-display font-semibold text-lg text-ink-50">Saved Addresses</h3>
                <button onClick={openAddAddress} className="btn-secondary btn-sm">
                  <FiPlus size={14} /> Add Address
                </button>
              </div>

              {!user?.addresses?.length ? (
                <p className="text-ink-400 text-sm">You haven't added any addresses yet.</p>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {user.addresses.map((addr) => (
                    <div key={addr._id} className="rounded-xl border border-ink-700 p-4 relative">
                      {addr.isDefault && (
                        <span className="badge-gold absolute top-3 right-3 text-[10px]">
                          <FiStar size={10} /> Default
                        </span>
                      )}
                      <p className="font-medium text-ink-50 text-sm">{addr.label}</p>
                      <p className="text-sm text-ink-300 mt-1">{addr.fullName} · {addr.phone}</p>
                      <p className="text-xs text-ink-400 mt-1">
                        {addr.addressLine1}, {addr.city}, {addr.country}
                      </p>
                      <div className="flex gap-3 mt-3">
                        <button onClick={() => openEditAddress(addr)} className="text-xs text-ink-300 hover:text-gold-300 flex items-center gap-1">
                          <FiEdit2 size={12} /> Edit
                        </button>
                        <button onClick={() => setDeleteTarget(addr)} className="text-xs text-ink-300 hover:text-red-400 flex items-center gap-1">
                          <FiTrash2 size={12} /> Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'security' && (
            <div className="card p-6 sm:p-8">
              <h3 className="font-display font-semibold text-lg text-ink-50 mb-6">Change Password</h3>
              <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-4 max-w-md">
                <div>
                  <label className="label">Current password</label>
                  <input
                    type="password"
                    required
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">New password</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Confirm new password</label>
                  <input
                    type="password"
                    required
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                    className="input"
                  />
                </div>
                <button type="submit" disabled={changingPassword} className="btn-primary self-start mt-2">
                  {changingPassword ? 'Updating…' : 'Update Password'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      <Modal
        open={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
        title={editingAddress ? 'Edit Address' : 'Add New Address'}
      >
        <form onSubmit={handleAddressSubmit} className="grid sm:grid-cols-2 gap-3">
          <input placeholder="Label (e.g. Home, Office)" className="input text-sm sm:col-span-2" value={addressForm.label} onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })} />
          <input required placeholder="Full name" className="input text-sm" value={addressForm.fullName} onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })} />
          <input required placeholder="Phone number" className="input text-sm" value={addressForm.phone} onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })} />
          <input required placeholder="Address line 1" className="input text-sm sm:col-span-2" value={addressForm.addressLine1} onChange={(e) => setAddressForm({ ...addressForm, addressLine1: e.target.value })} />
          <input placeholder="Address line 2 (optional)" className="input text-sm sm:col-span-2" value={addressForm.addressLine2} onChange={(e) => setAddressForm({ ...addressForm, addressLine2: e.target.value })} />
          <input required placeholder="City" className="input text-sm" value={addressForm.city} onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })} />
          <input placeholder="State/Division" className="input text-sm" value={addressForm.state} onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })} />
          <input required placeholder="Postal code" className="input text-sm" value={addressForm.postalCode} onChange={(e) => setAddressForm({ ...addressForm, postalCode: e.target.value })} />
          <input required placeholder="Country" className="input text-sm" value={addressForm.country} onChange={(e) => setAddressForm({ ...addressForm, country: e.target.value })} />
          <label className="flex items-center gap-2 text-sm text-ink-300 sm:col-span-2 mt-1">
            <input
              type="checkbox"
              checked={addressForm.isDefault || false}
              onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
              className="accent-gold-400"
            />
            Set as default address
          </label>
          <button type="submit" disabled={savingAddress} className="btn-primary sm:col-span-2 mt-2">
            {savingAddress ? 'Saving…' : editingAddress ? 'Save Changes' : 'Add Address'}
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteAddress}
        title="Remove this address?"
        description="This address will be permanently removed from your account."
        confirmLabel="Remove"
      />
    </div>
  );
};

export default Profile;
