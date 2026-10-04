"use client";

import {
  Save,
  RotateCcw,
  LogOut,
  Monitor,
  Tablet,
  Smartphone,
  Eye,
  EyeOff,
  Check,
  AlertTriangle,
  ExternalLink,
  Database,
} from 'lucide-react';
import { isSupabaseConfigured } from '../../lib/supabaseClient';

export default function CmsHeader({
  userEmail,
  saveStatus = 'idle', // 'idle' | 'saving' | 'saved' | 'error'
  errorMessage,
  hasUnsavedChanges = false,
  onSave,
  onDiscard,
  showPreview,
  onTogglePreview,
  previewDevice,
  onPreviewDeviceChange,
  onLogout,
  onClose,
}) {
  const isSb = isSupabaseConfigured();

  return (
    <header className="cms-header glass-strong">
      <div className="cms-header__left">
        <div className="cms-header__brand">
          <span className="cms-header__logo">JARVIS</span>
          <span className="cms-header__badge">CMS</span>
        </div>

        <div className="cms-header__status-pills">
          <div className={`cms-status-pill ${isSb ? 'cms-status-pill--active' : 'cms-status-pill--warning'}`}>
            <Database size={13} />
            <span>{isSb ? 'Supabase Connected' : 'Local Fallback'}</span>
          </div>

          {userEmail && (
            <div className="cms-status-pill cms-status-pill--user">
              <span className="cms-user-avatar">{userEmail.charAt(0).toUpperCase()}</span>
              <span className="cms-user-email">{userEmail}</span>
            </div>
          )}
        </div>
      </div>

      <div className="cms-header__center">
        {showPreview && (
          <div className="cms-device-switcher glass">
            <button
              type="button"
              className={`cms-device-btn ${previewDevice === 'landscape' ? 'is-active' : ''}`}
              onClick={() => onPreviewDeviceChange('landscape')}
              title="Desktop View (100%)"
            >
              <Monitor size={16} />
              <span>Desktop</span>
            </button>

            <button
              type="button"
              className={`cms-device-btn ${previewDevice === 'tablet' ? 'is-active' : ''}`}
              onClick={() => onPreviewDeviceChange('tablet')}
              title="Tablet View (768px)"
            >
              <Tablet size={16} />
              <span>Tablet</span>
            </button>

            <button
              type="button"
              className={`cms-device-btn ${previewDevice === 'portrait' ? 'is-active' : ''}`}
              onClick={() => onPreviewDeviceChange('portrait')}
              title="Mobile View (384px)"
            >
              <Smartphone size={16} />
              <span>Mobile</span>
            </button>
          </div>
        )}
      </div>

      <div className="cms-header__right">
        <button
          type="button"
          className={`cms-btn cms-btn--ghost ${showPreview ? 'is-active' : ''}`}
          onClick={onTogglePreview}
          title={showPreview ? 'Hide live preview pane' : 'Show live preview pane'}
        >
          {showPreview ? <EyeOff size={16} /> : <Eye size={16} />}
          <span>{showPreview ? 'Hide Preview' : 'Show Preview'}</span>
        </button>

        {hasUnsavedChanges && (
          <button
            type="button"
            className="cms-btn cms-btn--ghost cms-btn--danger"
            onClick={onDiscard}
            title="Discard unsaved changes"
          >
            <RotateCcw size={15} />
            <span>Discard</span>
          </button>
        )}

        <button
          type="button"
          className={`cms-btn cms-btn--primary ${saveStatus === 'saving' ? 'is-loading' : ''} ${
            saveStatus === 'saved' ? 'is-saved' : ''
          }`}
          onClick={onSave}
          disabled={saveStatus === 'saving'}
        >
          {saveStatus === 'saving' && <span className="cms-spinner cms-spinner--small" />}
          {saveStatus === 'saved' && <Check size={16} />}
          {saveStatus === 'error' && <AlertTriangle size={16} />}
          {saveStatus === 'idle' && <Save size={16} />}
          <span>
            {saveStatus === 'saving'
              ? 'Saving...'
              : saveStatus === 'saved'
              ? 'Saved to Cloud'
              : saveStatus === 'error'
              ? 'Retry Save'
              : 'Save Changes'}
          </span>
        </button>

        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="cms-icon-btn cms-icon-btn--border"
          title="Open live website in new tab"
        >
          <ExternalLink size={16} />
        </a>

        <button
          type="button"
          className="cms-icon-btn cms-icon-btn--border cms-icon-btn--danger"
          onClick={onLogout}
          title="Sign out of CMS"
        >
          <LogOut size={16} />
        </button>
      </div>
    </header>
  );
}
