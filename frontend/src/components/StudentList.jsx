import { Download } from "lucide-react";
import { apiFetch } from "../api.js";
import { useState } from "react";
import AddStudent from "./AddStudent";

const API_URL = "/api/students";

function StudentList({ students, setStudents, loading }) {
  const [editingStudent, setEditingStudent] = useState(null);
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  async function addStudent(newStudent) {
    try {
      const response = await apiFetch(API_URL, {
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
      const response = await apiFetch(`${API_URL}/${id}`, {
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
      const response = await apiFetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedStudent),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message);
        return false;
      }

      setStudents((prev) =>
        prev.map((student) => (student._id === id ? data : student)),
      );

      setEditingStudent(null);
      return true;
    } catch (error) {
      alert("Unable to update student");
      return false;
    }
  }

  const filteredStudents = students.filter((student) => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      student.name.toLowerCase().includes(query) ||
      String(student.rollNo).includes(query);

    const matchesCourse =
      courseFilter === "All" || student.course === courseFilter;

    const matchesStatus =
      statusFilter === "All" || student.status === statusFilter;

    return matchesSearch && matchesCourse && matchesStatus;
  });
  function exportCSV() {
    const headers = ["Roll No.", "Name", "Course", "Status"];

    const rows = filteredStudents.map((student) => [
      student.rollNo,
      student.name,
      student.course,
      student.status,
    ]);

    function escapeCSV(value) {
      let text = String(value ?? "");

      if (/^[\t\r\n]|^\s*[=+\-@＝＋－＠]/u.test(text)) {
        text = "'" + text;
      }

      return `"${text.replace(/"/g, '""')}"`;
    }

    const csvContent = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\r\n");

    const blob = new Blob(["\uFEFF", csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "student_records.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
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

      <div className="student-filters">
        <input
          type="text"
          placeholder="Search by name or roll number..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
        >
          <option value="All">All Courses</option>
          <option>B.Tech</option>
          <option>BCA</option>
          <option>MCA</option>
          <option>MBA</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option>Active</option>
          <option>Inactive</option>
        </select>

        <button
          type="button"
          onClick={() => {
            setSearch("");
            setCourseFilter("All");
            setStatusFilter("All");
          }}
        >
          Reset
        </button>

        <button
          type="button"
          className="export-btn"
          onClick={exportCSV}
          disabled={filteredStudents.length === 0 || loading}
        >
          <Download size={17} />
          Export CSV
        </button>
      </div>

      {loading ? (
        <p>Loading students...</p>
      ) : (
        <div className="table-container">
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
              {filteredStudents.map((student) => (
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

              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan={5}>No students found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default StudentList;
