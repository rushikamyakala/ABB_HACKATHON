from flask import Flask, jsonify
from flask_cors import CORS
import random
import numpy as np

from sklearn.ensemble import IsolationForest
from pymongo import MongoClient

app = Flask(__name__)
CORS(app)

client = MongoClient("mongodb://localhost:27017/")

db = client["smart_monitoring"]

metrics_collection = db["metrics"]

model = IsolationForest(contamination=0.2)

training_data = np.array([
    [40],
    [45],
    [50],
    [55],
    [60],
    [65],
    [70],
    [75]
])

model.fit(training_data)

@app.route('/metrics')
def metrics():

    cpu = random.randint(40, 95)
    memory = random.randint(30, 90)

    prediction_value = model.predict(np.array([[cpu]]))

    if prediction_value[0] == -1:
        status = "Critical"
        prediction = "AI Detected Anomaly"
    elif cpu > 70:
        status = "Warning"
        prediction = "High CPU Usage"
    else:
        status = "Healthy"
        prediction = "System Stable"

    pods = [
        {
            "name": "auth-service",
            "cpu": f"{random.randint(20, 90)}%",
            "memory": f"{random.randint(20, 80)}%",
            "status": "Running"
        },
        {
            "name": "payment-service",
            "cpu": f"{random.randint(20, 90)}%",
            "memory": f"{random.randint(20, 80)}%",
            "status": "Running"
        },
        {
            "name": "database-service",
            "cpu": f"{random.randint(20, 90)}%",
            "memory": f"{random.randint(20, 80)}%",
            "status": "Running"
        }
    ]

    data = {
        "cpu": f"{cpu}%",
        "memory": f"{memory}%",
        "status": status,
        "prediction": prediction,
        "pods": pods
    }

    metrics_collection.insert_one({
        "cpu": cpu,
        "memory": memory,
        "status": status,
        "prediction": prediction
    })

    return jsonify(data)

@app.route('/history')
def history():

    records = []

    for item in metrics_collection.find().sort("_id", -1).limit(20):

        records.append({
            "cpu": item["cpu"],
            "memory": item["memory"],
            "status": item["status"],
            "prediction": item["prediction"]
        })

    return jsonify(records)

if __name__ == '__main__':
    app.run(debug=True)