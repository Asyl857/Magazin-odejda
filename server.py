from flask import Flask, request, jsonify, send_from_directory
from pathlib import Path
from datetime import datetime
import json, uuid

ROOT = Path(__file__).parent
SITE = ROOT / "site"
app = Flask(__name__, static_folder=None)

@app.get("/")
def home():
    return send_from_directory(SITE, "index.html")

@app.get("/<path:path>")
def static_files(path):
    target = (SITE / path).resolve()
    if not str(target).startswith(str(SITE.resolve())) or not target.is_file():
        return "Not found", 404
    return send_from_directory(SITE, path)

@app.post("/api/order")
def order():
    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()
    phone = str(data.get("phone", "")).strip()
    address = str(data.get("address", "")).strip()
    items = data.get("items", [])
    if not name or not phone or not address or not isinstance(items, list) or not items:
        return jsonify(error="Заполните данные и добавьте товары"), 400
    order_id = uuid.uuid4().hex[:8].upper()
    record = {"order_id": order_id, "created_at": datetime.now().isoformat(timespec="seconds"),
              "name": name, "phone": phone, "address": address,
              "comment": str(data.get("comment", "")), "items": items}
    with (ROOT / "orders.jsonl").open("a", encoding="utf-8") as f:
        f.write(json.dumps(record, ensure_ascii=False) + "\n")
    return jsonify(ok=True, order_id=order_id)

@app.post("/api/message")
def message():
    data = request.get_json(silent=True) or {}
    if not str(data.get("name", "")).strip() or not str(data.get("message", "")).strip():
        return jsonify(error="Заполните имя и сообщение"), 400
    record = {"created_at": datetime.now().isoformat(timespec="seconds"),
              "name": data.get("name"), "phone": data.get("phone"), "message": data.get("message")}
    with (ROOT / "messages.jsonl").open("a", encoding="utf-8") as f:
        f.write(json.dumps(record, ensure_ascii=False) + "\n")
    return jsonify(ok=True)

if __name__ == "__main__":
    print("ATELIER запущен: http://127.0.0.1:5000")
    app.run(host="0.0.0.0", port=5000, debug=False)
