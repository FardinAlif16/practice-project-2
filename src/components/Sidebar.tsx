import { useState } from 'react';
import { ClipboardList, LayoutDashboard, Menu, Snowflake, X } from 'lucide-react';
import { formatAsOfBdt } from '../logic/triage';

export type ActiveView = 'board' | 'handover';

interface SidebarProps {
  shiftId: string;
  asOf: string;
  activeView: ActiveView;
  onChangeView: (view: ActiveView) => void;
  totalFridges: number;
  undecidedCount: number;
  nonSafeCount: number;
}

export function Sidebar({
  shiftId,
  asOf,
  activeView,
  onChangeView,
  totalFridges,
  undecidedCount,
  nonSafeCount,
}: SidebarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (view: ActiveView) => {
    onChangeView(view);
    setMobileMenuOpen(false);
  };

  const handoverBadge =
    nonSafeCount === 0
      ? '0'
      : undecidedCount > 0
        ? `${undecidedCount}`
        : 'Done';

  return (
    <>
      <div className="mobile-topbar">
        <div className="mobile-brand">
          <span className="brand-mark" aria-hidden="true">
            <Snowflake size={18} strokeWidth={2} />
          </span>
          <span className="mobile-brand-name">Cold Chain Night Desk</span>
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
        >
          {mobileMenuOpen ? <X size={18} strokeWidth={2} /> : <Menu size={18} strokeWidth={2} />}
          <span>{mobileMenuOpen ? 'Close' : 'Menu'}</span>
        </button>
      </div>

      {mobileMenuOpen && (
        <nav id="mobile-nav-drawer" className="mobile-drawer" aria-label="Primary navigation">
          <button
            type="button"
            className={`nav-item ${activeView === 'board' ? 'nav-item-active' : ''}`}
            aria-current={activeView === 'board' ? 'page' : undefined}
            onClick={() => handleNav('board')}
          >
            <LayoutDashboard size={18} strokeWidth={1.8} aria-hidden="true" />
            <span className="nav-label">Board</span>
            <span className="nav-badge">{totalFridges}</span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeView === 'handover' ? 'nav-item-active' : ''}`}
            aria-current={activeView === 'handover' ? 'page' : undefined}
            onClick={() => handleNav('handover')}
          >
            <ClipboardList size={18} strokeWidth={1.8} aria-hidden="true" />
            <span className="nav-label">Handover</span>
            <span className={`nav-badge ${undecidedCount > 0 ? 'nav-badge-alert' : 'nav-badge-ok'}`}>
              {handoverBadge}
            </span>
          </button>

          <div className="mobile-drawer-shift">
            <span className="sidebar-shift-id">{shiftId}</span>
            <span className="sidebar-shift-time tabular-nums">{formatAsOfBdt(asOf)}</span>
          </div>
        </nav>
      )}

      <aside className="desktop-sidebar" aria-label="Application navigation">
        <div className="sidebar-top">
          <div className="sidebar-brand">
            <span className="brand-mark" aria-hidden="true">
              <Snowflake size={20} strokeWidth={2} />
            </span>
            <div className="brand-text">
              <span className="brand-title">Cold Chain</span>
              <span className="brand-subtitle">Night Desk</span>
            </div>
          </div>

          <nav className="sidebar-nav" aria-label="Primary navigation">
            <button
              type="button"
              className={`nav-item ${activeView === 'board' ? 'nav-item-active' : ''}`}
              aria-current={activeView === 'board' ? 'page' : undefined}
              onClick={() => handleNav('board')}
            >
              <LayoutDashboard size={18} strokeWidth={1.8} aria-hidden="true" />
              <span className="nav-label">Board</span>
              <span className="nav-badge">{totalFridges}</span>
            </button>

            <button
              type="button"
              className={`nav-item ${activeView === 'handover' ? 'nav-item-active' : ''}`}
              aria-current={activeView === 'handover' ? 'page' : undefined}
              onClick={() => handleNav('handover')}
            >
              <ClipboardList size={18} strokeWidth={1.8} aria-hidden="true" />
              <span className="nav-label">Handover</span>
              <span className={`nav-badge ${undecidedCount > 0 ? 'nav-badge-alert' : 'nav-badge-ok'}`}>
                {handoverBadge}
              </span>
            </button>
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-shift-card">
            <span className="sidebar-shift-id">{shiftId}</span>
            <span className="sidebar-shift-time tabular-nums">{formatAsOfBdt(asOf)}</span>
          </div>
        </div>
      </aside>
    </>
  );
}
