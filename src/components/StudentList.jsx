
function StudentList() {
  const students = [
    {
      rollNo: 101,
      name: "Rahul Sharma",
      course: "B.Tech",
      status: "Active"
    },
    {
      rollNo: 102,
      name: "Priya Singh",
      course: "BCA",
      status: "Active"
    },
    {
      rollNo: 103,
      name: "Aman Verma",
      course: "B.Tech",
      status: "Active"
    }
  ];

  return (
    <div className="student-list">
      <h2>Student Records</h2>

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
          {students.map((student) => (
            <tr key={student.rollNo}>
              <td>{student.rollNo}</td>
              <td>{student.name}</td>
              <td>{student.course}</td>
              <td>{student.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default StudentList;
