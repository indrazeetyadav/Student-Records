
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
        <div>
            <Navbar />

            <div className="app-container">
                <Sidebar />

                <main className="main-content">
                    <h1>Welcome, Admin!</h1>
                    <p>Manage your students efficiently.</p>

                    <div className="dashboard-cards">
                        <Card title="Total Students" value={totalStudents} />
                        <Card title="Active Students" value={activeStudents} />
                        <Card title="Total Courses" value={totalCourses} />
                        <Card title="Inactive Students" value={inactiveStudents} />
                    </div>

                    <StudentList
                        students={students}
                        setStudents={setStudents}
                        loading={loading}
                    />
                </main>
            </div>
        </div>
    );
}

export default App;
