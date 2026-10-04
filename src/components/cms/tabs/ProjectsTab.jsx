"use client";

import { useState } from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown, ExternalLink, X, Tag } from 'lucide-react';
import CmsAssetUploader from '../CmsAssetUploader';
import { PROJECT_ACCENT_OPTIONS, PROJECT_ICON_OPTIONS } from '../../../data/portfolioContent';

export default function ProjectsTab({ content, onUpdate }) {
  const projects = (content.projects || []).filter((p) => !p.deleted);
  const [newTagInput, setNewTagInput] = useState({});

  const addProject = () => {
    onUpdate((draft) => {
      if (!draft.projects) draft.projects = [];
      draft.projects.unshift({
        id: `project-${Date.now()}`,
        title: 'New Project Title',
        description: 'Describe the key technologies, architecture, and impact of this project.',
        tags: ['Python', 'AI/ML'],
        accent: 'cyan',
        iconKey: 'file-text',
        link: 'https://github.com/ameya-jarvis-07',
        image: '',
        deleted: false,
      });
    });
  };

  const updateProject = (projId, field, val) => {
    onUpdate((draft) => {
      const proj = draft.projects.find((p) => p.id === projId);
      if (proj) proj[field] = val;
    });
  };

  const softDeleteProject = (projId) => {
    onUpdate((draft) => {
      const proj = draft.projects.find((p) => p.id === projId);
      if (proj) proj.deleted = true;
    });
  };

  const moveProject = (index, direction) => {
    onUpdate((draft) => {
      const activeList = draft.projects.filter((p) => !p.deleted);
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= activeList.length) return;

      const itemA = activeList[index];
      const itemB = activeList[targetIndex];

      const realIdxA = draft.projects.indexOf(itemA);
      const realIdxB = draft.projects.indexOf(itemB);

      draft.projects[realIdxA] = itemB;
      draft.projects[realIdxB] = itemA;
    });
  };

  const handleAddTag = (projId, tagValue) => {
    const trimmed = tagValue.trim();
    if (!trimmed) return;
    onUpdate((draft) => {
      const proj = draft.projects.find((p) => p.id === projId);
      if (proj) {
        if (!Array.isArray(proj.tags)) proj.tags = [];
        if (!proj.tags.includes(trimmed)) {
          proj.tags.push(trimmed);
        }
      }
    });
    setNewTagInput((prev) => ({ ...prev, [projId]: '' }));
  };

  const handleRemoveTag = (projId, tagIndex) => {
    onUpdate((draft) => {
      const proj = draft.projects.find((p) => p.id === projId);
      if (proj && Array.isArray(proj.tags)) {
        proj.tags.splice(tagIndex, 1);
      }
    });
  };

  return (
    <div className="cms-tab-content animate-fade-in">
      <div className="cms-tab-header">
        <div>
          <h2 className="cms-tab-title">Projects Portfolio</h2>
          <p className="cms-tab-description">
            Showcase your flagship engineering builds. Reorder cards, assign interactive tags, select themes, and upload mockup screenshots.
          </p>
        </div>
        <button type="button" className="cms-btn cms-btn--primary" onClick={addProject}>
          <Plus size={16} />
          <span>Add Project</span>
        </button>
      </div>

      <div className="cms-project-cards-container">
        {projects.length === 0 ? (
          <div className="cms-empty-state glass">
            <p>No active projects. Click "Add Project" to create your first portfolio card.</p>
          </div>
        ) : (
          projects.map((proj, idx) => (
            <div key={proj.id} className="cms-project-card glass">
              <div className="cms-project-card__top">
                <div className="cms-project-card__reorder">
                  <button
                    type="button"
                    className="cms-icon-btn"
                    disabled={idx === 0}
                    onClick={() => moveProject(idx, -1)}
                    title="Move up"
                  >
                    <ArrowUp size={15} />
                  </button>
                  <span className="cms-order-badge">#{idx + 1}</span>
                  <button
                    type="button"
                    className="cms-icon-btn"
                    disabled={idx === projects.length - 1}
                    onClick={() => moveProject(idx, 1)}
                    title="Move down"
                  >
                    <ArrowDown size={15} />
                  </button>
                </div>

                <div className="cms-project-card__accent-preview">
                  <span className={`cms-accent-dot cms-accent-dot--${proj.accent || 'cyan'}`} />
                  <span className="cms-accent-text">{proj.accent || 'cyan'} theme</span>
                </div>

                <button
                  type="button"
                  className="cms-icon-btn cms-icon-btn--danger"
                  onClick={() => softDeleteProject(proj.id)}
                  title="Move to Trash Bin"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="cms-project-card__body">
                <div className="cms-grid-2">
                  <label className="cms-field">
                    <span className="cms-field__label">Project Title</span>
                    <input
                      type="text"
                      className="cms-input"
                      value={proj.title}
                      onChange={(e) => updateProject(proj.id, 'title', e.target.value)}
                    />
                  </label>

                  <label className="cms-field">
                    <span className="cms-field__label">Live Demo / Repository URL</span>
                    <input
                      type="text"
                      className="cms-input"
                      value={proj.link}
                      onChange={(e) => updateProject(proj.id, 'link', e.target.value)}
                      placeholder="https://github.com/..."
                    />
                  </label>
                </div>

                <label className="cms-field" style={{ marginTop: '0.8rem' }}>
                  <span className="cms-field__label">Description</span>
                  <textarea
                    className="cms-input cms-textarea"
                    rows={2}
                    value={proj.description}
                    onChange={(e) => updateProject(proj.id, 'description', e.target.value)}
                  />
                </label>

                {/* Tags manager */}
                <div className="cms-field" style={{ marginTop: '0.8rem' }}>
                  <span className="cms-field__label">Technology Tags</span>
                  <div className="cms-tags-wrapper">
                    <div className="cms-tags-list">
                      {(proj.tags || []).map((tag, tIdx) => (
                        <span key={tIdx} className="cms-tag-pill">
                          <span>{tag}</span>
                          <button
                            type="button"
                            className="cms-tag-pill__remove"
                            onClick={() => handleRemoveTag(proj.id, tIdx)}
                          >
                            <X size={12} />
                          </button>
                        </span>
                      ))}
                    </div>

                    <div className="cms-tag-input-row">
                      <Tag size={15} className="text-muted" />
                      <input
                        type="text"
                        className="cms-tag-input"
                        placeholder="Type tag & press Enter or comma..."
                        value={newTagInput[proj.id] || ''}
                        onChange={(e) =>
                          setNewTagInput((prev) => ({ ...prev, [proj.id]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ',') {
                            e.preventDefault();
                            handleAddTag(proj.id, e.currentTarget.value);
                          }
                        }}
                      />
                      <button
                        type="button"
                        className="cms-btn cms-btn--secondary cms-btn--small"
                        onClick={() => handleAddTag(proj.id, newTagInput[proj.id] || '')}
                      >
                        Add Tag
                      </button>
                    </div>
                  </div>
                </div>

                {/* Accent and Icon Pickers */}
                <div className="cms-grid-2" style={{ marginTop: '0.8rem' }}>
                  <label className="cms-field">
                    <span className="cms-field__label">Accent Color Theme</span>
                    <select
                      className="cms-input"
                      value={proj.accent || 'cyan'}
                      onChange={(e) => updateProject(proj.id, 'accent', e.target.value)}
                    >
                      {PROJECT_ACCENT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="cms-field">
                    <span className="cms-field__label">Card Icon</span>
                    <select
                      className="cms-input"
                      value={proj.iconKey || 'file-text'}
                      onChange={(e) => updateProject(proj.id, 'iconKey', e.target.value)}
                    >
                      {PROJECT_ICON_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {/* Project Image Mockup Uploader */}
                <div style={{ marginTop: '1rem' }}>
                  <CmsAssetUploader
                    label="Project Mockup / Preview Screenshot (Optional)"
                    value={proj.image || ''}
                    onChange={(url) => updateProject(proj.id, 'image', url)}
                    folder="projects"
                    accept="image/*"
                    fileType="image"
                    hint="Mockup image uploaded to Supabase Storage. Displayed on project details or card hover."
                  />
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
