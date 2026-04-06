from pymongo import MongoClient

MONGO_URL = "mongodb+srv://sujaldubey35_db_user:uyaZCESOxWVLEIRR@cluster0.xax98el.mongodb.net/?appName=Cluster0"

client = MongoClient(MONGO_URL)
db = client["login_app"]

users_collection = db["users"]