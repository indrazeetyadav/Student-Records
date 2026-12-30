
import DashboardCharts from "./components/DashboardCharts";
import { Users, UserCheck, BookOpen, UserX } from "lucide-react";
import Login from "./components/Login.jsx";
import { apiFetch } from "./api.js";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Card from "./components/Card";
import StudentList from "./components/StudentList";
import "./App.css";

const API_URL = "http://localhost:5001/api/students";

function DashboardApp({ onLogout }) {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchStudents() {
            try {
                const response = await apiFetch(API_URL);

                if (response.status === 401) return;

                if (!response.ok) {
                    throw new Error("Unable to fetch students");
                }

                const data = await response.json();
                setStudents(data);

            } catch (error) {
                alert(error.message);
            } finally {
                setLoading(false);
            }
        }

        fetchStudents();
    }, []);

    const totalStudents = students.length;

    const activeStudents = students.filter(
        student => student.status === "Active"
    ).length;

    const inactiveStudents = students.filter(
        student => student.status === "Inactive"
    ).length;

    const totalCourses = new Set(
        students.map(student => student.course)
    ).size;

    return (
        <BrowserRouter>
            <div>
                <Navbar onLogout={onLogout} />

                <div className="app-container">
                    <Sidebar />

                    <main className="main-content">
                        <Routes>
                            <Route
                                path="/"
                                element={
                                    <div>
                                        <h1>Welcome, Admin!</h1>
                                        <p>Manage your students efficiently.</p>

                                        <div className="dashboard-cards">
                                            <Card
                                                title="Total Students"
                                                value={totalStudents}
                                                icon={Users}
                                            />

                                            <Card
                                                title="Active Students"
                                                value={activeStudents}
                                                icon={UserCheck}
                                            />

                                            <Card
                                                title="Total Courses"
                                                value={totalCourses}
                                                icon={BookOpen}
                                            />

                                            <Card
                                                title="Inactive Students"
                                                value={inactiveStudents}
                                                icon={UserX}
                                            />
                                        </div>

                                        {!loading && (
                                            <DashboardCharts
                                                students={students}
                                            />
                                        )}
                                    </div>
                                }
                            />

                            <Route
                                path="/students"
                                element={
                                    <StudentList
                                        students={students}
                                        setStudents={setStudents}
                                        loading={loading}
                                    />
                                }
                            />

                            <Route
                                path="/courses"
                                element={
                                    <div>
                                        <h1>Courses</h1>

                                        <div className="dashboard-cards">
                                            {[...new Set(
                                                students.map(s => s.course)
                                            )].map(course => (
                                                <Card
                                                    key={course}
                                                    title={course}
                                                    icon={BookOpen}
                                                    value={
                                                        students.filter(
                                                            s => s.course === course
                                                        ).length
                                                    }
                                                />
                                            ))}
                                        </div>
                                    </div>
                                }
                            />

                            <Route
                                path="/settings"
                                element={
                                    <div>
                                        <h1>Settings</h1>
                                        <p>Admin settings coming soon.</p>
                                    </div>
                                }
                            />
                        </Routes>
                    </main>
                </div>
            </div>
        </BrowserRouter>
    );
}

function App() {
    const [authenticated, setAuthenticated] = useState(null);

    useEffect(() => {
        let cancelled = false;

        async function checkAuth() {
            try {
                const response = await fetch(
                    "http://localhost:5001/api/auth/me",
                    {
                        credentials: "include"
                    }
                );

                if (!cancelled) {
                    setAuthenticated(response.ok);
                }

            } catch (error) {
                if (!cancelled) {
                    setAuthenticated(false);
                }
            }
        }

        function handleExpiredSession() {
            setAuthenticated(false);
        }

        window.addEventListener(
            "session-expired",
            handleExpiredSession
        );

        checkAuth();

        return () => {
            cancelled = true;

            window.removeEventListener(
                "session-expired",
                handleExpiredSession
            );
        };
    }, []);

    async function handleLogout() {
        try {
            const response = await fetch(
                "http://localhost:5001/api/auth/logout",
                {
                    method: "POST",
                    credentials: "include"
                }
            );

            if (!response.ok) {
                throw new Error("Logout failed");
            }

            setAuthenticated(false);

        } catch (error) {
            alert("Unable to log out");
        }
    }

    if (authenticated === null) {
        return <p>Loading...</p>;
    }

    if (!authenticated) {
        return <Login onLogin={() => setAuthenticated(true)} />;
    }

    return <DashboardApp onLogout={handleLogout} />;
}

export default App;
