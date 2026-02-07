# Post-Discharge Recovery Monitoring Assistant

A comprehensive web application designed to bridge the gap between hospital discharge and full recovery. This system enables patients to log their daily vitals and symptoms while providing doctors with a real-time dashboard powered by AI to monitor patient risk levels and recovery trends.

## 🚀 Features

### For Patients
*   **Intuitive Setup**: Easy on-boarding with surgery details and profile creation.
*   **Daily Check-ins**: Simple interface to log Pain Levels, Body Temperature, Heart Rate, and Activity Levels.
*   **Visual Progress**: Charts and summaries to track personal recovery.

### For Doctors
*   **Secure Portal**: Role-based authentication (Doctor Login) to access patient records.
*   **Real-Time Dashboard**:
    *   **Risk Stratification**: Patients are automatically categorized by risk (Green/Yellow/Red) based on vitals.
    *   **Live Updates**: "Background Pipeline" simulates real-time data ingestion for active monitoring.
*   **AI Insights**: Integrated **Groq AI** analyzes patient data trends to generate clinical summaries and risk assessments (e.g., "Rising sharp pain with fever indicates potential infection").
*   **Patient Details**: detailed view of history, vitals charts, and AI-generated action items.

## 🛠️ Technical Stack
*   **Frontend**: React + Vite (Fast, modern UI development)
*   **State Management**: Zustand (Lightweight, persisted state)
*   **Styling**: Plain CSS / Inline Styles (Custom, premium aesthetics)
*   **AI Integration**: Groq API (Llama-3 model for clinical text analysis)
*   **Icons**: Lucide React

## ⚡ Quick Start

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/Yaswanthbhathrasamy/Post_Discharge_Recovery_Monitoring_Assistant.git
    cd Post_Discharge_Recovery_Monitoring_Assistant
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Configure Environment**:
    Create a `.env` file in the root directory and add your Groq API Key:
    ```env
    VITE_GROQ_API_KEY=your_groq_api_key_here
    ```

4.  **Run the application**:
    ```bash
    npm run dev
    ```

## 🔐 Credentials (Demo)
*   **Doctor Login**:
    *   Username: `chief`
    *   Password: `chief123`

## 🧠 Background Pipeline
The app includes a `BackgroundPipeline` service that runs while the application is open. It simulates incoming data from "connected devices" (mock patients) and triggers AI analysis automatically when significant changes occur.
