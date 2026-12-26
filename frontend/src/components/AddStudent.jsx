
import { useState } from "react";

function AddStudent({
    addStudent,
    editingStudent,
    updateStudent,
    cancelEdit
}) {
    const [name, setName] = useState(editingStudent?.name || "");
    const [rollNo, setRollNo] = useState(editingStudent?.rollNo || "");
    const [course, setCourse] = useState(editingStudent?.course || "B.Tech");
    const [status, setStatus] = useState(editingStudent?.status || "Active");

    async function handleSubmit(e) {
        e.preventDefault();

        const student = {
            name: name.trim(),
            rollNo: Number(rollNo),
            course,
            status
        };

        if (!student.name) return;

        let success;

        if (editingStudent) {
            success = await updateStudent(editingStudent._id, student);
        } else {
            success = await addStudent(student);
        }

        if (success) {
            setName("");
            setRollNo("");
            setCourse("B.Tech");
            setStatus("Active");
        }
    }

    return (
        <form className="student-form" onSubmit={handleSubmit}>
            <h2>
                {editingStudent ? "Edit Student" : "Add New Student"}
            </h2>

            <input
                type="text"
                placeholder="Student Name"
                value={name}
                onChange={e => setName(e.target.value)}
                required
            />

            <input
                type="number"
                placeholder="Roll Number"
                value={rollNo}
                onChange={e => setRollNo(e.target.value)}
                min="1"
                required
            />

            <select
                value={course}
                onChange={e => setCourse(e.target.value)}
            >
                <option>B.Tech</option>
                <option>BCA</option>
                <option>MCA</option>
                <option>MBA</option>
            </select>

            <select
                value={status}
                onChange={e => setStatus(e.target.value)}
            >
                <option>Active</option>
                <option>Inactive</option>
            </select>

            <button type="submit">
                {editingStudent ? "Update Student" : "Add Student"}
            </button>

            {editingStudent && (
                <button type="button" onClick={cancelEdit}>
                    Cancel
                </button>
            )}
        </form>
    );
}

export default AddStudent;
