
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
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
        </main>
      </div>
    </div>
  );
}

export default App;
