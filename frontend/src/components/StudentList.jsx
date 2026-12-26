import { useState, useEffect } from "react";
import AddStudent from "./AddStudent";

const API_URL = "http://localhost:5001/api/students";

function StudentList() {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);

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

    useEffect(() => {
        fetchStudents();
    }, []);

    async function addStudent(newStudent) {
        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(newStudent)
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return false;
            }

            setStudents(prev => [...prev, data]);
            return true;

        } catch (error) {
            alert("Unable to connect to backend");
            return false;
        }
    }

    return (
        <div className="student-list">
            <h2>Student Records</h2>

            <AddStudent addStudent={addStudent} />

            {loading ? (
                <p>Loading students...</p>
            ) : (
                <table>
                    <thead>
                        <tr>
                            <th>Roll No.</th>
                            <th>Name</th>
                            <th>Course</th>
                            <th>Status</th>
                        </tr>
                    </thead>

                    <tbody>
                        {students.map(student => (
                            <tr key={student._id}>
                                <td>{student.rollNo}</td>
                                <td>{student.name}</td>
                                <td>{student.course}</td>
                                <td>{student.status}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default StudentList;