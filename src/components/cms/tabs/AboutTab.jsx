"use client";

import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { SKILL_COLOR_OPTIONS } from '../../../data/portfolioContent';

export default function AboutTab({ content, onUpdate }) {
  const about = content.about || {};
  const skillBars = (about.skillBars || []).filter((s) => !s.deleted);
  const education = (about.education || []).filter((e) => !e.deleted);
  const certifications = (about.certifications || []).filter((c) => !c.deleted);

  const updateAboutField = (field, val) => {
    onUpdate((draft) => {
      if (!draft.about) draft.about = {};
      draft.about[field] = val;
    });
  };

  // Skill Bars
  const addSkill = () => {
    onUpdate((draft) => {
      if (!draft.about.skillBars) draft.about.skillBars = [];
      draft.about.skillBars.push({
        id: `skill-${Date.now()}`,
        label: 'New Skill',
        value: 75,
        color: 'cyan',
        deleted: false,
      });
    });
  };

  const updateSkill = (skillId, field, val) => {
    onUpdate((draft) => {
      const item = draft.about.skillBars.find((s) => s.id === skillId);
      if (item) item[field] = val;
    });
  };

  const softDeleteSkill = (skillId) => {
    onUpdate((draft) => {
      const item = draft.about.skillBars.find((s) => s.id === skillId);
      if (item) item.deleted = true;
    });
  };

  // Education
  const addEducation = () => {
    onUpdate((draft) => {
      if (!draft.about.education) draft.about.education = [];
      draft.about.education.push({
        id: `edu-${Date.now()}`,
        title: 'B. Tech / Degree',
        place: 'Institution Name',
        status: 'Pursuing',
        deleted: false,
      });
    });
  };

  const updateEducation = (eduId, field, val) => {
    onUpdate((draft) => {
      const item = draft.about.education.find((e) => e.id === eduId);
      if (item) item[field] = val;
    });
  };

  const softDeleteEducation = (eduId) => {
    onUpdate((draft) => {
      const item = draft.about.education.find((e) => e.id === eduId);
      if (item) item.deleted = true;
    });
  };

  // Certifications
  const addCertification = () => {
    onUpdate((draft) => {
      if (!draft.about.certifications) draft.about.certifications = [];
      draft.about.certifications.push({
        id: `cert-${Date.now()}`,
        label: 'Certification Name (Provider)',
        deleted: false,
      });
    });
  };

  const updateCertification = (certId, val) => {
    onUpdate((draft) => {
      const item = draft.about.certifications.find((c) => c.id === certId);
      if (item) item.label = val;
    });
  };

  const softDeleteCertification = (certId) => {
    onUpdate((draft) => {
      const item = draft.about.certifications.find((c) => c.id === certId);
      if (item) item.deleted = true;
    });
  };

  return (
    <div className="cms-tab-content animate-fade-in">
      <div className="cms-tab-header">
        <div>
          <h2 className="cms-tab-title">About Me & Skills</h2>
          <p className="cms-tab-description">
            Customize your biographical details, proficiency skill bars, educational history, and industry credentials.
          </p>
        </div>
      </div>

      {/* Bio & Details */}
      <div className="cms-card glass">
        <div className="cms-card__header">
          <h3 className="cms-card__title">Profile & Bio</h3>
        </div>

        <div className="cms-grid-2">
          <label className="cms-field">
            <span className="cms-field__label">Display Name</span>
            <input
              type="text"
              className="cms-input"
              value={about.profileName || ''}
              onChange={(e) => updateAboutField('profileName', e.target.value)}
              placeholder="Ameya Ramteke"
            />
          </label>
          <label className="cms-field">
            <span className="cms-field__label">Professional Title</span>
            <input
              type="text"
              className="cms-input"
              value={about.profileTitle || ''}
              onChange={(e) => updateAboutField('profileTitle', e.target.value)}
              placeholder="AI & Data Science Engineer"
            />
          </label>
        </div>

        <label className="cms-field" style={{ marginTop: '1rem' }}>
          <span className="cms-field__label">Biography Summary</span>
          <textarea
            className="cms-input cms-textarea"
            rows={3}
            value={about.bio || ''}
            onChange={(e) => updateAboutField('bio', e.target.value)}
            placeholder="AI/DS engineer building ML pipelines..."
          />
        </label>

        <div className="cms-grid-3" style={{ marginTop: '1rem' }}>
          <label className="cms-field">
            <span className="cms-field__label">Location</span>
            <input
              type="text"
              className="cms-input"
              value={about.location || ''}
              onChange={(e) => updateAboutField('location', e.target.value)}
              placeholder="Nagpur, India"
            />
          </label>

          <label className="cms-field">
            <span className="cms-field__label">Availability Status</span>
            <input
              type="text"
              className="cms-input"
              value={about.availability || ''}
              onChange={(e) => updateAboutField('availability', e.target.value)}
              placeholder="Open to work"
            />
          </label>

          <label className="cms-field">
            <span className="cms-field__label">Timezone</span>
            <input
              type="text"
              className="cms-input"
              value={about.timezone || ''}
              onChange={(e) => updateAboutField('timezone', e.target.value)}
              placeholder="GMT+5:30"
            />
          </label>
        </div>

        <label className="cms-field" style={{ marginTop: '1rem' }}>
          <span className="cms-field__label">Technical Focus / Mission</span>
          <textarea
            className="cms-input cms-textarea"
            rows={2}
            value={about.technicalFocus || ''}
            onChange={(e) => updateAboutField('technicalFocus', e.target.value)}
            placeholder="Focused on AI/ML, analytics..."
          />
        </label>
      </div>

      {/* Skill Proficiency Bars */}
      <div className="cms-card glass">
        <div className="cms-card__header">
          <div>
            <h3 className="cms-card__title">Skill Proficiency Bars</h3>
            <p className="cms-card__subtitle">Interactive progress bars with custom accent themes</p>
          </div>
          <button type="button" className="cms-btn cms-btn--secondary" onClick={addSkill}>
            <Plus size={15} />
            <span>Add Skill</span>
          </button>
        </div>

        <div className="cms-item-list">
          {skillBars.map((skill) => (
            <div key={skill.id} className="cms-item-row cms-item-row--skill glass">
              <div style={{ flex: 2 }}>
                <span className="cms-field__label">Skill Name</span>
                <input
                  type="text"
                  className="cms-input"
                  value={skill.label}
                  onChange={(e) => updateSkill(skill.id, 'label', e.target.value)}
                />
              </div>

              <div style={{ flex: 2 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span className="cms-field__label">Proficiency</span>
                  <span className="cms-badge cms-badge--info">{skill.value}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  className="cms-range-slider"
                  value={skill.value}
                  onChange={(e) => updateSkill(skill.id, 'value', Number(e.target.value))}
                />
              </div>

              <div style={{ flex: 1 }}>
                <span className="cms-field__label">Color Theme</span>
                <select
                  className="cms-input"
                  value={skill.color || 'cyan'}
                  onChange={(e) => updateSkill(skill.id, 'color', e.target.value)}
                >
                  {SKILL_COLOR_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                className="cms-icon-btn cms-icon-btn--danger"
                onClick={() => softDeleteSkill(skill.id)}
                title="Send to Trash Bin"
                style={{ alignSelf: 'flex-end', marginBottom: '4px' }}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Education */}
      <div className="cms-card glass">
        <div className="cms-card__header">
          <div>
            <h3 className="cms-card__title">Education History</h3>
            <p className="cms-card__subtitle">Degrees, academies, and schooling</p>
          </div>
          <button type="button" className="cms-btn cms-btn--secondary" onClick={addEducation}>
            <Plus size={15} />
            <span>Add Education</span>
          </button>
        </div>

        <div className="cms-item-list">
          {education.map((edu) => (
            <div key={edu.id} className="cms-item-row cms-item-row--edu glass">
              <div style={{ flex: 2 }}>
                <span className="cms-field__label">Degree / Qualification</span>
                <input
                  type="text"
                  className="cms-input"
                  value={edu.title}
                  onChange={(e) => updateEducation(edu.id, 'title', e.target.value)}
                />
              </div>

              <div style={{ flex: 2 }}>
                <span className="cms-field__label">Institution / College</span>
                <input
                  type="text"
                  className="cms-input"
                  value={edu.place}
                  onChange={(e) => updateEducation(edu.id, 'place', e.target.value)}
                />
              </div>

              <div style={{ flex: 1 }}>
                <span className="cms-field__label">Status</span>
                <input
                  type="text"
                  className="cms-input"
                  value={edu.status}
                  onChange={(e) => updateEducation(edu.id, 'status', e.target.value)}
                  placeholder="e.g. Pursuing or 2024"
                />
              </div>

              <button
                type="button"
                className="cms-icon-btn cms-icon-btn--danger"
                onClick={() => softDeleteEducation(edu.id)}
                title="Send to Trash Bin"
                style={{ alignSelf: 'flex-end', marginBottom: '4px' }}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Certifications */}
      <div className="cms-card glass">
        <div className="cms-card__header">
          <div>
            <h3 className="cms-card__title">Certifications & Credentials</h3>
            <p className="cms-card__subtitle">List of verified achievements</p>
          </div>
          <button type="button" className="cms-btn cms-btn--secondary" onClick={addCertification}>
            <Plus size={15} />
            <span>Add Certification</span>
          </button>
        </div>

        <div className="cms-item-list">
          {certifications.map((cert) => (
            <div key={cert.id} className="cms-item-row glass">
              <input
                type="text"
                className="cms-input"
                value={cert.label}
                onChange={(e) => updateCertification(cert.id, e.target.value)}
              />
              <button
                type="button"
                className="cms-icon-btn cms-icon-btn--danger"
                onClick={() => softDeleteCertification(cert.id)}
                title="Send to Trash Bin"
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
