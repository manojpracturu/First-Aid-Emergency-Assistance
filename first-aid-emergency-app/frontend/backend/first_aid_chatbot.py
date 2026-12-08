import json
import re

# Load intents
with open("intents.json") as file:
    intents = json.load(file)

def clean_text(text):
    text = text.lower()
    text = re.sub(r'[^a-zA-Z ]', '', text)
    return text

def chatbot_response(message):
    message = clean_text(message)

    for intent in intents["intents"]:
        for pattern in intent["patterns"]:
            if pattern in message:
                # JOIN ALL STEPS INTO ONE RESPONSE
                return "\n".join(intent["responses"])

    # Default response
    for intent in intents["intents"]:
        if intent["tag"] == "default":
            return "\n".join(intent["responses"])
