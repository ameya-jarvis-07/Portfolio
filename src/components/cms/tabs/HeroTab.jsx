"use client";

import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import CmsAssetUploader from '../CmsAssetUploader';

export default function HeroTab({ content, onUpdate }) {
  const site = content.site || {};
  const hero = content.hero || {};
  const buttons = hero.buttons || {};
  const highlights = hero.highlights || [];
  const stats = hero.stats || [];

  const updateSiteField = (field, val) => {
    onUpdate((draft) => {
      if (!draft.site) draft.site = {};
      draft.site[field] = val;
    });
  };

  const updateHeroField = (field, val) => {
    onUpdate((draft) => {
      if (!draft.hero) draft.hero = {};
      draft.hero[field] = val;
    });
  };

  const updateButtonField = (field, val) => {
    onUpdate((draft) => {
      if (!draft.hero) draft.hero = {};
      if (!draft.hero.buttons) draft.hero.buttons = {};
      draft.hero.buttons[field] = val;
    });
  };

  // Highlights helpers
  const addHighlight = () => {
    onUpdate((draft) => {
      if (!draft.hero.highlights) draft.hero.highlights = [];
      draft.hero.highlights.push('New highlight feature');
    });
  };

  const updateHighlight = (idx, val) => {
    onUpdate((draft) => {
      draft.hero.highlights[idx] = val;
    });
  };

  const removeHighlight = (idx) => {
    onUpdate((draft) => {
      draft.hero.highlights.splice(idx, 1);
    });
  };

  // Stats helpers
  const addStat = () => {
    onUpdate((draft) => {
      if (!draft.hero.stats) draft.hero.stats = [];
      draft.hero.stats.push({
        id: `stat-${Date.now()}`,
        value: '10+',
        label: 'Metric Label',
      });
    });
  };

  const updateStat = (idx, field, val) => {
    onUpdate((draft) => {
      draft.hero.stats[idx][field] = val;
    });
  };

  const removeStat = (idx) => {
    onUpdate((draft) => {
      draft.hero.stats.splice(idx, 1);
    });
  };

  return (
    <div className="cms-tab-content animate-fade-in">
      <div className="cms-tab-header">
        <div>
          <h2 className="cms-tab-title">Hero Section & Branding</h2>
          <p className="cms-tab-description">
            Configure your brand identity, hero banner copy, avatar photo, resume document, and highlight counters.
          </p>
        </div>
      </div>

      {/* Global Site Branding */}
      <div className="cms-card glass">
        <div className="cms-card__header">
          <h3 className="cms-card__title">Global Brand Identity</h3>
        </div>
        <div className="cms-grid-3">
          <label className="cms-field">
            <span className="cms-field__label">Brand / Monogram</span>
            <input
              type="text"
              className="cms-input"
              value={site.brand || ''}
              onChange={(e) => updateSiteField('brand', e.target.value)}
              placeholder="JARVIS"
            />
          </label>
          <label className="cms-field">
            <span className="cms-field__label">Full Legal / Owner Name</span>
            <input
              type="text"
              className="cms-input"
              value={site.ownerName || ''}
              onChange={(e) => updateSiteField('ownerName', e.target.value)}
              placeholder="Ameya Ramteke"
            />
          </label>
          <label className="cms-field">
            <span className="cms-field__label">Primary Role</span>
            <input
              type="text"
              className="cms-input"
              value={site.role || ''}
              onChange={(e) => updateSiteField('role', e.target.value)}
              placeholder="AI · Data · Web"
            />
          </label>
        </div>
      </div>

      {/* Hero Media Assets */}
      <div className="cms-card glass">
        <div className="cms-card__header">
          <h3 className="cms-card__title">Hero Media & Assets</h3>
          <span className="cms-badge cms-badge--info">Supabase Storage CDN</span>
        </div>
        <div className="cms-grid-2">
          <CmsAssetUploader
            label="Hero Profile Photo"
            value={hero.image || ''}
            onChange={(url) => updateHeroField('image', url)}
            folder="hero"
            accept="image/*"
            fileType="image"
            hint="Square or portrait photo (WEBP, PNG, JPG). Uploads directly to Supabase CDN."
          />

          <CmsAssetUploader
            label="Resume Document (PDF)"
            value={hero.resumeUrl || ''}
            onChange={(url) => {
              updateHeroField('resumeUrl', url);
              // Also update footer resume link
              onUpdate((draft) => {
                if (draft.footer?.quickLinks) {
                  const r = draft.footer.quickLinks.find((l) => l.id === 'footer-resume');
                  if (r) r.href = url;
                }
              });
            }}
            folder="documents"
            accept=".pdf,application/pdf"
            fileType="pdf"
            hint="Latest resume PDF. Linked to 'Download Resume' buttons automatically."
          />
        </div>
      </div>

      {/* Hero Copy */}
      <div className="cms-card glass">
        <div className="cms-card__header">
          <h3 className="cms-card__title">Headlines & Copy</h3>
        </div>
        <div className="cms-grid-2">
          <label className="cms-field">
            <span className="cms-field__label">Eyebrow Tag</span>
            <input
              type="text"
              className="cms-input"
              value={hero.eyebrow || ''}
              onChange={(e) => updateHeroField('eyebrow', e.target.value)}
              placeholder="AI & Data Science"
            />
          </label>
          <label className="cms-field">
            <span className="cms-field__label">Hero Title / Specialization</span>
            <input
              type="text"
              className="cms-input"
              value={hero.title || ''}
              onChange={(e) => updateHeroField('title', e.target.value)}
              placeholder="AI & DS Engineer"
            />
          </label>
        </div>

        <label className="cms-field" style={{ marginTop: '1rem' }}>
          <span className="cms-field__label">Hero Subtitle / Value Proposition</span>
          <textarea
            className="cms-input cms-textarea"
            rows={3}
            value={hero.subtitle || ''}
            onChange={(e) => updateHeroField('subtitle', e.target.value)}
            placeholder="Building intelligent solutions with Python, Machine Learning, and Cloud Architecture."
          />
        </label>

        <div className="cms-grid-2" style={{ marginTop: '1rem' }}>
          <label className="cms-field">
            <span className="cms-field__label">Primary Button Label</span>
            <input
              type="text"
              className="cms-input"
              value={buttons.primaryLabel || ''}
              onChange={(e) => updateButtonField('primaryLabel', e.target.value)}
              placeholder="View Projects"
            />
          </label>
          <label className="cms-field">
            <span className="cms-field__label">Secondary Button Label</span>
            <input
              type="text"
              className="cms-input"
              value={buttons.secondaryLabel || ''}
              onChange={(e) => updateButtonField('secondaryLabel', e.target.value)}
              placeholder="Download Resume"
            />
          </label>
        </div>
      </div>

      {/* Highlights & Feature Bullets */}
      <div className="cms-card glass">
        <div className="cms-card__header">
          <div>
            <h3 className="cms-card__title">Feature Highlights</h3>
            <p className="cms-card__subtitle">Bullet tags featured on the hero banner</p>
          </div>
          <button type="button" className="cms-btn cms-btn--secondary" onClick={addHighlight}>
            <Plus size={15} />
            <span>Add Highlight</span>
          </button>
        </div>

        <div className="cms-item-list">
          {highlights.map((h, idx) => (
            <div key={idx} className="cms-item-row glass">
              <input
                type="text"
                className="cms-input"
                value={h}
                onChange={(e) => updateHighlight(idx, e.target.value)}
              />
              <button
                type="button"
                className="cms-icon-btn cms-icon-btn--danger"
                onClick={() => removeHighlight(idx)}
                title="Remove highlight"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Stats Counters */}
      <div className="cms-card glass">
        <div className="cms-card__header">
          <div>
            <h3 className="cms-card__title">Hero Stat Counters</h3>
            <p className="cms-card__subtitle">Metric callouts displayed prominently in the hero section</p>
          </div>
          <button type="button" className="cms-btn cms-btn--secondary" onClick={addStat}>
            <Plus size={15} />
            <span>Add Metric</span>
          </button>
        </div>

        <div className="cms-item-list">
          {stats.map((s, idx) => (
            <div key={s.id || idx} className="cms-item-row cms-item-row--stat glass">
              <div className="cms-stat-field">
                <span className="cms-field__label">Counter Value</span>
                <input
                  type="text"
                  className="cms-input"
                  value={s.value}
                  onChange={(e) => updateStat(idx, 'value', e.target.value)}
                  placeholder="e.g. 4+ or 99%"
                />
              </div>
              <div className="cms-stat-field" style={{ flex: 2 }}>
                <span className="cms-field__label">Counter Label</span>
                <input
                  type="text"
                  className="cms-input"
                  value={s.label}
                  onChange={(e) => updateStat(idx, 'label', e.target.value)}
                  placeholder="e.g. Major Projects"
                />
              </div>
              <button
                type="button"
                className="cms-icon-btn cms-icon-btn--danger"
                onClick={() => removeStat(idx)}
                title="Delete stat"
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
