import ReactFlow from "reactflow";
import "reactflow/dist/style.css";

import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

import {
  BrowserRouter,
  Routes,
  Route,
  Link
} from "react-router-dom";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

import jsPDF from "jspdf";
import html2canvas from "html2canvas";

import { motion } from "framer-motion";

import Login from "./components/Login";
import Analytics from "./components/Analytics";
import History from "./components/History";

const socket = io(process.env.REACT_APP_API_URL);

const tableStyle = {
  border: "1px solid gray",
  padding: "12px",
  textAlign: "center"
};

const analyticsCard = {
  backgroundColor: "#1e293b",
  padding: "25px",
  borderRadius: "15px",
  width: "220px",
  textAlign: "center",
  boxShadow: "0px 0px 10px rgba(0,0,0,0.5)"
};

const nodes = [
  {
    id: "1",
    data: { label: "Frontend Service" },
    position: { x: 100, y: 100 }
  },

  {
    id: "2",
    data: { label: "Auth Service" },
    position: { x: 400, y: 100 }
  },

  {
    id: "3",
    data: { label: "Database Service" },
    position: { x: 700, y: 100 }
  }
];

const edges = [
  {
    id: "e1-2",
    source: "1",
    target: "2",
    animated: true
  },

  {
    id: "e2-3",
    source: "2",
    target: "3",
    animated: true
  }
];

function Dashboard({ data, chartData }) {

  const dashboardRef = useRef();

  const downloadPDF = () => {

    html2canvas(dashboardRef.current).then((canvas) => {

      const imgData = canvas.toDataURL("image/png");

      const pdf = new jsPDF();

      pdf.addImage(
        imgData,
        "PNG",
        0,
        0,
        210,
        120
      );

      pdf.save("SmartMonitoringReport.pdf");

    });

  };

  return (

    <motion.div
      ref={dashboardRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1 }}
    >

      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
      }}>

        <h1 style={{
          marginBottom: "40px"
        }}>
          Smart Cloud Monitoring Dashboard
        </h1>

        <button
          onClick={downloadPDF}
          style={{
            backgroundColor: "#38bdf8",
            color: "white",
            border: "none",
            padding: "12px 20px",
            borderRadius: "10px",
            cursor: "pointer",
            height: "50px"
          }}
        >
          Download PDF
        </button>

      </div>

      <div style={{
        display: "flex",
        justifyContent: "center",
        gap: "20px",
        flexWrap: "wrap",
        marginBottom: "40px"
      }}>

        {
          [
            {
              title: "Total Pods",
              value: data.pods ? data.pods.length : 0
            },
            {
              title: "System Health",
              value:
                data.status === "Healthy"
                  ? "98%"
                  : data.status === "Warning"
                  ? "75%"
                  : "45%"
            },
            {
              title: "Critical Alerts",
              value:
                data.status === "Critical"
                  ? "1"
                  : "0"
            },
            {
              title: "Average CPU",
              value: data.cpu
            }
          ].map((card, index) => (

            <motion.div
              key={index}
              whileHover={{ scale: 1.05 }}
              style={analyticsCard}
            >

              <h3>{card.title}</h3>
              <h1>{card.value}</h1>

            </motion.div>

          ))
        }

      </div>

      {
        data.status === "Critical" && (

          <motion.div
            animate={{
              scale: [1, 1.02, 1]
            }}
            transition={{
              repeat: Infinity,
              duration: 1
            }}
            style={{
              backgroundColor: "#7f1d1d",
              color: "white",
              padding: "15px",
              borderRadius: "10px",
              marginBottom: "30px",
              textAlign: "center",
              fontSize: "20px",
              fontWeight: "bold",
              border: "2px solid red"
            }}
          >

            🚨 ALERT: High CPU Usage Detected!

          </motion.div>

        )
      }

      <div style={{
        display: "flex",
        justifyContent: "center",
        gap: "30px",
        flexWrap: "wrap"
      }}>

        <motion.div
          whileHover={{ scale: 1.05 }}
          style={analyticsCard}
        >

          <h2>CPU Usage</h2>

          <h1 style={{
            color: "#38bdf8"
          }}>
            {data.cpu}
          </h1>

        </motion.div>

        <motion.div
          whileHover={{ scale: 1.05 }}
          style={analyticsCard}
        >

          <h2>Memory Usage</h2>

          <h1 style={{
            color: "#4ade80"
          }}>
            {data.memory}
          </h1>

        </motion.div>

        <motion.div
          whileHover={{ scale: 1.05 }}
          style={analyticsCard}
        >

          <h2>AI Prediction</h2>

          <h3 style={{
            color:
              data.status === "Critical"
                ? "red"
                : data.status === "Warning"
                ? "orange"
                : "#4ade80"
          }}>
            {data.prediction}
          </h3>

        </motion.div>

      </div>

      <motion.div
        whileHover={{ scale: 1.01 }}
        style={{
          backgroundColor: "#1e293b",
          marginTop: "50px",
          padding: "20px",
          borderRadius: "15px"
        }}
      >

        <h2 style={{
          textAlign: "center",
          marginBottom: "20px"
        }}>
          Real-Time System Metrics
        </h2>

        <ResponsiveContainer width="100%" height={400}>

          <LineChart data={chartData}>

            <CartesianGrid strokeDasharray="3 3" />

            <XAxis dataKey="time" />

            <YAxis />

            <Tooltip />

            <Line
              type="monotone"
              dataKey="cpu"
              stroke="#38bdf8"
              strokeWidth={3}
            />

            <Line
              type="monotone"
              dataKey="memory"
              stroke="#4ade80"
              strokeWidth={3}
            />

          </LineChart>

        </ResponsiveContainer>

      </motion.div>

      <motion.div
        whileHover={{ scale: 1.01 }}
        style={{
          backgroundColor: "#1e293b",
          marginTop: "40px",
          padding: "20px",
          borderRadius: "15px"
        }}
      >

        <h2>Kubernetes Pod Monitoring</h2>

        <table style={{
          width: "100%",
          borderCollapse: "collapse"
        }}>

          <thead>

            <tr>
              <th style={tableStyle}>Pod Name</th>
              <th style={tableStyle}>CPU</th>
              <th style={tableStyle}>Memory</th>
              <th style={tableStyle}>Status</th>
            </tr>

          </thead>

          <tbody>

            {data.pods && data.pods.map((pod, index) => (

              <tr key={index}>
                <td style={tableStyle}>{pod.name}</td>
                <td style={tableStyle}>{pod.cpu}</td>
                <td style={tableStyle}>{pod.memory}</td>
                <td style={tableStyle}>{pod.status}</td>
              </tr>

            ))}

          </tbody>

        </table>

      </motion.div>

      <motion.div
        whileHover={{ scale: 1.01 }}
        style={{
          backgroundColor: "#1e293b",
          marginTop: "40px",
          padding: "20px",
          borderRadius: "15px"
        }}
      >

        <h2>Service Dependency Mapping</h2>

        <div style={{
          height: "300px",
          backgroundColor: "white",
          borderRadius: "10px"
        }}>

          <ReactFlow
            nodes={nodes}
            edges={edges}
            fitView
          />

        </div>

      </motion.div>

    </motion.div>

  );
}

function App() {

  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [data, setData] = useState({});
  const [chartData, setChartData] = useState([]);

  useEffect(() => {

    socket.on("metrics_update", (response) => {

      setData(response);

      const cpuValue = parseInt(response.cpu);
      const memoryValue = parseInt(response.memory);

      setChartData((prevData) => [

        ...prevData.slice(-9),

        {
          time: new Date().toLocaleTimeString(),
          cpu: cpuValue,
          memory: memoryValue
        }

      ]);

    });

    return () => {
      socket.off("metrics_update");
    };

  }, []);

  if (!isLoggedIn) {
    return <Login setIsLoggedIn={setIsLoggedIn} />;
  }

  return (

    <BrowserRouter>

      <div style={{
        display: "flex",
        backgroundColor: "#0f172a",
        minHeight: "100vh",
        color: "white",
        fontFamily: "Arial"
      }}>

        <motion.div
          initial={{ x: -100 }}
          animate={{ x: 0 }}
          transition={{ duration: 0.8 }}
          style={{
            width: "250px",
            backgroundColor: "#1e293b",
            padding: "20px"
          }}
        >

          <h2>Navigation</h2>

          <div style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            marginTop: "30px"
          }}>

            <Link to="/" style={linkStyle}>
              Dashboard
            </Link>

            <Link to="/analytics" style={linkStyle}>
              Analytics
            </Link>

            <Link to="/history" style={linkStyle}>
              History
            </Link>

          </div>

        </motion.div>

        <div style={{
          flex: 1,
          padding: "30px"
        }}>

          <Routes>

            <Route
              path="/"
              element={
                <Dashboard
                  data={data}
                  chartData={chartData}
                />
              }
            />

            <Route
              path="/analytics"
              element={<Analytics />}
            />

            <Route
              path="/history"
              element={<History />}
            />

          </Routes>

        </div>

      </div>

    </BrowserRouter>

  );
}

const linkStyle = {
  color: "white",
  textDecoration: "none",
  fontSize: "18px"
};

export default App;