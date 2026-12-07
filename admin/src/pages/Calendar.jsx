import React, { useState, useCallback } from 'react';
import { CalendarDays, Check, Clock, FileText, MapPin, Pencil, Plus, Tag, Trash2, X } from 'lucide-react';
import { graphql } from '../lib/api';
import { useAutoRefresh } from '../hooks/useAutoRefresh';

const FETCH_QUERY = `query { churchCalendar { id title description startDate endDate eventTime location category pdfUrl pdfName createdAt } }`;
const CREATE_MUTATION = `mutation($input: CalendarEntryInput!) { createCalendarEntry(input: $input) { id } }`;
const UPDATE_MUTATION = `mutation($id: ID!, $input: CalendarEntryInput!) { updateCalendarEntry(id: $id, input: $input) { id } }`;
const DELETE_MUTATION = `mutation($id: ID!) { deleteCalendarEntry(id: $id) }`;

const blank = {
  id: null, title: '', description: '', startDate: '', endDate: '',
  eventTime: '', location: '', category: '', pdfUrl: '', pdfName: '',
};

const MAX_PDF_BYTES = 4 * 1024 * 1024; // 4 MB

// Reads the selected PDF into a data URL (same storage convention as
// branch logos and event flyers).
const uploadPdf = (file, onDone, onError) => {
  if (!file) return;
  if (file.type !== 'application/pdf') { onError('Please choose a PDF file.'); return; }
  if (file.size > MAX_PDF_BYTES) { onError('The PDF is larger than 4 MB — please compress it first.'); return; }
  const reader = new FileReader();
  reader.onload = () => onDone(String(reader.result), file.name);
  reader.onerror = () => onError('Could not read the PDF file.');
  reader.readAsDataURL(file);
};

const CATEGORIES = ['Synod', 'Meeting', 'Conference', 'Holiday', 'Youth', 'Women', 'Other'];

const formatDate = (d) => (d ? new Date(d + 'T00:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '');

const entryRange = (e) => {
  if (!e.endDate || e.endDate === e.startDate) return formatDate(e.startDate);
  return `${formatDate(e.startDate)} – ${formatDate(e.endDate)}`;
};

export default function Calendar() {
  const [entries, setEntries] = useState([]);
  const [form, setForm] = useState(null); // null = closed, object = open
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');

  const fetchData = useCallback(async () => {
    const data = await graphql(FETCH_QUERY);
    setEntries(data?.churchCalendar || []);
  }, []);

  const { loading } = useAutoRefresh(fetchData);

  const save = async () => {
    if (!form.title.trim()) { setFormError('Title is required.'); return; }
    if (!form.startDate) { setFormError('Start date is required.'); return; }
    if (form.endDate && form.endDate < form.startDate) { setFormError('End date cannot be before the start date.'); return; }

    const input = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      startDate: form.startDate,
      endDate: form.endDate || null,
      eventTime: form.eventTime.trim() || null,
      location: form.location.trim() || null,
      category: form.category || null,
      pdfUrl: form.pdfUrl || null,
      pdfName: form.pdfName || null,
    };
    try {
      if (form.id) {
        await graphql(UPDATE_MUTATION, { id: form.id, input });
        setMessage('Calendar entry updated.');
      } else {
        await graphql(CREATE_MUTATION, { input });
        setMessage('Calendar entry added — it is now live on the public site.');
      }
      setForm(null);
      setFormError('');
      fetchData();
    } catch (e) {
      setFormError(e?.message || 'Failed to save the entry.');
    }
  };

  const remove = async (entry) => {
    if (!window.confirm(`Remove "${entry.title}" from the church calendar?`)) return;
    try {
      await graphql(DELETE_MUTATION, { id: entry.id });
      setMessage('Calendar entry removed.');
      fetchData();
    } catch (e) {
      setMessage(`Error: ${e?.message || 'Failed to delete the entry.'}`);
    }
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">CHURCH CALENDAR</p>
          <h1>Calendar</h1>
          <p>Add calendar dates every member can see on the public site. Changes appear there automatically.</p>
        </div>
        <button className="primary-button" onClick={() => { setForm({ ...blank }); setFormError(''); }}>
          <Plus size={17} /> Add calendar entry
        </button>
      </div>

      {message && (
        <div className="success-message">
          <Check size={17} /> {message}
          <button onClick={() => setMessage('')}><X size={16} /></button>
        </div>
      )}

      <section className="request-list">
        {loading ? (
          <div className="empty-state"><p>Loading calendar…</p></div>
        ) : entries.length ? (
          entries.map((e) => (
            <article className="request-card" key={e.id}>
              <div className="request-card-main">
                <div className="event-mark"><CalendarDays size={21} /></div>
                <div>
                  <div className="request-title">
                    <h2>{e.title}</h2>
                    {e.category && <span className="category-tag">{e.category}</span>}
                  </div>
                  {e.description && <p>{e.description}</p>}
                  <div className="request-meta">
                    <span><CalendarDays size={15} />{entryRange(e)}</span>
                    {e.eventTime && <span><Clock size={15} />{e.eventTime}</span>}
                    {e.location && <span><MapPin size={15} />{e.location}</span>}
                    {e.pdfUrl && <span><FileText size={15} />{e.pdfName || 'PDF'}</span>}
                  </div>
                </div>
              </div>
              <div className="request-actions">
                <button className="outline-button" onClick={() => {
                  setForm({
                    id: e.id, title: e.title, description: e.description || '',
                    startDate: (e.startDate || '').slice(0, 10),
                    endDate: (e.endDate || '').slice(0, 10),
                    eventTime: e.eventTime || '', location: e.location || '', category: e.category || '',
                    pdfUrl: e.pdfUrl || '', pdfName: e.pdfName || '',
                  });
                  setFormError('');
                }}><Pencil size={16} /> Edit</button>
                <button className="decline-button" onClick={() => remove(e)}><Trash2 size={16} /> Remove</button>
              </div>
            </article>
          ))
        ) : (
          <div className="empty-state">
            <CalendarDays size={28} />
            <h2>The calendar is empty</h2>
            <p>Add synod sittings, conferences, and important church dates so members can see them on the site.</p>
          </div>
        )}
      </section>

      {/* ── Add / edit modal ── */}
      {form && (
        <div className="modal-backdrop">
          <div className="app-modal">
            <button className="modal-x" onClick={() => setForm(null)}><X size={20} /></button>
            <div className="modal-icon"><CalendarDays size={21} /></div>
            <h2>{form.id ? 'Edit calendar entry' : 'Add calendar entry'}</h2>
            <p>This will be visible to everyone on the public Church Calendar page.</p>
            <div className="form-grid">
              <label className="full">Title
                <input value={form.title} onChange={(ev) => { setForm({ ...form, title: ev.target.value }); setFormError(''); }} placeholder="e.g. Synod Annual Conference" autoFocus />
              </label>
              <label className="full">Description
                <textarea value={form.description} onChange={(ev) => setForm({ ...form, description: ev.target.value })} placeholder="What is this event about?" />
              </label>
              <label>Start date
                <input type="date" value={form.startDate} onChange={(ev) => { setForm({ ...form, startDate: ev.target.value }); setFormError(''); }} />
              </label>
              <label>End date <span style={{ fontWeight: 400, color: '#999' }}>(optional)</span>
                <input type="date" value={form.endDate} onChange={(ev) => { setForm({ ...form, endDate: ev.target.value }); setFormError(''); }} />
              </label>
              <label>Time
                <input value={form.eventTime} onChange={(ev) => setForm({ ...form, eventTime: ev.target.value })} placeholder="e.g. 09:00" />
              </label>
              <label>Location
                <input value={form.location} onChange={(ev) => setForm({ ...form, location: ev.target.value })} placeholder="e.g. Welkom Conference Centre" />
              </label>
              <label>Category
                <select value={form.category} onChange={(ev) => setForm({ ...form, category: ev.target.value })}>
                  <option value="">— none —</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
              <label className="full">Programme / notice (PDF) <span style={{ fontWeight: 400, color: '#999' }}>(optional, max 4 MB)</span>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={(ev) => uploadPdf(
                    ev.target.files?.[0],
                    (url, name) => { setForm({ ...form, pdfUrl: url, pdfName: name }); setFormError(''); },
                    setFormError,
                  )}
                />
                {form.pdfUrl ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
                    <FileText size={16} />
                    <a href={form.pdfUrl} download={form.pdfName} style={{ color: '#a87c24' }}>{form.pdfName}</a>
                    <button
                      type="button"
                      className="outline-button"
                      style={{ marginLeft: 'auto' }}
                      onClick={() => setForm({ ...form, pdfUrl: '', pdfName: '' })}
                    >
                      <X size={14} /> Remove
                    </button>
                  </span>
                ) : (
                  <span style={{ fontSize: 11, color: '#999', display: 'block', marginTop: 4 }}>
                    Optional: attach the programme, agenda or notice PDF for this date.
                  </span>
                )}
              </label>
            </div>
            {formError && <p className="form-error">{formError}</p>}
            <div className="modal-actions">
              <button className="outline-button" onClick={() => setForm(null)}>Cancel</button>
              <button className="primary-button" onClick={save}><Tag size={16} /> {form.id ? 'Save changes' : 'Add to calendar'}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
