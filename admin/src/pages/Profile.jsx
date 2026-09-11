import React, { useState } from 'react';
import { Camera, Check } from 'lucide-react';

export default function Profile() {
  const [picture, setPicture] = useState(() => window.localStorage.getItem('admin-profile-picture') || '');
  const [notice, setNotice] = useState('');
  const onPicture = event => { const file = event.target.files?.[0]; if (!file || !file.type.startsWith('image/')) return; const reader = new FileReader(); reader.onload = () => setPicture(String(reader.result)); reader.readAsDataURL(file); };
  const save = () => { if (!picture) return; window.localStorage.setItem('admin-profile-picture', picture); setNotice('Your profile has been updated.'); };
  return <div className="simple-page"><p className="eyebrow">ACCOUNT</p><h1>My profile</h1>{notice && <div className="success-message"><Check size={17}/>{notice}</div>}<div className="panel profile-panel"><div className="profile-photo-wrap"><div className="large-avatar">{picture ? <img src={picture} alt="Admin profile"/> : 'AM'}</div><label className="photo-button"><Camera size={15}/><input type="file" accept="image/*" onChange={onPicture}/></label></div><div><h2>Admin Mokoena</h2><p>System administrator · admin@brcsa.org.za</p></div><hr/><label>Profile picture <span className="required">Required</span><input type="file" accept="image/*" onChange={onPicture} required/></label><label>Full name<input defaultValue="Admin Mokoena"/></label><label>Email address<input defaultValue="admin@brcsa.org.za"/></label><button className="primary-button" onClick={save} disabled={!picture}>Save changes</button></div></div>;
}
