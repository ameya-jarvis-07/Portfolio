"use client";

import { useState, useRef } from 'react';
import { UploadCloud, CheckCircle, AlertCircle, X, FileText, Image as ImageIcon, Copy, ExternalLink } from 'lucide-react';
import { uploadAssetToSupabase, isSupabaseConfigured } from '../../lib/supabaseClient';

export default function CmsAssetUploader({
  label,
  value,
  onChange,
  folder = 'uploads',
  accept = 'image/*',
  fileType = 'image', // 'image' | 'pdf' | 'any'
  hint,
}) {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [showManualInput, setShowManualInput] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const handleUpload = async (file) => {
    if (!file) return;
    setError('');
    setUploading(true);
    setUploadProgress(20);

    try {
      if (!isSupabaseConfigured()) {
        throw new Error('Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL to your .env file to enable cloud uploads.');
      }

      // Generate a clean safe filename
      const cleanFileName = file.name
        .toLowerCase()
        .replace(/[^a-z0-9.]+/g, '-')
        .replace(/-+/g, '-');
      const targetPath = `${folder}/${Date.now()}-${cleanFileName}`;

      setUploadProgress(50);
      const { publicUrl, error: uploadErr } = await uploadAssetToSupabase(file, targetPath);

      if (uploadErr) {
        throw new Error(uploadErr.message || 'Failed to upload asset.');
      }

      setUploadProgress(100);
      onChange(publicUrl);
    } catch (err) {
      setError(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleUpload(e.dataTransfer.files[0]);
    }
  };

  const handleCopyUrl = () => {
    if (!value) return;
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isPdf = fileType === 'pdf' || (value && value.toLowerCase().endsWith('.pdf'));

  return (
    <div className="cms-uploader">
      {label && <label className="cms-uploader__label">{label}</label>}

      {value ? (
        <div className="cms-uploader__preview-card glass">
          <div className="cms-uploader__media-preview">
            {isPdf ? (
              <div className="cms-uploader__pdf-icon">
                <FileText size={36} className="text-cyan" />
                <span className="cms-uploader__pdf-text">PDF Document</span>
              </div>
            ) : (
              <img
                src={value}
                alt="Asset preview"
                className="cms-uploader__thumbnail"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            )}
          </div>

          <div className="cms-uploader__details">
            <span className="cms-uploader__url" title={value}>
              {value}
            </span>
            <div className="cms-uploader__actions">
              <button
                type="button"
                className="cms-icon-btn"
                onClick={handleCopyUrl}
                title="Copy public URL"
              >
                {copied ? <CheckCircle size={15} className="text-green" /> : <Copy size={15} />}
                <span>{copied ? 'Copied' : 'Copy URL'}</span>
              </button>
              <a
                href={value}
                target="_blank"
                rel="noreferrer"
                className="cms-icon-btn"
                title="Open asset in new tab"
              >
                <ExternalLink size={15} />
                <span>Open</span>
              </a>
              <button
                type="button"
                className="cms-icon-btn cms-icon-btn--danger"
                onClick={() => onChange('')}
                title="Remove asset"
              >
                <X size={15} />
                <span>Remove</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          className={`cms-uploader__dropzone ${isDragOver ? 'is-drag-over' : ''} ${
            uploading ? 'is-uploading' : ''
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          onClick={() => !uploading && fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={accept}
            style={{ display: 'none' }}
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleUpload(e.target.files[0]);
              }
            }}
          />

          <div className="cms-uploader__icon-wrapper">
            {uploading ? (
              <div className="cms-spinner" />
            ) : (
              <UploadCloud size={30} className="cms-uploader__cloud-icon" />
            )}
          </div>

          <div className="cms-uploader__text">
            {uploading ? (
              <p>Uploading to Supabase Storage ({uploadProgress}%)...</p>
            ) : (
              <>
                <p className="cms-uploader__primary-text">
                  <strong>Click to upload</strong> or drag and drop
                </p>
                <p className="cms-uploader__secondary-text">
                  {accept.includes('pdf') ? 'PDF documents up to 50MB' : 'PNG, JPG, WEBP, or SVG up to 50MB'}
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {error && (
        <div className="cms-uploader__error">
          <AlertCircle size={15} />
          <span>{error}</span>
        </div>
      )}

      <div className="cms-uploader__footer">
        {hint && <span className="cms-field__hint">{hint}</span>}
        <button
          type="button"
          className="cms-text-link"
          onClick={() => setShowManualInput((prev) => !prev)}
        >
          {showManualInput ? 'Hide manual URL' : 'Or paste URL directly'}
        </button>
      </div>

      {showManualInput && (
        <div className="cms-uploader__manual-input animate-fade-in">
          <input
            type="text"
            className="cms-input"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://... or /Assets/..."
          />
        </div>
      )}
    </div>
  );
}
