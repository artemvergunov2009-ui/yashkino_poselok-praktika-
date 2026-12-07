import json
import os
from datetime import datetime
from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

app = FastAPI()

BOOKINGS_FILE = "bookings.json"


class BookingRequest(BaseModel):
    plot: str
    name: str
    phone: str


@app.get("/")
def read_root():
    return FileResponse("index.html")


@app.post("/api/book")
def create_booking(booking: BookingRequest):
    bookings = []

    if os.path.exists(BOOKINGS_FILE):
        with open(BOOKINGS_FILE, "r", encoding="utf-8") as file:
            try:
                bookings = json.load(file)
            except json.JSONDecodeError:
                bookings = []

    new_entry = {
        "plot": booking.plot,
        "name": booking.name,
        "phone": booking.phone,
        "created_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }

    bookings.append(new_entry)

    with open(BOOKINGS_FILE, "w", encoding="utf-8") as file:
        json.dump(bookings, file, ensure_ascii=False, indent=4)

    return {"status": "ok", "message": "Заявка сохранена"}


@app.get("/api/bookings")
def get_bookings():
    if os.path.exists(BOOKINGS_FILE):
        with open(BOOKINGS_FILE, "r", encoding="utf-8") as file:
            return json.load(file)
    return []


app.mount("/", StaticFiles(directory="."), name="static")
