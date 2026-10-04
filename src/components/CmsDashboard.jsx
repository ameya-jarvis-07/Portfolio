"use client";

import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { RotateCw, Phone, Tablet, Monitor } from 'lucide-react';
import CmsHeader from './cms/CmsHeader';
import CmsSidebar from './cms/CmsSidebar';
import OverviewTab from './cms/tabs/OverviewTab';
import HeroTab from './cms/tabs/HeroTab';
import AboutTab from './cms/tabs/AboutTab';
import ProjectsTab from './cms/tabs/ProjectsTab';
import ContactTab from './cms/tabs/ContactTab';
import FooterTab from './cms/tabs/FooterTab';
import MediaLibraryTab from './cms/tabs/MediaLibraryTab';
import TrashBinTab from './cms/tabs/TrashBinTab';

function cloneDraft(value) {
  if (typeof structuredClone === 'function') {
    return structuredClone(value);
  }
  return JSON.parse(JSON.stringify(value));
}

export default function CmsDashboard({
  open = true,
  content,
  onContentChange,
  onLogout,
  onClose,
  onResetToDefaults,
  showPreview = true,
  onTogglePreview = () => {},
  previewDevice = 'landscape',
  onPreviewDeviceChange = () => {},
  iframeRef,
  onIframeLoad,
  saveStatus = 'idle',
  errorMessage = '',
  onSave,
  hasUnsavedChanges = false,
  onDiscard,
  userEmail = '',
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const viewportWrapperRef = useRef(null);
  const [deviceScale, setDeviceScale] = useState(1);

  // Auto-scale device viewports (mobile or tablet) to fit preview container
  useEffect(() => {
    if (previewDevice === 'landscape' || !showPreview || !open) return;
    const wrapper = viewportWrapperRef.current;
    if (!wrapper) return;

    const updateScale = () => {
      const rect = wrapper.getBoundingClientRect();
      const targetW = previewDevice === 'portrait' ? 384 : 768;
      const targetH = previewDevice === 'portrait' ? 664 : 850;
      const buffer = 24;
      const scaleW = (rect.width - buffer) / targetW;
      const scaleH = (rect.height - buffer) / targetH;
      setDeviceScale(Math.min(scaleW, scaleH, 1));
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(wrapper);
    return () => observer.disconnect();
  }, [previewDevice, showPreview, open]);

  // Content updater
  const handleUpdate = useCallback(
    (updater) => {
      onContentChange((current) => {
        const draft = cloneDraft(current);
        updater(draft);
        return draft;
      });
    },
    [onContentChange]
  );

  // Calculate total deleted items count for badge in sidebar
  const deletedCount = useMemo(() => {
    if (!content) return 0;
    const p = (content.projects || []).filter((x) => x.deleted).length;
    const s = (content.about?.skillBars || []).filter((x) => x.deleted).length;
    const e = (content.about?.education || []).filter((x) => x.deleted).length;
    const c = (content.about?.certifications || []).filter((x) => x.deleted).length;
    const l = (content.contact?.links || []).filter((x) => x.deleted).length;
    const q = (content.footer?.quickLinks || []).filter((x) => x.deleted).length;
    const soc = (content.footer?.socialLinks || []).filter((x) => x.deleted).length;
    return p + s + e + c + l + q + soc;
  }, [content]);

  if (!open || !content) return null;

  return (
    <div className="cms-modern-app">
      {/* Top Navigation Header */}
      <CmsHeader
        userEmail={userEmail}
        saveStatus={saveStatus}
        errorMessage={errorMessage}
        hasUnsavedChanges={hasUnsavedChanges}
        onSave={onSave}
        onDiscard={onDiscard}
        showPreview={showPreview}
        onTogglePreview={onTogglePreview}
        previewDevice={previewDevice}
        onPreviewDeviceChange={onPreviewDeviceChange}
        onLogout={onLogout}
        onClose={onClose}
      />

      {/* Main Workspace Body */}
      <div className="cms-workspace">
        {/* Left Sidebar */}
        <CmsSidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          deletedCount={deletedCount}
        />

        {/* Center Editor Content */}
        <main className="cms-editor-pane">
          {errorMessage && (
            <div className="cms-alert-banner cms-alert-banner--error">
              <span>{errorMessage}</span>
            </div>
          )}

          {activeTab === 'overview' && (
            <OverviewTab
              content={content}
              onContentChange={onContentChange}
              onSelectTab={setActiveTab}
              onResetToDefaults={onResetToDefaults}
            />
          )}

          {activeTab === 'hero' && (
            <HeroTab content={content} onUpdate={handleUpdate} />
          )}

          {activeTab === 'about' && (
            <AboutTab content={content} onUpdate={handleUpdate} />
          )}

          {activeTab === 'projects' && (
            <ProjectsTab content={content} onUpdate={handleUpdate} />
          )}

          {activeTab === 'contact' && (
            <ContactTab content={content} onUpdate={handleUpdate} />
          )}

          {activeTab === 'footer' && (
            <FooterTab content={content} onUpdate={handleUpdate} />
          )}

          {activeTab === 'media' && <MediaLibraryTab />}

          {activeTab === 'trash' && (
            <TrashBinTab content={content} onUpdate={handleUpdate} />
          )}
        </main>

        {/* Right Live Preview Split Pane */}
        {showPreview && (
          <aside className="cms-preview-pane glass">
            <div className="cms-preview-pane__header">
              <span className="cms-preview-pane__title">Live Split Preview</span>
              <button
                type="button"
                className="cms-icon-btn"
                onClick={() => {
                  if (iframeRef.current) {
                    iframeRef.current.src = iframeRef.current.src;
                  }
                }}
                title="Reload preview frame"
              >
                <RotateCw size={14} />
              </button>
            </div>

            <div className="cms-preview-viewport-wrapper" ref={viewportWrapperRef}>
              <div
                className={`cms-preview-viewport cms-preview-viewport--${previewDevice}`}
                style={
                  previewDevice !== 'landscape'
                    ? { transform: `scale(${deviceScale})` }
                    : {}
                }
              >
                <iframe
                  ref={iframeRef}
                  src="/"
                  className="cms-preview-iframe"
                  onLoad={onIframeLoad}
                  title="Portfolio Live Preview"
                />
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
