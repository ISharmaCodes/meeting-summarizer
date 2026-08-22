# Meeting Notes

AI-powered meeting intelligence platform that transforms meeting recordings
into structured summaries, decisions, and actionable next steps.

## Overview

Meeting Notes accepts a meeting audio recording, transcribes the conversation
using Whisper-based automatic speech recognition, and analyzes the transcript
using an LLM.

The application produces:

- Executive summary
- Key decisions
- Action items
- Owners and deadlines when explicitly mentioned
- Discussion points
- Unresolved issues
- Full transcript

Users can also export the generated meeting report as a Word document.

## Features

### AI Transcription
Converts meeting audio into a text transcript using Groq-hosted Whisper.

### Structured Meeting Analysis
Uses an LLM with structured JSON output to extract meaningful meeting
information.

### Action Item Extraction
Identifies tasks and their owners/deadlines when they are explicitly stated.

### Decision Detection
Separates actual decisions from suggestions or general discussion.

### Unresolved Issue Detection
Highlights topics that were discussed but not resolved.

### Report Export
Exports the generated analysis and transcript as a `.docx` Word report.

### File Validation
Supports:

- MP3
- WAV
- M4A
- WebM

Maximum upload size: 25 MB.

## Tech Stack

### Frontend
- React
- Vite
- JavaScript
- CSS

### Backend
- Python
- FastAPI

### AI
- Groq Whisper
- Groq LLM

### Other
- REST API
- Git/GitHub
- Environment variables

## Architecture

See [System Architecture](docs/architecture.md).

## Application Flow

```text
Meeting Audio
      |
      v
React Frontend
      |
      v
FastAPI /process-meeting
      |
      v
File Validation
      |
      v
Whisper ASR
      |
      v
Transcript
      |
      v
LLM Analysis
      |
      v
Structured Meeting Report
      |
      +---- Summary
      +---- Decisions
      +---- Action Items
      +---- Discussion Points
      +---- Unresolved Issues
      +---- Transcript

  ```    
## API

### GET `/`

Health check endpoint used to verify that the backend is running.

### POST `/transcribe`

Accepts an uploaded meeting audio file and returns the generated transcript.

### POST `/process-meeting`

Runs the complete meeting processing pipeline:

1. Validate the uploaded audio file.
2. Transcribe the audio using Whisper.
3. Analyze the transcript using an LLM.
4. Return the transcript and structured meeting analysis.

Example response structure:

```json
{
  "filename": "meeting.mp3",
  "transcript": "Meeting transcript...",
  "analysis": {
    "summary": "Executive summary...",
    "key_decisions": [],
    "action_items": [],
    "discussion_points": [],
    "unresolved_issues": []
  }
}
```
## AI Processing Pipeline

The application uses a two-stage AI pipeline.

### Stage 1: Automatic Speech Recognition

The uploaded audio is sent to Groq-hosted Whisper for transcription.

Meeting Audio
      |
      v
Whisper ASR
      |
      v
Transcript

### Stage 2: Meeting Analysis

The generated transcript is passed to an LLM for structured meeting analysis.

Transcript
      |
      v
LLM
      |
      v
Structured Meeting Analysis
      |
      +--- Summary
      +--- Key Decisions
      +--- Action Items
      +--- Discussion Points
      +--- Unresolved Issues


## Prompt Design

The LLM prompt is designed to produce factual and action-oriented meeting
analysis rather than a generic summary.

The prompt instructs the model to:

Summarize the main purpose and outcome of the meeting.
Identify decisions that were actually made.
Extract actionable tasks.
Identify owners only when explicitly mentioned.
Identify deadlines only when explicitly mentioned.
Separate suggestions from confirmed decisions.
Identify unresolved topics.
Avoid inventing information that is not present in the transcript.
Return the analysis using the expected structured format.

This structured approach allows the frontend to display each category
independently and reduces ambiguity when processing the model response.


## Validation and Error Handling

The backend performs server-side validation before processing an uploaded
file.

The following cases are handled:

Missing file
Empty file
Unsupported file type
File larger than 25 MB
Empty transcription
Transcription failure
LLM processing failure

### Supported audio formats:

MP3
WAV
M4A
WebM

### Maximum upload size:

25 MB

The frontend also provides user-friendly validation and error messages.

### Report Export

After analysis is complete, the user can export the meeting report as a
Word document.

The exported report contains:

Meeting filename
Executive summary
Key decisions
Action items
Owners
Deadlines
Discussion points
Unresolved issues
Full transcript


## Project Structure

meeting-summarizer/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── models/
│   │   ├── services/
│   │   │   ├── transcription.py
│   │   │   └── summarization.py
│   │   ├── config.py
│   │   └── main.py
│   │
│   ├── tests/
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   └── package.json
│
├── docs/
│   └── architecture.md
│
├── sample_audio/
├── screenshots/
├── .env.example
├── .gitignore
└── README.md


## Local Setup  

Prerequisites
Python 3.10+
Node.js and npm
A Groq API key

1. Clone the repository
git clone <your-github-repository-url>
cd meeting-summarizer
2. Set up the backend
cd backend
python -m venv venv

Activate the virtual environment.

Windows PowerShell:

.\venv\Scripts\Activate.ps1

Install dependencies:

pip install -r requirements.txt

Create a .env file in the backend directory:

GROQ_API_KEY=your_api_key_here

Start the backend:

uvicorn app.main:app --reload

Backend:

http://127.0.0.1:8000

API documentation:

http://127.0.0.1:8000/docs
3. Set up the frontend

Open another terminal:

cd frontend
npm install
npm run dev

Frontend:

http://localhost:5173


## Testing

The application was tested using: Successful Processing

A sample meeting recording was processed through the complete pipeline:

Audio Upload
      |
      v
Transcription
      |
      v
Meeting Analysis
      |
      v
Structured Results
      |
      v
Word Report Export

### Invalid File

Unsupported file formats are rejected by the backend.

### Empty File

Empty uploads are rejected before processing.

### File Size

Files exceeding the 25 MB limit are rejected.

## Screenshots

The screenshots/ directory contains examples of:

Meeting audio upload
Generated meeting analysis
Decisions and discussion points
Word report export

## Limitations

Transcription quality depends on audio quality, background noise, and
speaker clarity.
Speaker diarization is not currently implemented.
Very long meetings may require transcript chunking or background
processing.
The current version processes one meeting at a time.
Meeting recordings are not permanently stored.

## Future Improvements

Potential future improvements include:

Speaker diarization
Persistent meeting history
Search across previous meetings
User authentication
PDF report export
Background processing for long recordings
Database-backed meeting storage
Multi-user support
Improved long-transcript handling
Architecture

Detailed system architecture and processing flow are documented in: System Architecture

## Demo

A short demonstration video shows the complete workflow:

Upload meeting
      |
      v
Analyze meeting
      |
      v
View transcript and structured analysis
      |
      v
Export Word report

## Security

API credentials are stored using environment variables and are excluded
from version control.

The .env file is not committed to the repository.

Uploaded audio files are stored temporarily during processing and deleted
after processing is complete.

## License

This project was developed as part of a technical assignment.