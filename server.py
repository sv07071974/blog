from flask import Flask, request, jsonify, send_from_directory
from pathlib import Path
import json
import time
import os

app = Flask(__name__)

ROOT = Path(__file__).parent.resolve()
DATA_DIR = Path("/data")
DATA_FILE = DATA_DIR / "comments.json"
ARTICLE_LIKES_FILE = DATA_DIR / "article_likes.json"


def load_comments():
    if not DATA_FILE.exists():
        return []
    try:
        return json.loads(DATA_FILE.read_text(encoding="utf-8"))
    except Exception:
        return []


def save_comments(comments):
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    DATA_FILE.write_text(json.dumps(comments, indent=2), encoding="utf-8")


def load_article_likes():
    if not ARTICLE_LIKES_FILE.exists():
        return {}
    try:
        return json.loads(ARTICLE_LIKES_FILE.read_text(encoding="utf-8"))
    except Exception:
        return {}


def save_article_likes(likes):
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    ARTICLE_LIKES_FILE.write_text(json.dumps(likes, indent=2), encoding="utf-8")


@app.route("/")
def index():
    # Serve your main page
    return send_from_directory(str(ROOT), "index.html")


@app.route("/<path:path>")
def static_files(path):
    # Serve CSS/JS/images etc. from same folder
    return send_from_directory(str(ROOT), path)


@app.route("/api/comments", methods=["GET", "POST"])
def comments():
    if request.method == "GET":
        return jsonify(load_comments())

    data = request.get_json(silent=True) or {}

    name = (data.get("name") or "").strip() or "Anonymous"
    comment_text = (data.get("comment") or "").strip()
    rating = int(data.get("rating") or 0)
    article = (data.get("article") or "").strip() or "index"

    if not comment_text:
        return jsonify({"error": "Comment text is required"}), 400

    comments = load_comments()
    new_comment = {
        "id": len(comments) + 1,
        "name": name,
        "article": article,
        "rating": max(0, min(5, rating)),
        "comment": comment_text,
        "timestamp": time.time(),
        "approved": False,
    }
    comments.append(new_comment)
    save_comments(comments)
    return jsonify(new_comment), 201


@app.route("/api/comments/update", methods=["POST"])
def update_comments():
    """Admin endpoint to update all comments (approve/delete)"""
    data = request.get_json(silent=True)
    if not isinstance(data, list):
        return jsonify({"error": "Invalid data format"}), 400
    
    save_comments(data)
    return jsonify({"success": True}), 200


@app.route("/api/comments/<int:comment_id>/like", methods=["POST"])
def like_comment(comment_id):
    """Increment like count for a comment"""
    comments = load_comments()
    
    for comment in comments:
        if comment.get("id") == comment_id:
            comment["likes"] = comment.get("likes", 0) + 1
            save_comments(comments)
            return jsonify({"likes": comment["likes"]}), 200
    
    return jsonify({"error": "Comment not found"}), 404


@app.route("/api/articles/<path:article_slug>/likes", methods=["GET"])
def get_article_likes(article_slug):
    """Get like count for an article"""
    likes = load_article_likes()
    return jsonify({"likes": likes.get(article_slug, 0)}), 200


@app.route("/api/articles/<path:article_slug>/like", methods=["POST"])
def like_article(article_slug):
    """Increment like count for an article"""
    likes = load_article_likes()
    likes[article_slug] = likes.get(article_slug, 0) + 1
    save_article_likes(likes)
    return jsonify({"likes": likes[article_slug]}), 200


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5501"))
    app.run(host="0.0.0.0", port=port)