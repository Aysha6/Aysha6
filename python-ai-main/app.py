from flask import Flask, request, jsonify
import numpy as np
import pandas as pd
import joblib
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from flask_cors import CORS
import os

app = Flask(__name__) 
CORS(app)

# Move these to environment variables or separate config file
MODEL_FILE = 'heart_disease_model.pkl'
SCALER_FILE = 'scaler.pkl'
DATA_FILE = 'data.csv'

# Load model and scaler lazily only when needed
model = None
scaler = None

def load_model():
    global model, scaler
    if model is None and os.path.exists(MODEL_FILE):
        model = joblib.load(MODEL_FILE)
    if scaler is None and os.path.exists(SCALER_FILE):
        scaler = joblib.load(SCALER_FILE)
    return model, scaler

@app.route('/train', methods=['POST'])
def train():
    """Train the heart disease prediction model."""
    global model, scaler

    if not os.path.exists(DATA_FILE):
        return jsonify({"error": "Dataset file 'data.csv' not found."}), 400

    try:
        # Load dataset
        heart_data = pd.read_csv(DATA_FILE)

        # Check if 'target' column exists
        if 'target' not in heart_data.columns:
            return jsonify({"error": "'target' column not found in dataset."}), 400

        # Separate features and target
        X = heart_data.drop(columns=['target'], axis=1)
        Y = heart_data['target']

        # Feature scaling
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)

        # Train logistic regression model
        model = LogisticRegression()
        model.fit(X_scaled, Y)

        # Save model and scaler
        joblib.dump(model, MODEL_FILE)
        joblib.dump(scaler, SCALER_FILE)

        return jsonify({"message": "Model trained and saved successfully!"})
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@app.route('/predict', methods=['POST'])
def predict():
    """Predict heart disease based on input features."""
    try:
        model, scaler = load_model()
        # Get input data
        input_data = request.json.get("input_data")
        
        if not input_data or len(input_data) != 13:
            return jsonify({"error": "Invalid input data. Expected 13 features."}), 400

        # Convert input to NumPy array and scale
        input_array = np.array(input_data).reshape(1, -1)
        input_scaled = scaler.transform(input_array)

        # Make prediction
        prediction = model.predict(input_scaled)[0]
        probability = model.predict_proba(input_scaled).tolist()

        # Fix the result message
        result = "The person has heart disease" if prediction == 1 else "The person does not have heart disease"

        return jsonify({"error": False, "message": result, "probability": probability})
    except Exception as e:
        return jsonify({"error": True, "message": str(e)}), 400     

if __name__ == '__main__':
    app.run(debug=True)
