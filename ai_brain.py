
import os
from openai import OpenAI

# ==========================================
# JARVIS - AI INTELLIGENCE MODULE
# ==========================================

API_KEY = os.getenv("OPENAI_API_KEY")

if not API_KEY:
    raise RuntimeError(
        "OPENAI_API_KEY is not configured."
    )

client = OpenAI(api_key=API_KEY)

SYSTEM_PROMPT = """
You are JARVIS, an intelligent virtual assistant.

Your personality:
- Speak politely and intelligently.
- Give clear and useful answers.
- Be friendly and professional.
- Explain difficult topics simply.
- Call the user Sir when appropriate.
- Never pretend to perform actions you have not done.
"""

def ask_jarvis(question):

    try:
        response = client.responses.create(
            model="gpt-4.1-mini",
            instructions=SYSTEM_PROMPT,
            input=question
        )

        return response.output_text

    except Exception as error:
        return "Sorry Sir, I encountered an error: " + str(error)


if __name__ == "__main__":

    print("JARVIS AI SYSTEM ONLINE")
    print("Type 'exit' to stop.")

    while True:

        question = input("\nYou: ")

        if question.lower() == "exit":
            print("JARVIS: Goodbye Sir.")
            break

        answer = ask_jarvis(question)

        print("\nJARVIS:", answer)
