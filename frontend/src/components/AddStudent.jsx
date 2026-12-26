
import { useState } from "react";

function AddStudent({ addStudent }) {
  const [name, setName] = useState("");
  const [rollNo, setRollNo] = useState("");
  const [course, setCourse] = useState("B.Tech");
  const [status, setStatus] = useState("Active");

  async function handleSubmit(e) {
    e.preventDefault();

    const newStudent = {
      name: name.trim(),
      rollNo: Number(rollNo),
      course,
      status
    };

    if (!newStudent.name) return;

    if (await addStudent(newStudent)) {
      setName("");
      setRollNo("");
      setCourse("B.Tech");
      setStatus("Active");
    }
  }

  return (
    <form className="student-form" onSubmit={handleSubmit}>
      <h2>Add New Student</h2>

      <input
        type="text"
        placeholder="Student Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />

      <input
        type="number"
        placeholder="Roll Number"
        value={rollNo}
        onChange={(e) => setRollNo(e.target.value)}
        min="1"
        required
      />

      <select
        value={course}
        onChange={(e) => setCourse(e.target.value)}
      >
        <option>B.Tech</option>
        <option>BCA</option>
        <option>MCA</option>
        <option>MBA</option>
      </select>

      <select
        value={status}
        onChange={(e) => setStatus(e.target.value)}
      >
        <option>Active</option>
        <option>Inactive</option>
      </select>

      <button type="submit">Add Student</button>
    </form>
  );
}

export default AddStudent;
