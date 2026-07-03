# Birthday Website

A small Python + Flask birthday website inspired by the email/attachment reveal style.

## Run

```bash
python -m pip install -r requirements.txt
python app.py
```

Then open:

```txt
http://localhost:5000
```

## Edit the website

Change names, the short email, the birthday letter, memory photos, reasons, birthday privileges, itinerary, dress code, and final message in `content.py`.

## Add a real photo

Put your image in `static/images/`, then update this line in `content.py`:

```python
"main_photo": "/static/images/your-photo.jpg",
```

For the memory strip, update the `memory_photos` list in `content.py`.
