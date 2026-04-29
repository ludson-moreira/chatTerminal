import os
from flask import Flask, render_template, request, jsonify
import requests
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)

N8N_WEBHOOK_URL = os.getenv("N8N_WEBHOOK_URL")


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/send-message", methods=["POST"])
def send_message():
    try:
        data = request.get_json(force=True)
        message = (data.get("message") or "").strip()

        if not message:
            return jsonify({"success": False, "error": "Mensagem vazia."}), 400

        if not N8N_WEBHOOK_URL:
            return jsonify({"success": False, "error": "Webhook do n8n não configurado."}), 500

        payload = {
            "message": message
        }

        response = requests.post(N8N_WEBHOOK_URL, json=payload, timeout=20)

        if response.status_code >= 200 and response.status_code < 300:
            return jsonify({
                "success": True,
                "message": "Mensagem enviada com sucesso!",
                "n8n_response": response.text
            })

        return jsonify({
            "success": False,
            "error": "O webhook do n8n retornou erro.",
            "status_code": response.status_code,
            "details": response.text
        }), 502

    except requests.RequestException as e:
        return jsonify({"success": False, "error": f"Falha ao chamar o webhook: {str(e)}"}), 502
    except Exception as e:
        return jsonify({"success": False, "error": f"Erro inesperado: {str(e)}"}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)