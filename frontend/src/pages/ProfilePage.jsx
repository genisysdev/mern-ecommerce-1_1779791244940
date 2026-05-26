import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateProfile, logout } from '../redux/slices/authSlice';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const ProfilePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userInfo } = useSelector((s) => s.auth);
  const [form, setForm] = useState({
    name: userInfo?.name || '',
    phone: userInfo?.phone || '',
    street: userInfo?.address?.street || '',
    city: userInfo?.address?.city || '',
    state: userInfo?.address?.state || '',
    postalCode: userInfo?.address?.postalCode || '',
    country: userInfo?.address?.country || 'India',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { name, phone, ...addressFields } = form;
    const result = await dispatch(updateProfile({ name, phone, address: addressFields }));
    if (updateProfile.fulfilled.match(result)) toast.success('Profile updated');
    else toast.error('Update failed');
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  const inputStyle = { display: 'block', width: '100%', padding: '10px 14px', marginBottom: 12, border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, boxSizing: 'border-box' };

  return (
    <div style={{ maxWidth: 560, margin: '0 auto', padding: '32px 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700 }}>My Profile</h1>
        <button onClick={handleLogout} style={{ padding: '8px 18px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer' }}>
          Logout
        </button>
      </div>

      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 28 }}>
        <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 20 }}>{userInfo?.email}</p>
        <form onSubmit={handleSubmit}>
          <label style={{ fontSize: 13, fontWeight: 500, display: 'block', marginBottom: 4 }}>Full Name</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={inputStyle} />

          <label style={{ fontSize: 13, fontWeight: 500, display: 'block', marginBottom: 4 }}>Phone</label>
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} style={inputStyle} />

          <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, marginTop: 8 }}>Saved Address</p>
          {['street', 'city', 'state', 'postalCode', 'country'].map((field) => (
            <input key={field} placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
              value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })}
              style={inputStyle} />
          ))}
          <button type="submit" style={{ width: '100%', padding: 14, background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 15, cursor: 'pointer', marginTop: 8 }}>
            Save Changes
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
