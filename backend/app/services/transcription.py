import os
from dotenv import load_dotenv
from groq import Groq

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))


def transcribe_audio(audio_path: str) -> str:
    """
    Transcribe an audio file using Groq's Whisper model.

    Args:
        audio_path: Path to the audio file.

    Returns:
        The generated transcript as a string.
    """

    with open(audio_path, "rb") as audio_file:
        transcription = client.audio.transcriptions.create(
            file=audio_file,
            model="whisper-large-v3-turbo",
            response_format="json",
            language="en",
            temperature=0
        )

    return transcription.text