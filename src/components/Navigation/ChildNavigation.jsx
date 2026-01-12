import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import './ChildNavigation.css';

const ChildNavigation = () => {
  const { t } = useTranslation('child');
  const { buildPath } = useLocalizedPath();

  // Navigation items - Dashboard and Progress only
  const navItems = [
    { to: buildPath('/learn'), labelKey: 'nav.home', icon: '🏠', end: true },
    { to: buildPath('/learn/achievements'), labelKey: 'nav.achievements', icon: '📈' },
  ];

  return (
    <nav className="child-navigation">
      {navItems.map(item => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            `child-nav-item ${isActive ? 'active' : ''}`
          }
        >
          <span className="nav-icon">{item.icon}</span>
          <span className="nav-label">{t(item.labelKey)}</span>
        </NavLink>
      ))}
    </nav>
  );
};

export default ChildNavigation;
