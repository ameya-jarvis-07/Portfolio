"use client";

import { Trash2, RotateCcw, AlertTriangle } from 'lucide-react';

export default function TrashBinTab({ content, onUpdate }) {
  // Aggregate soft-deleted items
  const deletedProjects = (content.projects || []).filter((p) => p.deleted).map((p) => ({ ...p, type: 'Project', titleText: p.title }));
  const deletedSkills = (content.about?.skillBars || []).filter((s) => s.deleted).map((s) => ({ ...s, type: 'Skill', titleText: s.label }));
  const deletedEdu = (content.about?.education || []).filter((e) => e.deleted).map((e) => ({ ...e, type: 'Education', titleText: e.title }));
  const deletedCerts = (content.about?.certifications || []).filter((c) => c.deleted).map((c) => ({ ...c, type: 'Certification', titleText: c.label }));
  const deletedContact = (content.contact?.links || []).filter((l) => l.deleted).map((l) => ({ ...l, type: 'Contact Link', titleText: l.title || l.text }));
  const deletedQuick = (content.footer?.quickLinks || []).filter((q) => q.deleted).map((q) => ({ ...q, type: 'Quick Link', titleText: q.label }));
  const deletedSocial = (content.footer?.socialLinks || []).filter((s) => s.deleted).map((s) => ({ ...s, type: 'Social Link', titleText: s.label }));

  const allDeletedItems = [
    ...deletedProjects,
    ...deletedSkills,
    ...deletedEdu,
    ...deletedCerts,
    ...deletedContact,
    ...deletedQuick,
    ...deletedSocial,
  ];

  const handleRestore = (item) => {
    onUpdate((draft) => {
      if (item.type === 'Project') {
        const found = draft.projects?.find((p) => p.id === item.id);
        if (found) found.deleted = false;
      } else if (item.type === 'Skill') {
        const found = draft.about?.skillBars?.find((s) => s.id === item.id);
        if (found) found.deleted = false;
      } else if (item.type === 'Education') {
        const found = draft.about?.education?.find((e) => e.id === item.id);
        if (found) found.deleted = false;
      } else if (item.type === 'Certification') {
        const found = draft.about?.certifications?.find((c) => c.id === item.id);
        if (found) found.deleted = false;
      } else if (item.type === 'Contact Link') {
        const found = draft.contact?.links?.find((l) => l.id === item.id);
        if (found) found.deleted = false;
      } else if (item.type === 'Quick Link') {
        const found = draft.footer?.quickLinks?.find((q) => q.id === item.id);
        if (found) found.deleted = false;
      } else if (item.type === 'Social Link') {
        const found = draft.footer?.socialLinks?.find((s) => s.id === item.id);
        if (found) found.deleted = false;
      }
    });
  };

  const handlePermanentDelete = (item) => {
    if (!window.confirm(`Permanently remove "${item.titleText}"? This cannot be undone.`)) return;

    onUpdate((draft) => {
      if (item.type === 'Project') {
        const idx = draft.projects?.findIndex((p) => p.id === item.id);
        if (idx !== -1) draft.projects.splice(idx, 1);
      } else if (item.type === 'Skill') {
        const idx = draft.about?.skillBars?.findIndex((s) => s.id === item.id);
        if (idx !== -1) draft.about.skillBars.splice(idx, 1);
      } else if (item.type === 'Education') {
        const idx = draft.about?.education?.findIndex((e) => e.id === item.id);
        if (idx !== -1) draft.about.education.splice(idx, 1);
      } else if (item.type === 'Certification') {
        const idx = draft.about?.certifications?.findIndex((c) => c.id === item.id);
        if (idx !== -1) draft.about.certifications.splice(idx, 1);
      } else if (item.type === 'Contact Link') {
        const idx = draft.contact?.links?.findIndex((l) => l.id === item.id);
        if (idx !== -1) draft.contact.links.splice(idx, 1);
      } else if (item.type === 'Quick Link') {
        const idx = draft.footer?.quickLinks?.findIndex((q) => q.id === item.id);
        if (idx !== -1) draft.footer.quickLinks.splice(idx, 1);
      } else if (item.type === 'Social Link') {
        const idx = draft.footer?.socialLinks?.findIndex((s) => s.id === item.id);
        if (idx !== -1) draft.footer.socialLinks.splice(idx, 1);
      }
    });
  };

  const handleEmptyTrash = () => {
    if (!window.confirm('Permanently delete ALL items currently in the trash bin?')) return;

    onUpdate((draft) => {
      if (draft.projects) draft.projects = draft.projects.filter((p) => !p.deleted);
      if (draft.about?.skillBars) draft.about.skillBars = draft.about.skillBars.filter((s) => !s.deleted);
      if (draft.about?.education) draft.about.education = draft.about.education.filter((e) => !e.deleted);
      if (draft.about?.certifications) draft.about.certifications = draft.about.certifications.filter((c) => !c.deleted);
      if (draft.contact?.links) draft.contact.links = draft.contact.links.filter((l) => !l.deleted);
      if (draft.footer?.quickLinks) draft.footer.quickLinks = draft.footer.quickLinks.filter((q) => !q.deleted);
      if (draft.footer?.socialLinks) draft.footer.socialLinks = draft.footer.socialLinks.filter((s) => !s.deleted);
    });
  };

  return (
    <div className="cms-tab-content animate-fade-in">
      <div className="cms-tab-header">
        <div>
          <h2 className="cms-tab-title">Recycle Bin & Soft-Deleted Items</h2>
          <p className="cms-tab-description">
            Safely recover items accidentally deleted from your portfolio or permanently purge them from the database.
          </p>
        </div>

        {allDeletedItems.length > 0 && (
          <button
            type="button"
            className="cms-btn cms-btn--ghost cms-btn--danger"
            onClick={handleEmptyTrash}
          >
            <Trash2 size={16} />
            <span>Empty Trash ({allDeletedItems.length})</span>
          </button>
        )}
      </div>

      {allDeletedItems.length === 0 ? (
        <div className="cms-empty-state glass">
          <Trash2 size={36} className="text-muted" style={{ marginBottom: '0.8rem' }} />
          <p>Your Recycle Bin is empty.</p>
          <p className="cms-field__hint">
            Items deleted from Projects, Skills, Education, or Links will safely show up here before permanent removal.
          </p>
        </div>
      ) : (
        <div className="cms-item-list">
          {allDeletedItems.map((item) => (
            <div key={`${item.type}-${item.id}`} className="cms-item-row cms-item-row--trash glass">
              <div className="cms-trash-info">
                <span className="cms-badge cms-badge--warning">{item.type}</span>
                <span className="cms-trash-title">{item.titleText || item.id}</span>
              </div>

              <div className="cms-actions-row">
                <button
                  type="button"
                  className="cms-btn cms-btn--secondary cms-btn--small"
                  onClick={() => handleRestore(item)}
                  title="Restore back to active list"
                >
                  <RotateCcw size={14} />
                  <span>Restore</span>
                </button>

                <button
                  type="button"
                  className="cms-icon-btn cms-icon-btn--danger"
                  onClick={() => handlePermanentDelete(item)}
                  title="Permanently Delete"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
