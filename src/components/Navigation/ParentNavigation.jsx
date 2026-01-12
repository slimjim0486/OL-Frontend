import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import './ParentNavigation.css';

const ParentNavigation = () => {
  const { t } = useTranslation('parent');
  const { buildPath } = useLocalizedPath();

  // Try to get auth context
  let childCount = 0;
  try {
    const authContext = useAuth();
    childCount = authContext?.children?.length || 0;
  } catch (e) {
    // AuthProvider not available
  }

  const navSections = [
    {
      title: t('nav.sections.overview', 'Overview'),
      items: [
        { to: buildPath('/parent/dashboard'), label: t('nav.dashboard', 'Dashboard'), icon: '📊' },
        { to: buildPath('/parent/children'), label: t('nav.children', 'My Children'), icon: '👧', badge: childCount },
      ]
    },
    {
      title: t('nav.sections.learning', 'Learning'),
      items: [
        { to: buildPath('/parent/reports'), label: t('nav.reports', 'Progress Reports'), icon: '📈' },
        { to: buildPath('/parent/safety'), label: t('nav.safety', 'Safety Logs'), icon: '🛡️' },
      ]
    },
    {
      title: t('nav.sections.account', 'Account'),
      items: [
        { to: buildPath('/parent/settings'), label: t('nav.settings', 'Settings'), icon: '⚙️' },
        { to: buildPath('/parent/privacy'), label: t('nav.privacy', 'Privacy Controls'), icon: '🔒' },
        { to: buildPath('/parent/billing'), label: t('nav.billing', 'Subscription'), icon: '💳' },
      ]
    },
    {
      title: t('nav.sections.help', 'Help'),
      items: [
        { to: buildPath('/parent/support'), label: t('nav.support', 'Support'), icon: '💬' },
      ]
    }
  ];

  return (
    <nav className="parent-navigation">
      {navSections.map((section, idx) => (
        <div key={idx} className="nav-section">
          <h3 className="nav-section-title">{section.title}</h3>
          <ul className="nav-section-items">
            {section.items.map(item => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    `parent-nav-item ${isActive ? 'active' : ''}`
                  }
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span className="nav-label">{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="nav-badge">{item.badge}</span>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
};

export default ParentNavigation;
