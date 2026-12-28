import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Card from "./components/Card";
import StudentList from "./components/StudentList";
import "./App.css";

const API_URL = "http://localhost:5001/api/students";

function App() {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchStudents() {
            try {
                const response = await fetch(API_URL);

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
            <Navbar />

            <div className="app-container">
                <Sidebar />

                <main className="main-content">
                    <Routes>

                        <Route path="/" element={
                            <div>
                                <h1>Welcome, Admin!</h1>
                                <p>Manage your students efficiently.</p>

                                <div className="dashboard-cards">
                                    <Card title="Total Students" value={totalStudents} />
                                    <Card title="Active Students" value={activeStudents} />
                                    <Card title="Total Courses" value={totalCourses} />
                                    <Card title="Inactive Students" value={inactiveStudents} />
                                </div>
                            </div>
                        } />

                        <Route path="/students" element={
                            <StudentList
                                students={students}
                                setStudents={setStudents}
                                loading={loading}
                            />
                        } />

                        <Route path="/courses" element={
                            <div>
                                <h1>Courses</h1>

                                <div className="dashboard-cards">
                                    {[...new Set(students.map(s => s.course))]
                                        .map(course => (
                                            <Card
                                                key={course}
                                                title={course}
                                                value={students.filter(
                                                    s => s.course === course
                                                ).length}
                                            />
                                        ))}
                                </div>
                            </div>
                        } />

                        <Route path="/settings" element={
                            <div>
                                <h1>Settings</h1>
                                <p>Admin settings coming soon.</p>
                            </div>
                        } />

                    </Routes>
                </main>
            </div>
        </div>
    </BrowserRouter>
);
}

export default App;
