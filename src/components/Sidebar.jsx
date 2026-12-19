
function Sidebar({ activePage, onNavigate }) {
  const navItems = [
    'Dashboard',
    'Transactions',
    'Budgets',
    'Reports',
    'Recurring Transactions',
    'Savings Goals',
  ]

  return (
    <aside className="sidebar">
      <div className="logo">SpendWise</div>

      <nav className="nav-menu">
        {navItems.map((item) => {
          const page = item.toLowerCase().replaceAll(' ', '-')

          return (
            <button
              key={item}
              type="button"
              className={`nav-item ${activePage === page ? 'active' : ''}`}
              onClick={() => onNavigate(page)}
            >
              {item}
            </button>
          )
        })}
      </nav>
    </aside>
  )
}

export default Sidebar
