# System Architecture

## 1. Overview

Meeting Notes is an AI-powered meeting intelligence application that converts
meeting audio into a structured and actionable meeting report.

The system accepts an audio recording, transcribes the conversation using
automatic speech recognition, and analyzes the resulting transcript using
a large language model.

The final output contains:

- Executive summary
- Key decisions
- Action items
- Owners and deadlines when explicitly mentioned
- Discussion points
- Unresolved issues
- Full transcript

Users can also export the generated report as a Word document.

---

## 2. High-Level Architecture

```text
                         USER
                           |
                           v
                +----------------------+
                |    React Frontend    |
                |      Vite + JS       |
                +----------+-----------+
                           |
                           | HTTP REST API
                           v
                +----------------------+
                |    FastAPI Backend   |
                |       Python         |
                +----------+-----------+
                           |
                           v
                +----------------------+
                |    File Validation   |
                |  Type + Size Checks  |
                +----------+-----------+
                           |
                           v
                +----------------------+
                |   Audio Processing   |
                | Temporary File Store |
                +----------+-----------+
                           |
                           v
                +----------------------+
                |    Groq Whisper      |
                | Automatic Speech      |
                | Recognition (ASR)     |
                +----------+-----------+
                           |
                           v
                     TRANSCRIPT
                           |
                           v
                +----------------------+
                |      Groq LLM        |
                | Meeting Analysis      |
                +----------+-----------+
                           |
                           v
                +----------------------+
                | Structured Analysis  |
                +----------+-----------+
                           |
          +----------------+----------------+
          |                |                |
          v                v                v
       Summary        Decisions       Action Items
          |                |                |
          +----------------+----------------+
                           |
                           v
                +----------------------+
                |    React Frontend    |
                |   Meeting Report     |
                +----------+-----------+
                           |
                           v
                +----------------------+
                |   Word Report Export |
                |       (.docx)         |
                +----------------------+


## 3. Technology StackS
Frontend
React
Vite
JavaScript
CSS

The frontend provides the user interface for uploading meeting audio,
displaying processing status, presenting the generated meeting analysis,
and exporting the final report.

Backend
Python
FastAPI

The backend exposes REST API endpoints and coordinates the complete
audio-to-analysis pipeline.

AI Services
Groq Whisper for automatic speech recognition
Groq-hosted large language model for meeting analysis
Development Tools
Git
GitHub
Python virtual environment
npm


## 4. System Components

### 4.1 React Frontend

The frontend is responsible for:

Selecting an audio file.
Validating the user input before submission.
Uploading the audio to the backend.
Displaying processing status.
Displaying the generated transcript and analysis.
Showing action items and unresolved issues.
Exporting the final report as a Word document.

### 4.2 FastAPI Backend

The backend acts as the central processing layer.

It:

Receives uploaded audio files.
Validates file type and size.
Temporarily stores the audio file.
Sends the audio to the speech recognition service.
Receives the transcript.
Sends the transcript to the LLM.
Receives structured meeting analysis.
Returns the results to the frontend.
Removes the temporary audio file after processing.


### 4.3 Speech Recognition Service

The transcription service uses Groq's Whisper API to convert meeting audio
into text.

Audio File
    |
    v
Whisper ASR
    |
    v
Meeting Transcript

The transcript becomes the input for the meeting analysis stage.

### 4.4 Meeting Analysis Service

The summarization service sends the transcript to an LLM with instructions
to produce structured meeting information.

The analysis extracts:

Executive summary
Key decisions
Action items
Owners
Deadlines
Discussion points
Unresolved issues

The model is instructed not to invent information that is not present in
the transcript.

For example, an owner or deadline is only included when it is explicitly
mentioned during the meeting.


##5. API Layer

The backend exposes the following main endpoints.

GET /

Used as a basic health check to verify that the backend is running.

POST /transcribe

Accepts a meeting audio file and returns its transcript.

POST /process-meeting

Runs the complete processing pipeline:

Audio Upload
     |
     v
Validation
     |
     v
Transcription
     |
     v
Transcript Analysis
     |
     v
Structured Meeting Report

The endpoint returns:

filename
transcript
analysis

The analysis object contains the structured meeting information.

## 6. End-to-End Processing Flow

The complete application workflow is:

Step 1: Upload

The user selects a meeting audio recording from the frontend.

Step 2: Validation

The backend verifies:

A file was provided.
The file is not empty.
The file extension is supported.
The file size does not exceed 25 MB.

Supported formats:

.mp3
.wav
.m4a
.webm

Step 3: Temporary Storage

The uploaded audio is temporarily stored on the backend for processing.

Step 4: Transcription

The audio is sent to the Whisper speech recognition service.

Meeting Audio
      |
      v
Whisper
      |
      v
Transcript

Step 5: LLM Analysis

The transcript is passed to the LLM.

The model analyzes the conversation and identifies the important meeting
information.

Step 6: Structured Response

The backend receives the structured analysis.

                    Meeting Analysis
                          |
       +------------------+------------------+
       |                  |                  |
       v                  v                  v
    Summary           Decisions        Action Items
                                             |
                                  +----------+----------+
                                  |                     |
                                  v                     v
                                Owner                Deadline

       +------------------+------------------+
       |                                     |
       v                                     v
 Discussion Points                    Unresolved Issues

Step 7: Frontend Display

The frontend presents the results in a structured meeting report.

Step 8: Report Export

The user can export the complete analysis and transcript as a Word
document.

Step 9: Cleanup

The temporary uploaded audio file is removed after processing.


## 7. Error Handling and Validation

Validation is implemented at the backend level so that the API does not
depend only on frontend validation.

The backend handles:

Missing files
Empty files
Unsupported file formats
Files larger than 25 MB
Empty transcription results
Transcription failures
LLM processing failures

Appropriate HTTP error responses are returned to the frontend when
processing cannot be completed.

## 8. Security Considerations

API credentials are stored using environment variables and are excluded
from version control.

The .env file is not committed to the repository.

Uploaded meeting audio is stored only temporarily during processing and is
deleted after the request completes.

## 9. Project Structure

meeting-summarizer/
│
├── backend/
│   │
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
│   │
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   │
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


## 10. Design Decisions

Temporary Audio Storage

Audio files are stored temporarily rather than permanently because the
current application focuses on processing individual meetings.

This reduces storage requirements and avoids retaining meeting recordings
after processing.

Structured LLM Output

The meeting analysis is represented using structured fields instead of
returning an unstructured block of generated text.

This makes the output easier for the frontend to display and allows
individual sections such as decisions and action items to be handled
independently.

Separation of Services

Transcription and summarization are implemented as separate backend
services.

This separation makes the system easier to maintain and allows either AI
component to be replaced independently in the future.

## 11. Future Improvements

Potential extensions include:

Speaker diarization
Persistent meeting history
Search across previous meetings
User authentication
PDF report export
Background processing for long meetings
Database-backed meeting storage
Multi-user support
Improved handling of very long transcripts

