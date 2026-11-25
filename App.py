from flask import Flask, request, send_file
from flask_cors import CORS
from gtts import gTTS
import hashlib, os, uuid

app = Flask(__name__)
CORS(app)

CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "tts_cache")
os.makedirs(CACHE_DIR, exist_ok=True)

@app.route('/synthesize', methods=['POST'])
def synthesize_audio():
    data = request.get_json(silent=True) or {}
    text = (data.get('text') or '').strip()
    slow = bool(data.get('slow', False))

    if not text:
        return {"error": "No text provided"}, 400

    key = hashlib.md5(f"{slow}:{text}".encode('utf-8')).hexdigest()
    path = os.path.join(CACHE_DIR, f"{key}.mp3")

    if not os.path.exists(path):
        tmp = f"{path}.{uuid.uuid4().hex}.tmp"
        try:
            gTTS(text=text, lang='ar', slow=slow).save(tmp)
            os.replace(tmp, path)  # كتابة آمنة حتى مع طلبات متزامنة
        except Exception as e:
            if os.path.exists(tmp):
                os.remove(tmp)
            print(f"TTS error: {e}")
            return {"error": str(e)}, 500

    return send_file(path, mimetype="audio/mpeg")

if __name__ == '__main__':
    app.run(host='127.0.0.1', port=5000, debug=False)