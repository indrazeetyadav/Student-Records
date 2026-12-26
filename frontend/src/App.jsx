import StudentList from "./components/StudentList";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Card from "./components/Card";
import "./App.css";

function App() {
  return (
    <div>
      <Navbar />

      <div className="app-container">
        <Sidebar />

        <main className="main-content">
          <h1>Welcome, Admin!</h1>
          <p>Manage your students efficiently.</p>

          <div className="dashboard-cards">
            <Card title="Total Stuudent" value = {120} />
            <Card title="Active Student" value={110}/>
            <Card title="Course" value={5}/>
            <Card title="Department" value={8}/>
          </div>
          <StudentList />
        </main>
      </div>
    </div>
  );
}

export default App;
