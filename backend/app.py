from flask import Flask, jsonify
from flask_cors import CORS
from flask_socketio import SocketIO
import random
import numpy as np
import smtplib
import threading
import time

from email.mime.text import MIMEText

from sklearn.ensemble import IsolationForest
from pymongo import MongoClient

app = Flask(__name__)
CORS(app)

socketio = SocketIO(app, cors_allowed_origins="*")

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

EMAIL_ADDRESS = "YOUR_GMAIL@gmail.com"
EMAIL_PASSWORD = "YOUR_APP_PASSWORD"

def send_email_alert(cpu):

    msg = MIMEText(
        f"Critical CPU Usage Detected: {cpu}%"
    )

    msg["Subject"] = "Smart Monitoring Alert"
    msg["From"] = EMAIL_ADDRESS
    msg["To"] = EMAIL_ADDRESS

    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as smtp:

        smtp.login(
            EMAIL_ADDRESS,
            EMAIL_PASSWORD
        )

        smtp.send_message(msg)

def generate_metrics():

    while True:

        cpu = random.randint(40, 95)
        memory = random.randint(30, 90)

        prediction_value = model.predict(np.array([[cpu]]))

        if prediction_value[0] == -1:

            status = "Critical"
            prediction = "AI Detected Anomaly"

            try:
                send_email_alert(cpu)
            except:
                pass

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

        socketio.emit("metrics_update", data)

        time.sleep(2)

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

    thread = threading.Thread(target=generate_metrics)
    thread.daemon = True
    thread.start()

    socketio.run(app, debug=True)