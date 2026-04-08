import pandas as pd
import numpy as np
import pickle
import os
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score
import json

def train_model():
    print("🚀 Starting training process...")
    
    # Paths
    train_path = 'dataset/Training.csv'
    test_path = 'dataset/Testing.csv'
    model_dir = 'model'
    
    if not os.path.exists(model_dir):
        os.makedirs(model_dir)

    # Load data
    train_data = pd.read_csv(train_path)
    test_data = pd.read_csv(test_path)
    
    # Drop any empty columns
    train_data = train_data.loc[:, ~train_data.columns.str.contains('^Unnamed')]
    test_data = test_data.loc[:, ~test_data.columns.str.contains('^Unnamed')]
    
    # Features and Target
    X_train = train_data.drop('prognosis', axis=1)
    y_train = train_data['prognosis']
    
    X_test = test_data.drop('prognosis', axis=1)
    y_test = test_data['prognosis']

    # Encode labels
    le = LabelEncoder()
    y_train_encoded = le.fit_transform(y_train)
    y_test_encoded = le.transform(y_test)

    # Initialize and train Random Forest
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X_train, y_train_encoded)

    # Evaluate
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test_encoded, y_pred)
    report = classification_report(y_test_encoded, y_pred, target_names=le.classes_, output_dict=True)
    conf_matrix = confusion_matrix(y_test_encoded, y_pred).tolist()

    print(f"✅ Training complete! Accuracy: {accuracy * 100:.2f}%")

    # Calculate Top 15 Feature Importances
    importances = model.feature_importances_
    indices = np.argsort(importances)[::-1]
    feature_names = X_train.columns.tolist()
    top_features = [{"feature": feature_names[idx], "importance": float(importances[idx])} for idx in indices[:15]]

    # Save metrics for Academic Report
    metrics = {
        'accuracy': accuracy,
        'report': report,
        'confusion_matrix': conf_matrix,
        'classes': le.classes_.tolist(),
        'top_features': top_features
    }
    with open(os.path.join(model_dir, 'metrics.json'), 'w') as f:
        json.dump(metrics, f)

    # Save model and encoder
    with open(os.path.join(model_dir, 'disease_model.pkl'), 'wb') as f:
        pickle.dump(model, f)
    
    with open(os.path.join(model_dir, 'label_encoder.pkl'), 'wb') as f:
        pickle.dump(le, f)
    
    # Save the feature names (symptoms) to a text file for frontend use
    symptoms = X_train.columns.tolist()
    with open(os.path.join(model_dir, 'symptoms.pkl'), 'wb') as f:
        pickle.dump(symptoms, f)

    print(f"📦 Model assets saved in '{model_dir}/'")

if __name__ == "__main__":
    train_model()
