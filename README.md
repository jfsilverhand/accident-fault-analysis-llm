# Accident Fault Analysis with an LLM

A prototype that turns a free-text accident description (Turkish) into a structured claim report: fault split, legal rationale, urgency and recommended next steps.

## How it works

1. The user describes the accident in free text.
2. A FastAPI backend sends the text to Llama 3.1 8B Instant through the Groq API, using JSON mode.
3. The model output is validated against a Pydantic schema (summary, accident type, fault split, justification, confidence, urgency, recommended actions).
4. A rule layer ("logic guard") applies deterministic regex rules for clear-cut cases such as hit-and-run and rear-end collisions, so the result in those cases does not depend on the model.
5. The prompt refers to Articles 71 and 84 of the Turkish Highway Traffic Law and to the fault-allocation rules used in Turkish traffic insurance.

The analysis endpoint is protected by an access code that is checked on the backend.

## Tech stack

- Backend: FastAPI, Uvicorn, Pydantic, python-dotenv
- LLM: Groq API, `llama-3.1-8b-instant`
- Frontend: React, Tailwind CSS, Lucide icons

## Setup

Backend:

```bash
cd backend
pip install -r requirements.txt
# create backend/.env with:
#   GROQ_API_KEY=<your key>
#   DEMO_ACCESS_CODE=<any code you choose>
python main.py
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

The frontend reads the backend base URL from the `VITE_API_URL` environment variable (for example in `frontend/.env`: `VITE_API_URL=https://your-backend.example.com`). If it is not set, it defaults to `http://localhost:8000`, so no configuration is needed to run everything locally. Enter the same access code in the UI.

## Limitations

- This is a proof of concept. There is no evaluation set, so accuracy of the fault split has not been measured.
- The rule layer only covers a few accident patterns; everything else relies on the model output.
- Some UI screens (policies, tow truck, repair) are non-functional mockups.
- CORS is open to all origins and the access code is a simple shared secret. It is not production-grade authentication.
- Output is not legal advice.
