function Analytics() {

  return (

    <div style={{
      padding: "30px",
      color: "white"
    }}>

      <h1>Analytics Dashboard</h1>

      <div style={{
        display: "flex",
        gap: "20px",
        marginTop: "30px",
        flexWrap: "wrap"
      }}>

        <div style={cardStyle}>
          <h2>Monthly Requests</h2>
          <h1>12,450</h1>
        </div>

        <div style={cardStyle}>
          <h2>Server Uptime</h2>
          <h1>99.9%</h1>
        </div>

        <div style={cardStyle}>
          <h2>Anomalies Detected</h2>
          <h1>27</h1>
        </div>

      </div>

    </div>

  );
}

const cardStyle = {
  backgroundColor: "#1e293b",
  padding: "30px",
  borderRadius: "15px",
  width: "250px"
};

export default Analytics;