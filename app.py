from flask import Flask, render_template, request, jsonify
import pickle
import numpy as np
import os
import json

app = Flask(__name__)

# Constants
MODEL_PATH = 'model/disease_model.pkl'
ENCODER_PATH = 'model/label_encoder.pkl'
SYMPTOMS_PATH = 'model/symptoms.pkl'
METRICS_PATH = 'model/metrics.json'

# Global variables for model assets
model = None
encoder = None
symptoms_list = None
metrics_data = None

def load_assets():
    global model, encoder, symptoms_list, metrics_data
    if os.path.exists(MODEL_PATH) and os.path.exists(ENCODER_PATH) and os.path.exists(SYMPTOMS_PATH):
        with open(MODEL_PATH, 'rb') as f:
            model = pickle.load(f)
        with open(ENCODER_PATH, 'rb') as f:
            encoder = pickle.load(f)
        with open(SYMPTOMS_PATH, 'rb') as f:
            symptoms_list = pickle.load(f)
        if os.path.exists(METRICS_PATH):
            with open(METRICS_PATH, 'r') as f:
                metrics_data = json.load(f)
        print("✅ Assets loaded successfully.")
    else:
        print("❌ Error: Model assets not found. Please run train.py first.")

# Load assets at startup
load_assets()

@app.route('/')
def index():
    return render_template('index.html', symptoms=symptoms_list)

@app.route('/predict', methods=['POST'])
def predict():
    if model is None or encoder is None or symptoms_list is None:
        return jsonify({'error': 'Model not loaded'}), 500
    
    data = request.json
    selected_symptoms = data.get('symptoms', [])
    
    if not selected_symptoms:
        return jsonify({'error': 'No symptoms selected'}), 400
    
    # Create input vector (binary)
    input_vector = np.zeros(len(symptoms_list))
    for symptom in selected_symptoms:
        if symptom in symptoms_list:
            index = symptoms_list.index(symptom)
            input_vector[index] = 1
    
    # Get probabilities
    probs = model.predict_proba([input_vector])[0]
    
    # Get top 3
    top_indices = np.argsort(probs)[-3:][::-1]
    top_3_results = []
    
    for idx in top_indices:
        top_3_results.append({
            'disease': str(encoder.inverse_transform([idx])[0]),
            'probability': float(probs[idx])
        })
    
    return jsonify({
        'top_3': top_3_results,
        'selected_symptoms': selected_symptoms
    })

@app.route('/result')
def result():
    disease = request.args.get('disease', 'Unknown')
    symptoms = request.args.get('symptoms', '').split(',')
    # Optional: pass confidence matrix via query or re-calculate
    return render_template('result.html', disease=disease, symptoms=symptoms)

@app.route('/report')
def report():
    if metrics_data is None:
        return "Metrics not found. Run training first.", 500
    return render_template('report.html', metrics=metrics_data)

@app.route('/about')
def about():
    return render_template('about.html')

if __name__ == '__main__':
    app.run(debug=True, port=5001)
