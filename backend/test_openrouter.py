import os

from dotenv import load_dotenv
from openrouter import OpenRouter

load_dotenv()

api_key = os.getenv("OPENROUTER_API_KEY")

if not api_key:
    raise ValueError("OPENROUTER_API_KEY was not found in .env")

client = OpenRouter(
    api_key=api_key
)

response = client.chat.send(
    model="openrouter/free",
    messages=[
        {
            "role": "user",
            "content": "Say hello to Thinker in one short sentence."
        }
    ]
)

print(response.choices[0].message.content)