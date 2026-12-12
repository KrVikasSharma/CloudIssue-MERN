import { NavLink, Outlet } from 'react-router-dom';

export default function AppShell() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink className="brand" to="/" aria-label="CloudIssue home">
          <span className="brand-mark">C</span>
          <span>cloudissue</span>
        </NavLink>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="primary-nav" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <span className="nav-icon" aria-hidden="true">▦</span>
            Overview
          </NavLink>
          <NavLink to="/issues" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <span className="nav-icon" aria-hidden="true">◈</span>
            All issues
          </NavLink>
        </nav>
        <div className="sidebar-bottom">
          <span className="connection-dot" aria-hidden="true" />
          <span>Incident workspace</span>
        </div>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><span aria-hidden="true">/</span><strong>CloudIssue</strong></div>
          <NavLink to="/issues/new" className="button button-primary button-small">
            <span aria-hidden="true">＋</span> New issue
          </NavLink>
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
