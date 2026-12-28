import { NavLink } from "react-router-dom";

function Sidebar() {
    return (
        <aside>
            <h3>Menu</h3>

            <ul>
                <li>
                    <NavLink to="/" end>Dashboard</NavLink>
                </li>

                <li>
                    <NavLink to="/students">Students</NavLink>
                </li>

                <li>
                    <NavLink to="/courses">Courses</NavLink>
                </li>

                <li>
                    <NavLink to="/settings">Settings</NavLink>
                </li>
            </ul>
        </aside>
    );
}

export default Sidebar;