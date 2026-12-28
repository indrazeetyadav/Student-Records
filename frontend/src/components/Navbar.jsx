function Navbar({ onLogout }) {
    return (
        <nav>
            <h2>Student Management System</h2>

            <button
                className="logout-btn"
                onClick={onLogout}
            >
                Logout
            </button>
        </nav>
    );
}

export default Navbar;