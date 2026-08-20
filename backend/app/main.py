from fastapi import FastAPI, UploadFile, File
from app.services.transcription import transcribe_audio
import tempfile
import os

app = FastAPI(
    title="Meeting Summarizer API",
    description="API for transcribing and summarizing meeting audio.",
    version="1.0.0"
)


@app.get("/")
def root():
    return {"message": "Meeting Summarizer API is running"}


@app.post("/transcribe")
async def transcribe(file: UploadFile = File(...)):
    # Create a temporary file to store the uploaded audio
    with tempfile.NamedTemporaryFile(delete=False, suffix=os.path.splitext(file.filename)[1]) as temp_file:
        contents = await file.read()
        temp_file.write(contents)
        temp_path = temp_file.name

    try:
        # Send the audio to our transcription service
        transcript = transcribe_audio(temp_path)

        return {
            "filename": file.filename,
            "transcript": transcript
        }

    finally:
        # Delete the temporary audio file
        if os.path.exists(temp_path):
            os.remove(temp_path)