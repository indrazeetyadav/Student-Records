import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    Users,
    BookOpen,
    Settings
} from "lucide-react";

function Sidebar() {
    return (
        <aside>
            <h3>Menu</h3>

            <ul>
                <li>
                    <NavLink to="/" end>
                        <LayoutDashboard size={19} />
                        Dashboard
                    </NavLink>
                </li>

                <li>
                    <NavLink to="/students">
                        <Users size={19} />
                        Students
                    </NavLink>
                </li>

                <li>
                    <NavLink to="/courses">
                        <BookOpen size={19} />
                        Courses
                    </NavLink>
                </li>

                <li>
                    <NavLink to="/settings">
                        <Settings size={19} />
                        Settings
                    </NavLink>
                </li>
            </ul>
        </aside>
    );
}

export default Sidebar;