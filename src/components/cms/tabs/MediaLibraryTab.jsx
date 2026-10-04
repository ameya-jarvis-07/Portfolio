"use client";

import { useEffect, useState } from 'react';
import {
  Image as ImageIcon,
  FileText,
  Copy,
  CheckCircle,
  Trash2,
  ExternalLink,
  RotateCw,
  UploadCloud,
  AlertCircle,
  Database,
} from 'lucide-react';
import { listSupabaseAssets, deleteSupabaseAsset, uploadAssetToSupabase, isSupabaseConfigured } from '../../../lib/supabaseClient';

export default function MediaLibraryTab() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [copiedPath, setCopiedPath] = useState('');
  const isSb = isSupabaseConfigured();

  const loadAssets = async () => {
    if (!isSb) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const items = await listSupabaseAssets('');
      setAssets(items || []);
    } catch (err) {
      setError(err.message || 'Failed to list assets from Supabase Storage.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssets();
  }, []);

  const handleUploadFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');
    try {
      const cleanFileName = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-');
      const targetPath = `uploads/${Date.now()}-${cleanFileName}`;
      const { publicUrl, error: uploadErr } = await uploadAssetToSupabase(file, targetPath);

      if (uploadErr) throw uploadErr;
      await loadAssets();
    } catch (err) {
      setError(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (assetPath) => {
    if (!window.confirm(`Permanently delete "${assetPath}" from Supabase Storage?`)) return;

    try {
      await deleteSupabaseAsset(assetPath);
      setAssets((prev) => prev.filter((a) => a.path !== assetPath));
    } catch (err) {
      alert('Delete failed: ' + err.message);
    }
  };

  const handleCopy = (url, path) => {
    navigator.clipboard.writeText(url);
    setCopiedPath(path);
    setTimeout(() => setCopiedPath(''), 2000);
  };

  return (
    <div className="cms-tab-content animate-fade-in">
      <div className="cms-tab-header">
        <div>
          <h2 className="cms-tab-title">Media & Cloud Storage Library</h2>
          <p className="cms-tab-description">
            Assets hosted in your Supabase Storage bucket (<code>portfolio-assets</code>). Direct CDN delivery with global caching.
          </p>
        </div>

        <div className="cms-actions-row">
          <button type="button" className="cms-btn cms-btn--secondary" onClick={loadAssets} disabled={loading}>
            <RotateCw size={15} className={loading ? 'cms-spinner' : ''} />
            <span>Refresh</span>
          </button>

          <label className="cms-btn cms-btn--primary">
            <UploadCloud size={16} />
            <span>{uploading ? 'Uploading...' : 'Upload Media'}</span>
            <input
              type="file"
              style={{ display: 'none' }}
              onChange={handleUploadFile}
              disabled={uploading}
            />
          </label>
        </div>
      </div>

      {!isSb && (
        <div className="cms-alert-banner">
          Supabase is not configured yet. Configure <code>NEXT_PUBLIC_SUPABASE_URL</code> to manage media files in the cloud.
        </div>
      )}

      {error && (
        <div className="cms-uploader__error" style={{ marginBottom: '1rem' }}>
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="cms-empty-state glass">
          <div className="cms-spinner" style={{ marginBottom: '1rem' }} />
          <p>Querying Supabase Storage bucket...</p>
        </div>
      ) : assets.length === 0 ? (
        <div className="cms-empty-state glass">
          <ImageIcon size={36} className="text-muted" style={{ marginBottom: '0.8rem' }} />
          <p>No media files found in <code>portfolio-assets</code> bucket.</p>
          <p className="cms-field__hint">Upload images or PDFs using the button above or from the Hero/Projects tabs.</p>
        </div>
      ) : (
        <div className="cms-media-grid">
          {assets.map((asset) => {
            const isPdf = asset.name.toLowerCase().endsWith('.pdf');
            const isCopied = copiedPath === asset.path;

            return (
              <div key={asset.path} className="cms-media-card glass">
                <div className="cms-media-card__preview">
                  {isPdf ? (
                    <div className="cms-media-card__pdf">
                      <FileText size={40} className="text-cyan" />
                      <span>PDF</span>
                    </div>
                  ) : (
                    <img
                      src={asset.publicUrl}
                      alt={asset.name}
                      className="cms-media-card__image"
                      loading="lazy"
                    />
                  )}
                </div>

                <div className="cms-media-card__details">
                  <span className="cms-media-card__name" title={asset.name}>
                    {asset.name}
                  </span>
                  {asset.metadata?.size && (
                    <span className="cms-media-card__size">
                      {(asset.metadata.size / 1024).toFixed(1)} KB
                    </span>
                  )}
                </div>

                <div className="cms-media-card__actions">
                  <button
                    type="button"
                    className="cms-icon-btn"
                    onClick={() => handleCopy(asset.publicUrl, asset.path)}
                    title="Copy public URL"
                  >
                    {isCopied ? <CheckCircle size={15} className="text-green" /> : <Copy size={15} />}
                    <span>{isCopied ? 'Copied' : 'Copy'}</span>
                  </button>

                  <a
                    href={asset.publicUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="cms-icon-btn"
                    title="Open asset"
                  >
                    <ExternalLink size={15} />
                  </a>

                  <button
                    type="button"
                    className="cms-icon-btn cms-icon-btn--danger"
                    onClick={() => handleDelete(asset.path)}
                    title="Delete permanently"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
