
function Sidebar({ activePage, onNavigate }) {
  const navItems = [
  'Dashboard',
  'Transactions',
  'Budgets',
  'Reports',
]

  return (
    <aside className="sidebar">
      <div className="logo">SpendWise</div>

      <nav className="nav-menu">
        {navItems.map((item) => (
          <button
            key={item}
            type="button"
            className={`nav-item ${
              activePage === item.toLowerCase() ? 'active' : ''
            }`}
            onClick={() => onNavigate(item.toLowerCase())}
          >
            {item}
          </button>
        ))}
      </nav>
    </aside>
  )
}

export default Sidebar
