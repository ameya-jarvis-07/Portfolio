"use client";

import {
  LayoutDashboard,
  Sparkles,
  User,
  FolderGit2,
  Mail,
  PanelBottom,
  Image as ImageIcon,
  Trash2,
} from 'lucide-react';

export const CMS_TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'hero', label: 'Hero', icon: Sparkles },
  { id: 'about', label: 'About & Skills', icon: User },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'contact', label: 'Contact', icon: Mail },
  { id: 'footer', label: 'Footer', icon: PanelBottom },
  { id: 'media', label: 'Media Library', icon: ImageIcon },
  { id: 'trash', label: 'Trash Bin', icon: Trash2 },
];

export default function CmsSidebar({ activeTab, onSelectTab, deletedCount = 0 }) {
  return (
    <aside className="cms-sidebar glass">
      <nav className="cms-sidebar__nav">
        {CMS_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          const isTrash = tab.id === 'trash';

          return (
            <button
              key={tab.id}
              type="button"
              className={`cms-sidebar__item ${isActive ? 'is-active' : ''}`}
              onClick={() => onSelectTab(tab.id)}
            >
              <div className="cms-sidebar__item-content">
                <Icon size={18} className="cms-sidebar__icon" />
                <span className="cms-sidebar__label">{tab.label}</span>
              </div>

              {isTrash && deletedCount > 0 && (
                <span className="cms-sidebar__badge" title={`${deletedCount} deleted items in trash`}>
                  {deletedCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
