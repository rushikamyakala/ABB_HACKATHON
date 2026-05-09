import { useEffect, useState } from "react";
import axios from "axios";

function History() {

  const [history, setHistory] = useState([]);

  useEffect(() => {

    axios.get("http://127.0.0.1:5000/history")
      .then((response) => {
        setHistory(response.data);
      });

  }, []);

  return (

    <div style={{
      color: "white"
    }}>

      <h1>Historical Metrics</h1>

      <table style={{
        width: "100%",
        borderCollapse: "collapse",
        marginTop: "30px"
      }}>

        <thead>

          <tr>

            <th style={tableStyle}>CPU</th>
            <th style={tableStyle}>Memory</th>
            <th style={tableStyle}>Status</th>
            <th style={tableStyle}>Prediction</th>

          </tr>

        </thead>

        <tbody>

          {history.map((item, index) => (

            <tr key={index}>

              <td style={tableStyle}>{item.cpu}%</td>
              <td style={tableStyle}>{item.memory}%</td>
              <td style={tableStyle}>{item.status}</td>
              <td style={tableStyle}>{item.prediction}</td>

            </tr>

          ))}

        </tbody>

      </table>

    </div>

  );
}

const tableStyle = {
  border: "1px solid gray",
  padding: "12px",
  textAlign: "center"
};

export default History;