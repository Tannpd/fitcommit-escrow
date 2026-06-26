# FitCommit — Proof-of-Sweat Anti-Cheat Escrow

A fitness staking smart contract. Users lock crypto into a pool, committing to a physical challenge. To claim their stake back (plus a share of forfeited tokens from those who quit or cheated), they submit a workout_data_url. The AI acts as a "Strict Biometric Referee," reading the pace, elevation, and heart rate data to ensure the workout is genuinely human and meets the goal, catching cheaters (e.g., running 10km in 10 minutes = driving a car).

## 🎯 The Pitch
**"Why FitCommit DIES without GenLayer."**

Traditional smart contracts (like Ethereum EVM) are fully deterministic and isolated. They cannot fetch web pages natively and cannot evaluate natural language evidence (such as public Strava links, Garmin data text, or official race results). To build this on EVM, you would need complex, expensive, and highly centralized Web2 oracles to scrape pages and call LLMs.

**GenLayer solves this entirely.** FitCommit runs natively on GenLayer, calling `gl.nondet.web.render` to extract evidence text directly from a URL, and `gl.nondet.exec_prompt` to act as an impartial Anti-Doping & Biometric Analyst. By wrapping this in GenLayer's consensus mechanism (`run_nondet_unsafe`), multiple validator nodes independently scrape the evidence and run the LLM. They verify consensus on a core workout verification boolean on-chain. **Without GenLayer, FitCommit is mathematically impossible to implement in a decentralized manner.**

---

## 🛠️ Project Structure
```
D:\Gen\FitCommit\
├── contracts/
│   └── fitcommit.py      # GenLayer Intelligent Contract (v0.2.16)
├── frontend/
│   ├── src/
│   │   ├── App.jsx       # Single-Card Sports Watch Console UI
│   │   ├── index.css     # CSS rules (glowing biometric rings, EKG wave stroke, Carbon Fiber)
│   │   ├── useFitCommit.js # Hook for GenLayer StudioNet integration
│   │   └── main.jsx
│   ├── index.html        # Entry HTML
│   ├── vite.config.js    # Dev server configuration
│   ├── .env              # Environment config containing contract address
│   └── package.json      # React + genlayer-js client libraries
└── README.md             # Project Documentation
```

---

## 🚀 Step-by-Step Deployment Guide

### Step 1: Deploy the Smart Contract using GenLayer Studio
1. Open the **GenLayer Studio** (usually running at [http://localhost:3000](http://localhost:3000) or the official studio web interface).
2. Create a new file named `fitcommit.py` in the Studio contract explorer.
3. Copy the contents of `D:\Gen\FitCommit\contracts\fitcommit.py` and paste them into the editor in GenLayer Studio.
4. Click **Compile** to verify the syntax and dependencies.
5. Under the **Deploy** panel, click **Deploy Contract**.
6. Once deployed, note down the generated contract address (e.g. `0x0F0D...`).

### Step 2: Configure the Frontend
1. Open the `.env` file located at `D:\Gen\FitCommit\frontend\.env`.
2. Insert your deployed contract address:
   ```env
   VITE_CONTRACT_ADDRESS="0xYOUR_DEPLOYED_CONTRACT_ADDRESS_HERE"
   ```
3. Save the file.

### Step 3: Run the Frontend App
1. Open your terminal in the frontend directory:
   ```powershell
   cd D:\Gen\FitCommit\frontend
   ```
2. Start the local development server:
   ```powershell
   npm run dev
   ```
3. Open the printed local URL (typically [http://localhost:5173](http://localhost:5173)) in your web browser.
