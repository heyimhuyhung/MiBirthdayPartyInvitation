from flask import Flask, render_template, send_from_directory, url_for
import os
import shutil

from content import BIRTHDAY_DATA
from countdown import COUNTDOWN_DATA, get_countdown_status


app = Flask(__name__)


@app.route("/")
def home():
    countdown_status = get_countdown_status()
    return render_template(
        "index.html",
        data=BIRTHDAY_DATA,
        countdown=COUNTDOWN_DATA,
        countdown_status=countdown_status,
    )


@app.route("/timeline_images/<path:filename>")
def timeline_image(filename):
    timeline_dir = os.path.join(app.root_path, "Ảnh babe", "Ảnh timeline")
    return send_from_directory(timeline_dir, filename)


@app.route("/raw_images/<path:filename>")
def raw_image(filename):
    images_dir = os.path.join(app.root_path, "Ảnh babe")
    return send_from_directory(images_dir, filename)


def ensure_static_images():
    """Copy selected images from 'Ảnh babe' into 'static/images' for deployment.

    This runs on startup and will skip files that already exist in static.
    """
    base = app.root_path
    src_root = os.path.join(base, "Ảnh babe")
    dst_root = os.path.join(base, "static", "images")

    copies = [
        # memory photos (Nhóm 4 kiểu)
        (os.path.join(src_root, "Nhóm 4 kiểu", "Ảnh 1.jpg"), os.path.join(dst_root, "memory", "Ảnh 1.jpg")),
        (os.path.join(src_root, "Nhóm 4 kiểu", "Ảnh 2.jpg"), os.path.join(dst_root, "memory", "Ảnh 2.jpg")),
        (os.path.join(src_root, "Nhóm 4 kiểu", "Ảnh 3.jpg"), os.path.join(dst_root, "memory", "Ảnh 3.jpg")),
        (os.path.join(src_root, "Nhóm 4 kiểu", "Ảnh 4.jpg"), os.path.join(dst_root, "memory", "Ảnh 4.jpg")),
        # timeline images
        (os.path.join(src_root, "Ảnh timeline", "Đón nhà đi hẹn hò.jpg"), os.path.join(dst_root, "timeline", "Đón nhà đi hẹn hò.jpg")),
        (os.path.join(src_root, "Ảnh timeline", "Steak Date.jpg"), os.path.join(dst_root, "timeline", "Steak Date.jpg")),
        (os.path.join(src_root, "Ảnh timeline", "Chạng Vạng.jpg"), os.path.join(dst_root, "timeline", "Chạng Vạng.jpg")),
        (os.path.join(src_root, "Ảnh timeline", "ảnh tổ chức sinh nhật.jpg"), os.path.join(dst_root, "timeline", "ảnh tổ chức sinh nhật.jpg")),
        # dress mood image
        (os.path.join(src_root, "153e2d04-274c-4ae5-b2ca-1fc335abf68b.jpg"), os.path.join(dst_root, "mood", "153e2d04-274c-4ae5-b2ca-1fc335abf68b.jpg")),
    ]

    for src, dst in copies:
        try:
            dst_dir = os.path.dirname(dst)
            if not os.path.exists(dst_dir):
                os.makedirs(dst_dir, exist_ok=True)
            if os.path.exists(src) and not os.path.exists(dst):
                shutil.copy2(src, dst)
        except Exception:
            # Ignore copy errors — original raw route still works as fallback
            pass


if __name__ == "__main__":
    # Try to copy image assets into static/ so templates can use them directly.
    ensure_static_images()
    app.run(host="127.0.0.1", port=5000, debug=True)
