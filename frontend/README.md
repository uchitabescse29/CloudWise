# ☁️ CloudWise – Smart Cloud Cost & Architecture Advisor

**CloudWise** is a web-based cloud cost estimation and architecture recommendation platform designed to help startups choose the right cloud solution according to their workload, infrastructure requirements, and budget.

It compares different cloud service models, estimates monthly expenses, recommends suitable cloud architectures, and simulates elasticity to help users make informed cloud adoption decisions.

## 🚀 Live Demo

- **Frontend:** https://cloud-wise-ashy-zeta.vercel.app
- **Backend:** https://cloudwise-backend-z0r6.onrender.com
- **GitHub Repository:** https://github.com/uchitabescse29/CloudWise

## ✨ Key Features

### 1. Cloud Cost Comparison
- Compares five infrastructure options:
  - On-demand IaaS
  - Reserved IaaS
  - PaaS
  - SaaS
  - On-premise infrastructure
- Displays separate compute, storage, and data transfer costs.
- Calculates estimated monthly expenses for a 30-day billing period.

### 2. Cloud Architecture Recommendation
- Analyzes workload requirements.
- Recommends a suitable cloud service model.
- Suggests an appropriate deployment model.
- Provides reasons behind the recommendations.

### 3. Elasticity Simulator
- Simulates workload variations over a 24-hour period.
- Calculates required instances based on traffic.
- Compares dynamic scaling with fixed peak provisioning.
- Estimates over-provisioning waste and potential savings.
- Calculates possible SLA breach hours considering scale-up delay.

### 4. Workload Analysis
Users can provide:
- Application workload type
- Monthly users
- Peak requests per second
- Traffic pattern
- Storage requirements
- Data transfer requirements
- OS-level control requirements
- Campus data residency requirements

### 5. Scenario Management
- Save workload scenarios to MongoDB Atlas.
- Retrieve saved scenarios using unique IDs.
- Generate shareable scenario URLs.
- Compare two saved scenarios side by side.

### 6. REST API
- Provides a REST API for cloud cost estimation.
- Accepts workload information in JSON format.
- Returns cost breakdown and estimation results.
- Includes a health-check endpoint.

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Styling | CSS |
| Backend | Node.js |
| Backend Framework | Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| Version Control | Git & GitHub |

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[User / Browser] --> B[React + Vite Frontend]
    B -->|REST API Requests| C[Node.js + Express Backend]
    C --> D[Cost Calculator]
    C --> E[Recommendation Engine]
    C --> F[Elasticity Simulator]
    C -->|Save / Fetch Scenarios| G[(MongoDB Atlas)]
    D --> C
    E --> C
    F --> C
    C -->|JSON Response| B
    B --> A
```

## 💰 Cloud Pricing Model

CloudWise uses a predefined pricing model for estimation:

| Cloud Option | Pricing |
|---|---|
| On-demand IaaS | ₹4/hr (Small), ₹8/hr (Medium), ₹16/hr (Large) |
| Reserved IaaS | 40% discount on IaaS compute |
| PaaS | ₹6/hr per instance |
| SaaS | ₹150/user/month |
| On-premise | ₹2,40,000 hardware cost over 36 months + ₹3,000/month upkeep |

Additional pricing:
- Storage: ₹2 per GB/month
- Data transfer out: ₹5 per GB
- Billing period: 30 days (720 hours)

*These are predefined estimation rates used by the project and are not live cloud-provider quotations.*

## ⚙️ Installation & Setup

### Prerequisites
- Node.js and npm
- MongoDB Atlas account
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/uchitabescse29/CloudWise.git
cd CloudWise
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 🔌 API Documentation

### Health Check

**GET** `/health`

Checks whether the backend server is running.

### Cloud Cost Estimation

**POST** `/api/estimate`

Accepts workload details and returns cloud cost estimation results.

Example request:

```json
{
  "workload": "web",
  "users": 1000,
  "peakRps": 50,
  "storageGB": 50,
  "dataOutGB": 100
}
```

### Scenario Management

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/scenarios` | Save a scenario |
| GET | `/api/scenarios/:id` | Retrieve a saved scenario |

## 📊 Elasticity Calculation

CloudWise uses the following instance calculation:

**Instances Required:**

`ceil(RPS / (Instance Capacity × Target Utilisation))`

Simulation assumptions:
- Target utilisation: 70%
- Minimum instances: 1
- Scale-up delay: 1 hour

The simulator compares dynamic instance provisioning with fixed peak provisioning to estimate infrastructure efficiency.

## 🎯 Project Objective

The primary objective of CloudWise is to simplify cloud adoption decisions for startups by providing:

- Transparent cloud cost comparisons.
- Workload-based architecture recommendations.
- Better infrastructure utilisation.
- Elasticity and scalability analysis.
- Easy comparison of saved cloud scenarios.

## 👨‍💻 Developed For

**Cloud Computing Hackathon 2026**

**Project:** CloudWise – Smart Cloud Cost & Architecture Advisor

**Repository:** [GitHub – CloudWise](https://github.com/uchitabescse29/CloudWise)

---

*CloudWise – Make smarter cloud decisions with cost, scalability, and architecture insights.*