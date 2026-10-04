"use client";

import { useRef, useState } from 'react';
import {
  FolderGit2,
  Cpu,
  GraduationCap,
  Award,
  Download,
  Upload,
  RotateCcw,
  ExternalLink,
  Database,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { isSupabaseConfigured } from '../../../lib/supabaseClient';

export default function OverviewTab({ content, onContentChange, onSelectTab, onResetToDefaults }) {
  const fileInputRef = useRef(null);
  const [importStatus, setImportStatus] = useState('');
  const isSb = isSupabaseConfigured();

  const activeProjects = (content.projects || []).filter((p) => !p.deleted).length;
  const activeSkills = (content.about?.skillBars || []).filter((s) => !s.deleted).length;
  const activeEdu = (content.about?.education || []).filter((e) => !e.deleted).length;
  const activeCerts = (content.about?.certifications || []).filter((c) => !c.deleted).length;
  const activeLinks = (content.contact?.links || []).filter((l) => !l.deleted).length;

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(content, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute('href', dataStr);
    dlAnchor.setAttribute('download', `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`);
    dlAnchor.click();
    dlAnchor.remove();
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (parsed && typeof parsed === 'object' && parsed.site) {
          onContentChange(parsed);
          setImportStatus('Backup loaded successfully! Click Save Changes to commit.');
          setTimeout(() => setImportStatus(''), 4000);
        } else {
          setImportStatus('Error: Invalid portfolio JSON structure.');
        }
      } catch (err) {
        setImportStatus('Error: Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="cms-tab-content animate-fade-in">
      <div className="cms-tab-header">
        <div>
          <h2 className="cms-tab-title">Portfolio Overview</h2>
          <p className="cms-tab-description">
            Live metrics, system connectivity, database synchronization, and data backups.
          </p>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="cms-metrics-grid">
        <div className="cms-metric-card glass" onClick={() => onSelectTab('projects')}>
          <div className="cms-metric-card__header">
            <span className="cms-metric-card__title">Projects</span>
            <FolderGit2 className="text-cyan" size={20} />
          </div>
          <div className="cms-metric-card__value">{activeProjects}</div>
          <div className="cms-metric-card__footer">
            <span>Manage showcase</span>
            <ArrowRight size={14} />
          </div>
        </div>

        <div className="cms-metric-card glass" onClick={() => onSelectTab('about')}>
          <div className="cms-metric-card__header">
            <span className="cms-metric-card__title">Skills</span>
            <Cpu className="text-purple" size={20} />
          </div>
          <div className="cms-metric-card__value">{activeSkills}</div>
          <div className="cms-metric-card__footer">
            <span>Configure bars</span>
            <ArrowRight size={14} />
          </div>
        </div>

        <div className="cms-metric-card glass" onClick={() => onSelectTab('about')}>
          <div className="cms-metric-card__header">
            <span className="cms-metric-card__title">Education</span>
            <GraduationCap className="text-green" size={20} />
          </div>
          <div className="cms-metric-card__value">{activeEdu}</div>
          <div className="cms-metric-card__footer">
            <span>Degrees & schools</span>
            <ArrowRight size={14} />
          </div>
        </div>

        <div className="cms-metric-card glass" onClick={() => onSelectTab('about')}>
          <div className="cms-metric-card__header">
            <span className="cms-metric-card__title">Certifications</span>
            <Award className="text-yellow" size={20} />
          </div>
          <div className="cms-metric-card__value">{activeCerts}</div>
          <div className="cms-metric-card__footer">
            <span>Badges & certs</span>
            <ArrowRight size={14} />
          </div>
        </div>
      </div>

      {/* System & Cloud Status */}
      <div className="cms-card glass">
        <div className="cms-card__header">
          <div>
            <h3 className="cms-card__title">Database & Cloud Storage Engine</h3>
            <p className="cms-card__subtitle">Supabase PostgreSQL 13-table schema & CDN asset storage</p>
          </div>
          <div className={`cms-badge ${isSb ? 'cms-badge--success' : 'cms-badge--warning'}`}>
            <ShieldCheck size={14} />
            <span>{isSb ? 'Supabase Active' : 'Local Fallback Mode'}</span>
          </div>
        </div>

        <div className="cms-overview-engine">
          <div className="cms-engine-info">
            <div className="cms-engine-item">
              <span className="cms-engine-label">Relational Database:</span>
              <span className="cms-engine-val">{isSb ? 'Supabase PostgreSQL (13 Tables)' : 'Local JSON (/data)'}</span>
            </div>
            <div className="cms-engine-item">
              <span className="cms-engine-label">Asset Storage:</span>
              <span className="cms-engine-val">{isSb ? 'Supabase Storage (portfolio-assets)' : 'Local (/public/Assets)'}</span>
            </div>
            <div className="cms-engine-item">
              <span className="cms-engine-label">Live Preview:</span>
              <span className="cms-engine-val">Active (Instant Zero-Latency postMessage)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Backup and Data Actions */}
      <div className="cms-card glass">
        <div className="cms-card__header">
          <div>
            <h3 className="cms-card__title">Backup & Content Migration</h3>
            <p className="cms-card__subtitle">Download your complete database content as JSON or restore from a snapshot</p>
          </div>
        </div>

        {importStatus && <div className="cms-alert-banner">{importStatus}</div>}

        <div className="cms-actions-row">
          <button type="button" className="cms-btn cms-btn--secondary" onClick={handleExportJson}>
            <Download size={16} />
            <span>Export Snapshot (.json)</span>
          </button>

          <button
            type="button"
            className="cms-btn cms-btn--secondary"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={16} />
            <span>Import Snapshot (.json)</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            style={{ display: 'none' }}
            onChange={handleImportJson}
          />

          <button
            type="button"
            className="cms-btn cms-btn--ghost cms-btn--danger"
            onClick={onResetToDefaults}
          >
            <RotateCcw size={16} />
            <span>Reset to Factory Defaults</span>
          </button>
        </div>
      </div>
    </div>
  );
}
