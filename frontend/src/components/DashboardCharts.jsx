
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer
} from "recharts";

function DashboardCharts({ students }) {

    const courses = [...new Set(
        students.map(student => student.course)
    )];

    const courseData = courses.map(course => ({
        name: course,
        students: students.filter(
            student => student.course === course
        ).length
    }));

    const statusData = [
        {
            name: "Active",
            value: students.filter(
                student => student.status === "Active"
            ).length
        },
        {
            name: "Inactive",
            value: students.filter(
                student => student.status === "Inactive"
            ).length
        }
    ];

    const colors = ["#111111", "#bcbcbc"];

    if (students.length === 0) {
        return <p className="chart-empty">No student data available.</p>;
    }

    return (
        <div className="dashboard-charts">

            <div className="chart-card">
                <h2>Course Distribution</h2>

                <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={courseData}>
                        <CartesianGrid
                            stroke="#e5e5e5"
                            vertical={false}
                        />

                        <XAxis dataKey="name" />

                        <YAxis allowDecimals={false} />

                        <Tooltip />

                        <Bar
                            dataKey="students"
                            fill="#111111"
                            radius={[5, 5, 0, 0]}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            <div className="chart-card">
                <h2>Student Status</h2>

                <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                        <Pie
                            data={statusData}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={60}
                            outerRadius={90}
                            paddingAngle={2}
                        >
                            {statusData.map((entry, index) => (
                                <Cell
                                    key={entry.name}
                                    fill={colors[index]}
                                />
                            ))}
                        </Pie>

                        <Tooltip />
                    </PieChart>
                </ResponsiveContainer>

                <div className="chart-legend">
                    <span>● Active: {statusData[0].value}</span>
                    <span>○ Inactive: {statusData[1].value}</span>
                </div>
            </div>

        </div>
    );
}

export default DashboardCharts;
