import { NavLink } from 'react-router-dom';

const items = [
  { to: '/', label: 'Лента', icon: '⌂' },
  { to: '/add', label: 'Заявка', icon: '+' },
  { to: '/catalog', label: 'Каталог', icon: '▦' },
];

export function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Основная навигация">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
        >
          <span className="nav-icon" aria-hidden="true">{item.icon}</span>
          <span className="nav-label">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
