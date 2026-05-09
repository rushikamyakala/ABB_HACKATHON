import ReactFlow from "reactflow";
import "reactflow/dist/style.css";

import { useEffect, useState } from "react";
import axios from "axios";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

const tableStyle = {
  border: "1px solid gray",
  padding: "12px",
  textAlign: "center"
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

function App() {

  const [data, setData] = useState({});
  const [chartData, setChartData] = useState([]);

  useEffect(() => {

    const fetchData = () => {

      axios.get("http://127.0.0.1:5000/metrics")
        .then((response) => {

          setData(response.data);

          const cpuValue = parseInt(response.data.cpu);
          const memoryValue = parseInt(response.data.memory);

          setChartData((prevData) => [

            ...prevData.slice(-9),

            {
              time: new Date().toLocaleTimeString(),
              cpu: cpuValue,
              memory: memoryValue
            }

          ]);

        });

    };

    fetchData();

    const interval = setInterval(fetchData, 2000);

    return () => clearInterval(interval);

  }, []);

  return (

    <div style={{
      backgroundColor: "#0f172a",
      minHeight: "100vh",
      padding: "30px",
      color: "white",
      fontFamily: "Arial"
    }}>

      <h1 style={{
        textAlign: "center",
        marginBottom: "40px"
      }}>
        Smart Cloud Monitoring Dashboard
      </h1>

      {
        data.status === "Critical" && (

          <div style={{
            backgroundColor: "#7f1d1d",
            color: "white",
            padding: "15px",
            borderRadius: "10px",
            marginBottom: "30px",
            textAlign: "center",
            fontSize: "20px",
            fontWeight: "bold",
            border: "2px solid red"
          }}>

            🚨 ALERT: High CPU Usage Detected! Possible Server Overload!

          </div>

        )
      }

      <div style={{
        display: "flex",
        justifyContent: "center",
        gap: "30px",
        flexWrap: "wrap"
      }}>

        <div style={{
          backgroundColor: "#1e293b",
          padding: "30px",
          borderRadius: "15px",
          width: "250px"
        }}>
          <h2>CPU Usage</h2>

          <h1 style={{
            color: "#38bdf8"
          }}>
            {data.cpu}
          </h1>
        </div>

        <div style={{
          backgroundColor: "#1e293b",
          padding: "30px",
          borderRadius: "15px",
          width: "250px"
        }}>
          <h2>Memory Usage</h2>

          <h1 style={{
            color: "#4ade80"
          }}>
            {data.memory}
          </h1>
        </div>

        <div style={{
          backgroundColor: "#1e293b",
          padding: "30px",
          borderRadius: "15px",
          width: "300px"
        }}>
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
        </div>

      </div>

      <div style={{
        backgroundColor: "#1e293b",
        marginTop: "50px",
        padding: "20px",
        borderRadius: "15px"
      }}>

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

      </div>

      <div style={{
        backgroundColor: "#1e293b",
        marginTop: "40px",
        padding: "20px",
        borderRadius: "15px"
      }}>

        <h2 style={{
          marginBottom: "20px"
        }}>
          Kubernetes Pod Monitoring
        </h2>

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

      </div>

      <div style={{
        backgroundColor: "#1e293b",
        marginTop: "40px",
        padding: "20px",
        borderRadius: "15px"
      }}>

        <h2 style={{
          marginBottom: "20px"
        }}>
          Service Dependency Mapping
        </h2>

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

      </div>

    </div>
  );
}

export default App;