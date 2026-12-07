import React, { useEffect, useState } from 'react';
import { Camera, Check, Loader2 } from 'lucide-react';
import { graphql } from '../lib/api';

const ME_QUERY = `query { me { id firstName lastName email phone role isSuperAdmin avatarUrl } }`;
const UPDATE_MUTATION = `mutation($input: UpdateProfileInput!) { updateProfile(input: $input) { id firstName lastName phone avatarUrl } }`;

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [picture, setPicture] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    graphql(ME_QUERY)
      .then(data => {
        const me = data?.me;
        if (me) {
          setProfile(me);
          setFirstName(me.firstName || '');
          setLastName(me.lastName || '');
          setPhone(me.phone || '');
          setPicture(me.avatarUrl || '');
        }
      })
      .catch(() => setError('Could not load profile.'))
      .finally(() => setLoading(false));
  }, []);

  const onPicture = e => {
    const file = e.target.files?.[0];
    if (!file?.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => setPicture(String(reader.result));
    reader.readAsDataURL(file);
  };

  const save = async () => {
    setSaving(true);
    setError('');
    try {
      await graphql(UPDATE_MUTATION, {
        input: { firstName, lastName, phone, avatarUrl: picture },
      });
      setNotice('Your profile has been updated.');
    } catch (err) {
      setError(err?.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="simple-page" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Loader2 size={20} className="spin" /> Loading profile…
      </div>
    );
  }

  return (
    <div className="simple-page">
      <p className="eyebrow">ACCOUNT</p>
      <h1>My profile</h1>

      {notice && (
        <div className="success-message">
          <Check size={17} />{notice}
        </div>
      )}
      {error && <p className="form-error">{error}</p>}

      <div className="panel profile-panel">
        <div className="profile-photo-wrap">
          <div className="large-avatar">
            {picture
              ? <img src={picture} alt="Profile" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
              : `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase() || 'AD'
            }
          </div>
          <label className="photo-button">
            <Camera size={15} />
            <input type="file" accept="image/*" onChange={onPicture} />
          </label>
        </div>

        <div>
          <h2>{`${firstName} ${lastName}`.trim() || 'Administrator'}</h2>
          <p>{profile?.isSuperAdmin ? 'Super Administrator' : 'Administrator'} · {profile?.email}</p>
        </div>

        <hr />

        <label>
          First name
          <input value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="First name" />
        </label>

        <label>
          Last name
          <input value={lastName} onChange={e => setLastName(e.target.value)} placeholder="Last name" />
        </label>

        <label>
          Email address
          <input value={profile?.email || ''} disabled style={{ opacity: 0.6 }} />
        </label>

        <label>
          Phone number
          <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+27 00 000 0000" />
        </label>

        <button className="primary-button" onClick={save} disabled={saving}>
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </div>
  );
}
