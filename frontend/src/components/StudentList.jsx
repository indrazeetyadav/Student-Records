import { useState, useEffect } from "react";
import AddStudent from "./AddStudent";

const API_URL = "http://localhost:5001/api/students";

function StudentList() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingStudent, setEditingStudent] = useState(null);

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
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newStudent),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message);
        return false;
      }

      setStudents((prev) => [...prev, data]);
      return true;
    } catch (error) {
      alert("Unable to connect to backend");
      return false;
    }
  }

  async function deleteStudent(id) {
    if (!window.confirm("Are you sure you want to delete this student?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Unable to delete student");
      }

      setStudents((prev) => prev.filter((student) => student._id !== id));
    } catch (error) {
      alert(error.message);
    }
  }

  async function updateStudent(id, updatedStudent) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(updatedStudent)
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message);
            return false;
        }

        setStudents(prev =>
            prev.map(student =>
                student._id === id ? data : student
            )
        );

        setEditingStudent(null);
        return true;

    } catch (error) {
        alert("Unable to update student");
        return false;
    }
}

  return (
    <div className="student-list">
      <h2>Student Records</h2>

      <AddStudent
    key={editingStudent?._id || "new"}
    addStudent={addStudent}
    editingStudent={editingStudent}
    updateStudent={updateStudent}
    cancelEdit={() => setEditingStudent(null)}
/>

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
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {students.map((student) => (
              <tr key={student._id}>
                <td>{student.rollNo}</td>
                <td>{student.name}</td>
                <td>{student.course}</td>
                <td>{student.status}</td>

                <td>
                  <button
                    className="edit-btn"
                    onClick={() => setEditingStudent(student)}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => deleteStudent(student._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default StudentList;
