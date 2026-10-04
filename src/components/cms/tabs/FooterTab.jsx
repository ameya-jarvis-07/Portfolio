"use client";

import { Plus, Trash2 } from 'lucide-react';
import { CONTACT_ICON_OPTIONS } from '../../../data/portfolioContent';

export default function FooterTab({ content, onUpdate }) {
  const footer = content.footer || {};
  const quickLinks = (footer.quickLinks || []).filter((l) => !l.deleted);
  const socialLinks = (footer.socialLinks || []).filter((s) => !s.deleted);

  const updateFooterField = (field, val) => {
    onUpdate((draft) => {
      if (!draft.footer) draft.footer = {};
      draft.footer[field] = val;
    });
  };

  // Quick Links
  const addQuickLink = () => {
    onUpdate((draft) => {
      if (!draft.footer.quickLinks) draft.footer.quickLinks = [];
      draft.footer.quickLinks.push({
        id: `footer-quick-${Date.now()}`,
        label: 'New Link',
        href: '#home',
        deleted: false,
      });
    });
  };

  const updateQuickLink = (linkId, field, val) => {
    onUpdate((draft) => {
      const link = draft.footer.quickLinks.find((l) => l.id === linkId);
      if (link) link[field] = val;
    });
  };

  const softDeleteQuickLink = (linkId) => {
    onUpdate((draft) => {
      const link = draft.footer.quickLinks.find((l) => l.id === linkId);
      if (link) link.deleted = true;
    });
  };

  // Social Links
  const addSocialLink = () => {
    onUpdate((draft) => {
      if (!draft.footer.socialLinks) draft.footer.socialLinks = [];
      draft.footer.socialLinks.push({
        id: `footer-social-${Date.now()}`,
        iconKey: 'github',
        label: 'Platform',
        href: 'https://example.com',
        deleted: false,
      });
    });
  };

  const updateSocialLink = (linkId, field, val) => {
    onUpdate((draft) => {
      const link = draft.footer.socialLinks.find((l) => l.id === linkId);
      if (link) link[field] = val;
    });
  };

  const softDeleteSocialLink = (linkId) => {
    onUpdate((draft) => {
      const link = draft.footer.socialLinks.find((l) => l.id === linkId);
      if (link) link.deleted = true;
    });
  };

  return (
    <div className="cms-tab-content animate-fade-in">
      <div className="cms-tab-header">
        <div>
          <h2 className="cms-tab-title">Footer & Socials</h2>
          <p className="cms-tab-description">
            Customize bottom navigation links, copyright attribution, and social channel shortcuts.
          </p>
        </div>
      </div>

      {/* Footer Branding */}
      <div className="cms-card glass">
        <div className="cms-card__header">
          <h3 className="cms-card__title">Footer Metadata</h3>
        </div>

        <div className="cms-grid-3">
          <label className="cms-field">
            <span className="cms-field__label">Brand Logo</span>
            <input
              type="text"
              className="cms-input"
              value={footer.brand || ''}
              onChange={(e) => updateFooterField('brand', e.target.value)}
              placeholder="JARVIS"
            />
          </label>
          <label className="cms-field">
            <span className="cms-field__label">Attribution Name</span>
            <input
              type="text"
              className="cms-input"
              value={footer.name || ''}
              onChange={(e) => updateFooterField('name', e.target.value)}
              placeholder="Ameya Ramteke"
            />
          </label>
          <label className="cms-field">
            <span className="cms-field__label">Tagline</span>
            <input
              type="text"
              className="cms-input"
              value={footer.tagline || ''}
              onChange={(e) => updateFooterField('tagline', e.target.value)}
              placeholder="AI · Data · Web"
            />
          </label>
        </div>
      </div>

      {/* Quick Navigation Links */}
      <div className="cms-card glass">
        <div className="cms-card__header">
          <div>
            <h3 className="cms-card__title">Quick Navigation Links</h3>
            <p className="cms-card__subtitle">Smooth scroll anchors for site sections</p>
          </div>
          <button type="button" className="cms-btn cms-btn--secondary" onClick={addQuickLink}>
            <Plus size={15} />
            <span>Add Navigation Link</span>
          </button>
        </div>

        <div className="cms-item-list">
          {quickLinks.map((link) => (
            <div key={link.id} className="cms-item-row glass">
              <div style={{ flex: 1 }}>
                <span className="cms-field__label">Display Label</span>
                <input
                  type="text"
                  className="cms-input"
                  value={link.label}
                  onChange={(e) => updateQuickLink(link.id, 'label', e.target.value)}
                />
              </div>

              <div style={{ flex: 2 }}>
                <span className="cms-field__label">Target Anchor / URL</span>
                <input
                  type="text"
                  className="cms-input"
                  value={link.href}
                  onChange={(e) => updateQuickLink(link.id, 'href', e.target.value)}
                  placeholder="#home or /Assets/Resume.pdf"
                />
              </div>

              <button
                type="button"
                className="cms-icon-btn cms-icon-btn--danger"
                onClick={() => softDeleteQuickLink(link.id)}
                title="Send to Trash Bin"
                style={{ alignSelf: 'flex-end', marginBottom: '4px' }}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Social Links */}
      <div className="cms-card glass">
        <div className="cms-card__header">
          <div>
            <h3 className="cms-card__title">Footer Social Links</h3>
            <p className="cms-card__subtitle">Outbound profile icons</p>
          </div>
          <button type="button" className="cms-btn cms-btn--secondary" onClick={addSocialLink}>
            <Plus size={15} />
            <span>Add Social Link</span>
          </button>
        </div>

        <div className="cms-item-list">
          {socialLinks.map((link) => (
            <div key={link.id} className="cms-item-row glass">
              <div style={{ flex: 1 }}>
                <span className="cms-field__label">Platform Icon</span>
                <select
                  className="cms-input"
                  value={link.iconKey || 'github'}
                  onChange={(e) => updateSocialLink(link.id, 'iconKey', e.target.value)}
                >
                  {CONTACT_ICON_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ flex: 1.5 }}>
                <span className="cms-field__label">Platform Label</span>
                <input
                  type="text"
                  className="cms-input"
                  value={link.label}
                  onChange={(e) => updateSocialLink(link.id, 'label', e.target.value)}
                />
              </div>

              <div style={{ flex: 2.5 }}>
                <span className="cms-field__label">Profile Link (URL)</span>
                <input
                  type="text"
                  className="cms-input"
                  value={link.href}
                  onChange={(e) => updateSocialLink(link.id, 'href', e.target.value)}
                  placeholder="https://..."
                />
              </div>

              <button
                type="button"
                className="cms-icon-btn cms-icon-btn--danger"
                onClick={() => softDeleteSocialLink(link.id)}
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
