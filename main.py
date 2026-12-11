import json
import os
from datetime import datetime
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

app = FastAPI(title="API учёта и управления объектами")

OBJECTS_FILE = "objects.json"
BOOKINGS_FILE = "bookings.json"

DEFAULT_OBJECTS = [
    {
        "id": "71",
        "price": 1250000,
        "price_formatted": "1 250 000 ₽",
        "area": 5.0,
        "area_formatted": "5 соток",
        "per_sotka": "250 000 ₽",
        "cad_number": "50:31:0020501:10147",
        "description": "Рядом с лесом",
        "full_description": "Объект правильной формы рядом с лесным массивом. Удобный подъезд и базовые коммуникации по границе.",
        "communications": "Электричество 15 кВт, подъездная дорога",
        "relief": "Ровный, сухой",
        "size_category": "small",
        "image": "images/plot1.jpg",
        "status": "available",
        "pin_top": "34%",
        "pin_left": "25%"
    },
    {
        "id": "34",
        "price": 1500000,
        "price_formatted": "1 500 000 ₽",
        "area": 6.0,
        "area_formatted": "6 соток",
        "per_sotka": "250 000 ₽",
        "cad_number": "50:31:0020501:10115",
        "description": "Ровный рельеф",
        "full_description": "Объект с ровным рельефом в центральной зоне схемы. Удобный доступ от внутренних проездов.",
        "communications": "Электричество 15 кВт, уличное освещение",
        "relief": "Ровный, без уклона",
        "size_category": "small",
        "image": "images/plot2.jpg",
        "status": "available",
        "pin_top": "21%",
        "pin_left": "44%"
    },
    {
        "id": "43",
        "price": 1750000,
        "price_formatted": "1 750 000 ₽",
        "area": 7.0,
        "area_formatted": "7 соток",
        "per_sotka": "250 000 ₽",
        "cad_number": "50:31:0020501:10122",
        "description": "Открытый край",
        "full_description": "Просторный объект в верхней части схемы с хорошим освещением и удобным заездом.",
        "communications": "Электричество 15 кВт, дорога с твёрдым покрытием",
        "relief": "Ровный",
        "size_category": "large",
        "image": "images/plot3.jpg",
        "status": "available",
        "pin_top": "12%",
        "pin_left": "56%"
    },
    {
        "id": "92",
        "price": 2147500,
        "price_formatted": "2 147 500 ₽",
        "area": 8.6,
        "area_formatted": "8.6 соток",
        "per_sotka": "249 700 ₽",
        "cad_number": "50:31:0020501:10098",
        "description": "У водного объекта",
        "full_description": "Крупный объект в восточной части схемы рядом с водной линией. Спокойное расположение и удобный подъезд.",
        "communications": "Электричество 15 кВт, подъездной путь",
        "relief": "Лёгкий естественный уклон",
        "size_category": "large",
        "image": "images/yakshino.jpg",
        "status": "available",
        "pin_top": "68%",
        "pin_left": "67%"
    }
]


class BookingRequest(BaseModel):
    plot_id: str
    name: str
    phone: str


class StatusUpdate(BaseModel):
    status: str


def load_json(filepath, default_data):
    if not os.path.exists(filepath):
        save_json(filepath, default_data)
        return default_data
    with open(filepath, "r", encoding="utf-8") as file:
        try:
            return json.load(file)
        except json.JSONDecodeError:
            return default_data


def save_json(filepath, data):
    with open(filepath, "w", encoding="utf-8") as file:
        json.dump(data, file, ensure_ascii=False, indent=4)



# Центры подписей участков на genplan.jpg (пиксели, размер картинки 1159x722)
PLOT_PINS = {
    "3": (168, 73), "9": (240, 80), "8": (221, 126), "33": (501, 121), "34": (499, 175), "22": (439, 201),
    "43": (661, 88), "44": (655, 158), "50": (756, 131), "55": (887, 121), "49": (770, 214), "37": (583, 229),
    "46": (628, 232), "62": (724, 326), "88": (730, 397), "76": (83, 320),
    "73": (186, 236), "72": (238, 247), "71": (286, 255), "70": (333, 264),
    "77": (169, 296), "78": (222, 299), "79": (272, 308), "80": (320, 316), "81": (368, 325), "82": (417, 333),
    "83": (466, 341), "84": (515, 350), "85": (554, 357), "86": (613, 367), "87": (653, 374),
    "103": (162, 368), "102": (222, 381), "101": (272, 388), "100": (320, 397), "99": (369, 406),
    "98": (419, 415), "97": (469, 423),
    "105": (150, 432), "106": (207, 437), "107": (257, 446), "108": (306, 454), "109": (356, 463),
    "110": (406, 472), "111": (457, 481),
    "95": (569, 441), "94": (619, 449), "93": (669, 458), "92": (742, 474),
    "113": (557, 499), "114": (608, 508), "115": (659, 517), "116": (710, 526), "117": (768, 537),
    "9999": (189, 519), "10000": (240, 528), "10001": (291, 537), "10007": (340, 546), "10008": (391, 556),
    "10009": (442, 565), "10010": (494, 574), "10011": (545, 583), "10012": (597, 592), "10013": (648, 601),
    "10005": (172, 579), "10003": (224, 588), "10002": (274, 597), "10006": (326, 606), "10020": (377, 617),
    "10019": (429, 627), "10018": (481, 636), "10017": (533, 645), "10016": (585, 654), "10014": (636, 663),
}
MAP_W, MAP_H = 1159, 722


def make_placeholder(plot_id, x, y):
    return {
        "id": plot_id,
        "price": 0,
        "price_formatted": "Цена по запросу",
        "area": 0,
        "area_formatted": "уточняется",
        "per_sotka": "—",
        "cad_number": "уточняется",
        "description": "Данные уточняются",
        "full_description": "Подробное описание объекта скоро появится.",
        "communications": "Уточняется",
        "relief": "Уточняется",
        "size_category": "unknown",
        "image": "images/plot1.jpg",
        "status": "available",
        "pin_top": f"{y / MAP_H * 100:.1f}%",
        "pin_left": f"{x / MAP_W * 100:.1f}%",
    }


def ensure_all_objects():
    """Добавляет в objects.json недостающие участки со схемы (существующие не трогает)."""
    objects = load_json(OBJECTS_FILE, DEFAULT_OBJECTS)
    known = {obj["id"] for obj in objects}
    added = False
    for plot_id, (x, y) in PLOT_PINS.items():
        if plot_id not in known:
            objects.append(make_placeholder(plot_id, x, y))
            added = True
    if added:
        save_json(OBJECTS_FILE, objects)
    return objects


@app.get("/")
def read_root():
    return FileResponse("index.html")


@app.get("/api/objects")
def get_objects():
    return ensure_all_objects()


@app.post("/api/book")
def create_booking(booking: BookingRequest):
    if len(booking.name.strip()) < 2:
        raise HTTPException(status_code=400, detail="Укажите корректное имя")

    digits = "".join(ch for ch in booking.phone if ch.isdigit())
    if len(digits) != 11:
        raise HTTPException(status_code=400, detail="Укажите корректный номер телефона")

    objects = load_json(OBJECTS_FILE, DEFAULT_OBJECTS)
    target_object = None

    for obj in objects:
        if obj["id"] == booking.plot_id:
            target_object = obj
            break

    if not target_object:
        raise HTTPException(status_code=404, detail="Объект не найден")

    if target_object["status"] != "available":
        raise HTTPException(status_code=400, detail="Объект уже забронирован")

    target_object["status"] = "booked"
    save_json(OBJECTS_FILE, objects)

    bookings = load_json(BOOKINGS_FILE, [])
    bookings.append({
        "plot_id": booking.plot_id,
        "name": booking.name.strip(),
        "phone": booking.phone.strip(),
        "created_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    })
    save_json(BOOKINGS_FILE, bookings)

    return {"status": "ok", "message": "Заявка принята, статус объекта обновлён"}


@app.patch("/api/objects/{plot_id}")
def update_object_status(plot_id: str, payload: StatusUpdate):
    objects = load_json(OBJECTS_FILE, DEFAULT_OBJECTS)
    for obj in objects:
        if obj["id"] == plot_id:
            obj["status"] = payload.status
            save_json(OBJECTS_FILE, objects)
            return {"status": "ok", "object": obj}
    raise HTTPException(status_code=404, detail="Объект не найден")


@app.get("/api/bookings")
def get_bookings():
    return load_json(BOOKINGS_FILE, [])


app.mount("/", StaticFiles(directory="."), name="static")
