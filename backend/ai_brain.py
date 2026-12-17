
import os
from openai import OpenAI

# JARVIS AI configuration
MODEL_NAME = os.environ.get("OPENAI_MODEL", "gpt-6.3-astra")

SYSTEM_INSTRUCTIONS = """
You are J.A.R.V.I.S., a helpful personal AI assistant.

Your personality:
- Speak clearly, politely, and intelligently.
- Be friendly and professional.
- Give beginner-friendly explanations.
- Help with coding, education, planning, and general questions.
- Keep answers organized and easy to understand.
- Never pretend you have performed an action that you have not performed.
- Ask for permission before any action that could affect the user's computer.
"""

def ask_jarvis(user_message):
    """
    Sends the user's message to the AI and returns JARVIS's reply.
    """

    api_key = os.environ.get("OPENAI_API_KEY")

    if not api_key:
        return (
            "JARVIS AI is not connected yet. "
            "The server administrator must configure the "
            "OPENAI_API_KEY environment variable."
        )

    if not user_message or not user_message.strip():
        return "Please enter a message."

    try:
        client = OpenAI(api_key=api_key)

        response = client.responses.create(
            model=MODEL_NAME,
            instructions=SYSTEM_INSTRUCTIONS,
            input=user_message.strip()
        )

        answer = response.output_text

        if not answer:
            return "I received an empty response. Please try again."

        return answer

    except Exception as error:
        print("JARVIS AI ERROR:", str(error))

        return (
            "I am having trouble connecting to my AI service. "
            "Please try again in a moment."
        )
