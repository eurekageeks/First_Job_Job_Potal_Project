from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pymongo import MongoClient
from pydantic import BaseModel, EmailStr
from bson import ObjectId
from bson.errors import InvalidId
from fastapi import UploadFile, File
import shutil
import os
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from auth import (
    hash_password,
    verify_password,
    create_token,
    get_current_user
)

# -----------------------
# APP INIT
# -----------------------
app = FastAPI()

# -----------------------
# CORS
# -----------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173"
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# -----------------------
# MongoDB
# -----------------------
client = MongoClient("mongodb+srv://sujaldubey35_db_user:uyaZCESOxWVLEIRR@cluster0.xax98el.mongodb.net/?appName=Cluster0")
db = client["job_portal"]
users_collection = db["users"]

# -----------------------
# Schemas
# -----------------------
class RegisterUser(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str


class LoginSchema(BaseModel):
    email: EmailStr
    password: str
    
class CompanyProfile(BaseModel):
    companyName: str
    website: str | None = None
    industry: str | None = None
    companySize: str | None = None
    foundedYear: int | None = None
    linkedinPage: str | None = None
    location: str | None = None
    description: str | None = None    


# -----------------------
# AUTH ROUTES
# -----------------------
@app.post("/register")
async def register(user: RegisterUser):
    new_user = {
        "name": user.name,
        "email": user.email,
        "password": hash_password(user.password),
        "role": user.role
    }

    users_collection.insert_one(new_user)

    return {"message": "User registered"}


@app.post("/auth/login")
def login(data: LoginSchema):
    user = users_collection.find_one({"email": data.email})

    if not user or not verify_password(data.password, user["password"]):
        raise HTTPException(status_code=400, detail="Invalid credentials")

    token = create_token({
        "sub": user["email"],
        "role": user["role"]
    })

    return {
    "success": True,
    "token": token,
    "user": {
        "_id": str(user["_id"]),
        "name": user["name"],   # ADD THIS
        "email": user["email"],
        "role": user["role"]
    }
}


@app.get("/auth/me")
def get_me(current_user: dict = Depends(get_current_user)):
    return current_user


# -----------------------
# JOB ROUTES
# -----------------------

# Create Job
@app.post("/api/jobs")
def create_job(job: dict, current_user: dict = Depends(get_current_user)):
    job["created_by"] = current_user["email"]
    job["applications"] = []
    db.jobs.insert_one(job)

    return {"success": True}


# Get employer jobs
@app.get("/api/jobs/my")
def get_my_jobs(current_user: dict = Depends(get_current_user)):
    jobs = list(db.jobs.find({"created_by": current_user["email"]}))

    for job in jobs:
        job["_id"] = str(job["_id"])
        job["applications"] = job.get("applications", [])

    return jobs


# Get single job
@app.get("/api/jobs/{job_id}")
def get_job(job_id: str):
    job = db.jobs.find_one({"_id": ObjectId(job_id)})

    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    job["_id"] = str(job["_id"])
    return job


# Get all jobs with filters
@app.get("/api/jobs")
def get_jobs(
    search: str = Query(None),
    location: str = Query(None),
    experience: str = Query(None),
    page: int = 1,
    limit: int = 8
):

    query = {}

    if search:
        query["title"] = {"$regex": search, "$options": "i"}

    if location:
        query["location"] = {"$regex": location, "$options": "i"}

    if experience:
        query["experience"] = {"$regex": experience, "$options": "i"}

    skip = (page - 1) * limit

    jobs = list(db.jobs.find(query).skip(skip).limit(limit))
    total = db.jobs.count_documents(query)

    for job in jobs:
        job["_id"] = str(job["_id"])
        job["applications"] = job.get("applications", [])

    return {
        "jobs": jobs,
        "total": total,
        "totalPages": (total + limit - 1) // limit
    }
    
    # -----------------------
# USER ROUTES
# -----------------------

@app.get("/users/{user_id}")
def get_user(user_id: str):
    try:
        user = users_collection.find_one({"_id": ObjectId(user_id)})
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid user id")

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user["_id"] = str(user["_id"])

    user["employments"] = user.get("employments", [])
    user["accomplishments"] = user.get("accomplishments", [])
    user["certifications"] = user.get("certifications", [])

    return user


@app.post("/users/{user_id}/employments")
def add_employment(user_id: str, employment: dict):
    users_collection.update_one(
        {"_id": ObjectId(user_id)},
        {"$push": {"employments": employment}}
    )
    return {"success": True}


@app.post("/users/{user_id}/accomplishments")
def add_accomplishment(user_id: str, accomplishment: dict):
    users_collection.update_one(
        {"_id": ObjectId(user_id)},
        {"$push": {"accomplishments": accomplishment}}
    )
    return {"success": True}


@app.post("/users/{user_id}/certifications")
def add_certification(user_id: str, certification: dict):
    users_collection.update_one(
        {"_id": ObjectId(user_id)},
        {"$push": {"certifications": certification}}
    )
    return {"success": True}
@app.put("/employer/company-profile/{user_id}")
def update_company_profile(
    user_id: str,
    profile: CompanyProfile,
    current_user: dict = Depends(get_current_user)
):

    try:
        users_collection.update_one(
            {"_id": ObjectId(user_id)},
            {
                "$set": {
                    "companyProfile.companyName": profile.companyName,
                    "companyProfile.website": profile.website,
                    "companyProfile.industry": profile.industry,
                    "companyProfile.companySize": profile.companySize,
                    "companyProfile.foundedYear": profile.foundedYear,
                    "companyProfile.linkedinPage": profile.linkedinPage,
                    "companyProfile.location": profile.location,
                    "companyProfile.description": profile.description
                }
            }
        )

    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid user id")

    return {"message": "Profile updated"}
    


@app.post("/employer/upload-logo/{user_id}")
async def upload_logo(user_id: str, file: UploadFile = File(...)):

    file_location = f"uploads/logos/{user_id}_{file.filename}"

    os.makedirs("uploads/logos", exist_ok=True)

    with open(file_location, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    users_collection.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {"companyProfile.logo": file_location}}
    )

    return {
    "message": "Logo uploaded",
    "logo": file_location
}

@app.post("/employer/upload-cover/{user_id}")
async def upload_cover(user_id: str, file: UploadFile = File(...)):

    file_location = f"uploads/covers/{user_id}_{file.filename}"

    os.makedirs("uploads/covers", exist_ok=True)

    with open(file_location, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    users_collection.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {"companyProfile.coverImage": file_location}}
    )

    return {
    "message": "Cover uploaded",
    "coverImage": file_location
}

@app.get("/employer/company-profile/{user_id}")
def get_company_profile(
    user_id: str,
    current_user: dict = Depends(get_current_user)
):

    user = users_collection.find_one({"_id": ObjectId(user_id)})

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return user.get("companyProfile", {})