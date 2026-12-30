import { GraduationCap, LogOut } from "lucide-react";

function Navbar({ onLogout }) {
    return (
        <nav>
            <div className="nav-brand">
                <GraduationCap size={28} />
                <h2>Student Management System</h2>
            </div>

            <button
                className="logout-btn"
                onClick={onLogout}
            >
                <LogOut size={16} />
                Logout
            </button>
        </nav>
    );
}

export default Navbar;