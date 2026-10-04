"use client";

import { Plus, Trash2, Mail, Key } from 'lucide-react';
import { CONTACT_ICON_OPTIONS } from '../../../data/portfolioContent';

export default function ContactTab({ content, onUpdate }) {
  const contact = content.contact || {};
  const emailjs = contact.emailjs || {};
  const links = (contact.links || []).filter((l) => !l.deleted);

  const updateContactField = (field, val) => {
    onUpdate((draft) => {
      if (!draft.contact) draft.contact = {};
      draft.contact[field] = val;
    });
  };

  const updateEmailJsField = (field, val) => {
    onUpdate((draft) => {
      if (!draft.contact) draft.contact = {};
      if (!draft.contact.emailjs) draft.contact.emailjs = {};
      draft.contact.emailjs[field] = val;
    });
  };

  const addContactLink = () => {
    onUpdate((draft) => {
      if (!draft.contact.links) draft.contact.links = [];
      draft.contact.links.push({
        id: `contact-${Date.now()}`,
        iconKey: 'mail',
        title: 'New Method',
        text: 'contact@example.com',
        href: 'mailto:contact@example.com',
        deleted: false,
      });
    });
  };

  const updateContactLink = (linkId, field, val) => {
    onUpdate((draft) => {
      const link = draft.contact.links.find((l) => l.id === linkId);
      if (link) link[field] = val;
    });
  };

  const softDeleteContactLink = (linkId) => {
    onUpdate((draft) => {
      const link = draft.contact.links.find((l) => l.id === linkId);
      if (link) link.deleted = true;
    });
  };

  return (
    <div className="cms-tab-content animate-fade-in">
      <div className="cms-tab-header">
        <div>
          <h2 className="cms-tab-title">Contact & Communication</h2>
          <p className="cms-tab-description">
            Manage contact channels, direct social handles, and configure your EmailJS contact form keys.
          </p>
        </div>
      </div>

      {/* Headings */}
      <div className="cms-card glass">
        <div className="cms-card__header">
          <h3 className="cms-card__title">Contact Header Copy</h3>
        </div>

        <div className="cms-grid-2">
          <label className="cms-field">
            <span className="cms-field__label">Eyebrow Tag</span>
            <input
              type="text"
              className="cms-input"
              value={contact.eyebrow || ''}
              onChange={(e) => updateContactField('eyebrow', e.target.value)}
              placeholder="Let's talk"
            />
          </label>
          <label className="cms-field">
            <span className="cms-field__label">Section Heading</span>
            <input
              type="text"
              className="cms-input"
              value={contact.title || ''}
              onChange={(e) => updateContactField('title', e.target.value)}
              placeholder="Get In Touch"
            />
          </label>
        </div>

        <label className="cms-field" style={{ marginTop: '1rem' }}>
          <span className="cms-field__label">Subtitle / Prompt</span>
          <textarea
            className="cms-input cms-textarea"
            rows={2}
            value={contact.subtitle || ''}
            onChange={(e) => updateContactField('subtitle', e.target.value)}
            placeholder="Have a project in mind or looking for a collaborator? Send a message and I’ll reply soon."
          />
        </label>
      </div>

      {/* EmailJS Credentials */}
      <div className="cms-card glass">
        <div className="cms-card__header">
          <div>
            <h3 className="cms-card__title">EmailJS Integration</h3>
            <p className="cms-card__subtitle">Configures the functional email delivery form on your contact section</p>
          </div>
          <Key size={18} className="text-cyan" />
        </div>

        <div className="cms-grid-3">
          <label className="cms-field">
            <span className="cms-field__label">Service ID</span>
            <input
              type="text"
              className="cms-input"
              value={emailjs.serviceId || ''}
              onChange={(e) => updateEmailJsField('serviceId', e.target.value)}
              placeholder="service_xxxxxxx"
            />
          </label>

          <label className="cms-field">
            <span className="cms-field__label">Template ID</span>
            <input
              type="text"
              className="cms-input"
              value={emailjs.templateId || ''}
              onChange={(e) => updateEmailJsField('templateId', e.target.value)}
              placeholder="template_xxxxxxx"
            />
          </label>

          <label className="cms-field">
            <span className="cms-field__label">Public Key</span>
            <input
              type="text"
              className="cms-input"
              value={emailjs.publicKey || ''}
              onChange={(e) => updateEmailJsField('publicKey', e.target.value)}
              placeholder="public_key_xxxx"
            />
          </label>
        </div>
      </div>

      {/* Contact Cards */}
      <div className="cms-card glass">
        <div className="cms-card__header">
          <div>
            <h3 className="cms-card__title">Direct Contact Methods</h3>
            <p className="cms-card__subtitle">Email, phone, location, and social profile links</p>
          </div>
          <button type="button" className="cms-btn cms-btn--secondary" onClick={addContactLink}>
            <Plus size={15} />
            <span>Add Channel</span>
          </button>
        </div>

        <div className="cms-item-list">
          {links.map((link) => (
            <div key={link.id} className="cms-item-row cms-item-row--contact glass">
              <div style={{ flex: 1 }}>
                <span className="cms-field__label">Channel Icon</span>
                <select
                  className="cms-input"
                  value={link.iconKey || 'mail'}
                  onChange={(e) => updateContactLink(link.id, 'iconKey', e.target.value)}
                >
                  {CONTACT_ICON_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ flex: 1.5 }}>
                <span className="cms-field__label">Card Title</span>
                <input
                  type="text"
                  className="cms-input"
                  value={link.title}
                  onChange={(e) => updateContactLink(link.id, 'title', e.target.value)}
                  placeholder="e.g. Email Me"
                />
              </div>

              <div style={{ flex: 2 }}>
                <span className="cms-field__label">Display Label</span>
                <input
                  type="text"
                  className="cms-input"
                  value={link.text}
                  onChange={(e) => updateContactLink(link.id, 'text', e.target.value)}
                  placeholder="e.g. you@example.com"
                />
              </div>

              <div style={{ flex: 2 }}>
                <span className="cms-field__label">Action Target (URL / mailto / tel)</span>
                <input
                  type="text"
                  className="cms-input"
                  value={link.href}
                  onChange={(e) => updateContactLink(link.id, 'href', e.target.value)}
                  placeholder="mailto:... or tel:..."
                />
              </div>

              <button
                type="button"
                className="cms-icon-btn cms-icon-btn--danger"
                onClick={() => softDeleteContactLink(link.id)}
                title="Send to Trash Bin"
                style={{ alignSelf: 'flex-end', marginBottom: '4px' }}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
