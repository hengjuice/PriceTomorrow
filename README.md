<div align="center">

# 📈 PriceTomorrow

**A playground for building, testing and comparing price-prediction models across stocks, forex and crypto.**

![Python](https://img.shields.io/badge/Python-3.9%2B-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)

</div>

---

## Overview

PriceTomorrow pulls historical market data, runs it through a forecasting model of your choice, and charts the model's predictions against what actually happened. Each model is scored on held-out data with a walk-forward test, so you can see how it would have done before you trust its forecast for tomorrow.

The long-term goal is a full **trading and backtesting workbench**: plug in a model, turn its forecasts into signals, and measure the strategy's performance over history.

## ✨ Features

- **Multi-asset data**: stocks and forex from Yahoo Finance, crypto from Binance
- **Swappable models**: ARIMA, LSTM and Random Forest behind one interface
- **Walk-forward evaluation**: each model is scored by its RMSE on unseen data
- **Next-day forecast**: a one-step-ahead price prediction for any ticker
- **Pairs trading**: clusters ETFs by risk and return, then finds cointegrated pairs
- **Interactive dashboard**: actual and predicted prices plotted side by side

## 🏗️ Architecture

```mermaid
flowchart LR
    subgraph Client["React client  :3000"]
        UI[Pages<br/>Stocks · Forex · Crypto · Pairs]
        RTK[RTK Query services]
        UI --> RTK
    end

    subgraph Server["FastAPI server  :8000"]
        API[REST endpoints]
        Models[predictionModels<br/>ARIMA · LSTM · RF]
        Pairs[Pairs pipeline<br/>K-Means + cointegration]
        API --> Models
        API --> Pairs
    end

    subgraph Data["Market data"]
        YF[(Yahoo Finance)]
        BN[(Binance)]
        CSV[(Local ETF CSVs)]
    end

    RTK -- HTTP / JSON --> API
    API --> YF
    API --> BN
    Pairs --> CSV
```

| Layer | Stack | Role |
|---|---|---|
| **Client** | React 18, Redux Toolkit, Ant Design, Chart.js | Pick an asset and a model, then view the charts and metrics |
| **Server** | FastAPI, pandas | Fetches data, runs the models, returns JSON |
| **Models** | statsmodels, Keras, scikit-learn | Forecast the next close and report the test RMSE |

## 🔄 How it works

```mermaid
sequenceDiagram
    actor User
    participant C as Client
    participant S as FastAPI
    participant D as Data source
    participant M as Model

    User->>C: Choose a ticker and a model
    C->>S: GET /stocks?ticker=AAPL&model=ARIMA
    S->>D: Download price history
    D-->>S: OHLCV data
    S->>M: Train on the first 70%, walk forward through the last 30%
    M-->>S: Predictions, test RMSE, next-day forecast
    S-->>C: JSON response
    C-->>User: Chart of actual vs predicted prices
```

1. **Fetch**: download daily OHLCV history (2 years by default).
2. **Split**: hold out the most recent data as the test set.
3. **Walk forward**: predict one step at a time and add each actual value to the history before predicting the next.
4. **Score**: compute the RMSE between predicted and actual prices.
5. **Forecast**: predict the next trading day's close.

## 🧠 Models

| Model | File | Approach |
|---|---|---|
| **ARIMA** | [`arima.py`](server/predictionModels/arima.py) | ARIMA(7,1,0), refit at every step of a 70/30 walk-forward split |
| **LSTM** | [`lstm.py`](server/predictionModels/lstm.py) | A single LSTM layer over a 30-day window of log-transformed, differenced closes |
| **Random Forest** | [`randomforest.py`](server/predictionModels/randomforest.py) | 1,000 trees using the previous 7 closes as features |

> **Adding a model:** create a `predictX(df)` function in `server/predictionModels/` that takes an OHLCV DataFrame and returns predictions plus a test RMSE. Then add it to the `model` switch in [`main.py`](server/main.py).

### Pairs trading

[`Pairs.py`](server/returnClasses/Pairs.py) works in three steps:

1. **Feature engineering**: computes annualized return and volatility for each ETF.
2. **Clustering**: runs K-Means, choosing the number of clusters with the elbow method.
3. **Cointegration**: runs an Engle-Granger test on each pair within a cluster and keeps pairs with p < 0.05.

## 🔌 API

| Method | Endpoint | Params | Description |
|---|---|---|---|
| `GET` | `/stocks` | `ticker`, `model`, `period` | Forecast for a stock |
| `GET` | `/forex` | `ticker`, `model`, `period` | Forecast for a currency pair |
| `GET` | `/single-crypto` | `symbol`, `model`, `interval`, `start_str`, `end_str` | Forecast for a crypto pair on Binance |
| `GET` | `/all-crypto` | none | Latest prices for all Binance tickers |
| `GET` | `/pairs` | none | ETF clusters and cointegrated pairs |

`model` is one of `ARIMA`, `LSTM` or `RANDOMFOREST`. Interactive docs are served at **http://127.0.0.1:8000/docs**.

## 🚀 Getting started

**Prerequisites:** Python 3.9+, Node.js 16+

**1. Add your API keys**

```bash
cp server/.env.example server/.env              # Binance key and secret
cp client/.env.example client/.env.local        # RapidAPI key
```

Both files are git-ignored. Never commit real keys.

**2. Start the server**

```bash
cd server
pip install -r requirements.txt
python -m uvicorn main:app --reload
```

**3. Start the client**

```bash
cd client
npm install
npm start
```

Open **http://localhost:3000**.

## 📁 Project structure

```
PriceTomorrow/
├── server/
│   ├── main.py               # FastAPI app and endpoints
│   ├── predictionModels/     # ARIMA, LSTM, Random Forest
│   ├── returnClasses/        # Response shapes and pairs-trading pipeline
│   ├── utility/              # Time-series helpers
│   └── *.csv                 # ETF price data and precomputed pairs
└── client/
    └── src/
        ├── components/       # Pages, charts and layout
        ├── services/         # RTK Query API clients
        └── app/store.js      # Redux store
```

## 🗺️ Roadmap

- [ ] Backtesting engine: turn forecasts into trades and track P&L, Sharpe ratio and drawdown
- [ ] A shared model interface with a registry, so models plug in without editing `main.py`
- [ ] Model comparison: run several models on the same ticker and rank them
- [ ] Strategy signals for pairs trading based on the spread's z-score
- [ ] Cache market data locally to avoid repeated downloads
- [x] Load API keys from environment variables

---

<div align="center">

Built by [**hengjuice**](https://github.com/hengjuice)

</div>
