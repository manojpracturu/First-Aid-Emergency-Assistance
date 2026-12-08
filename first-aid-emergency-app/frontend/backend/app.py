from flask import Flask, request, jsonify
from flask_cors import CORS
from first_aid_chatbot import chatbot_response

app = Flask(__name__)
CORS(app)

@app.route("/chat", methods=["POST"])
def chat():
    user_msg = request.json.get("message")
    response = chatbot_response(user_msg)
    return jsonify({"reply": response})

@app.route("/")
def home():
    return "First Aid AI Chatbot Backend is Running"

if __name__ == "__main__":
    app.run(debug=True)
