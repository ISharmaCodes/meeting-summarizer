from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.services.transcription import transcribe_audio
from app.services.summarization import summarize_transcript
import tempfile
import os


app = FastAPI(
    title="Meeting Summarizer API",
    description="AI-powered meeting transcription and summarization.",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


ALLOWED_EXTENSIONS = {".mp3", ".wav", ".m4a", ".webm"}
MAX_FILE_SIZE = 25 * 1024 * 1024


@app.get("/")
def root():
    return {
        "message": "Meeting Summarizer API is running"
    }


@app.post("/transcribe")
async def transcribe(file: UploadFile = File(...)):
    temp_path = await validate_and_save_file(file)

    try:
        transcript = transcribe_audio(temp_path)

        return {
            "filename": file.filename,
            "transcript": transcript
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Transcription failed: {str(e)}"
        )

    finally:
        delete_temp_file(temp_path)


@app.post("/process-meeting")
async def process_meeting(file: UploadFile = File(...)):
    temp_path = await validate_and_save_file(file)

    try:
        transcript = transcribe_audio(temp_path)

        if not transcript or not transcript.strip():
            raise HTTPException(
                status_code=422,
                detail="No speech could be detected in the audio."
            )

        analysis = summarize_transcript(transcript)

        return {
            "filename": file.filename,
            "transcript": transcript,
            "analysis": analysis
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Meeting processing failed: {str(e)}"
        )

    finally:
        delete_temp_file(temp_path)


async def validate_and_save_file(file: UploadFile) -> str:
    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="No file was provided."
        )

    extension = os.path.splitext(file.filename)[1].lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file type. Please upload MP3, WAV, M4A, or WebM."
        )

    contents = await file.read()

    if not contents:
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is empty."
        )

    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File is too large. Maximum allowed size is 25 MB."
        )

    with tempfile.NamedTemporaryFile(
        delete=False,
        suffix=extension
    ) as temp_file:
        temp_file.write(contents)
        return temp_file.name


def delete_temp_file(path: str):
    if os.path.exists(path):
        os.remove(path)