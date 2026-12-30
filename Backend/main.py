from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, UploadFile, File #import fastapi so we can create our api
import shutil # copies file contents 
import os #create destination path inside the uplods fodler
import pymupdf # extracts text from PDF files

app = FastAPI() # creates our backend application 
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
@app.get("/") #creates a get endpoint at the home URL /.
def home():   #defines the function that runs when sommeone visits that URL 
    return {"message": "LearnEase backend is running!"}  #sends a json response to the visitor 

@app.post("/upload-pdf") #create a post api endpoint for uploading pdfs 
def upload_pdf(file: UploadFile = File(...)): # receives the uploaded file

    if not file.filename.lower().endswith(".pdf"): # checks whether the filename ends with .pdf
        return {"error": "Only PDF files are allowed"}

    file_path = os.path.join("uploads", file.filename) # creates the file storage papth

    with open(file_path, "wb") as buffer: #opens a file in write binary mode
        shutil.copyfileobj(file.file, buffer) # copies the uploaded pdf into our destination file

    # Extract text from the uploaded PDF automatically
    pdf = pymupdf.open(file_path)
    all_text = ""
    for page_number, page in enumerate(pdf):
        all_text += f"\n--- Page {page_number + 1} ---\n"
        all_text += page.get_text()
    pdf.close()

    with open("extracted_text.txt", "w", encoding="utf-8") as text_file:
        text_file.write(all_text)

    return {
        "message": "PDF uploaded and text extracted successfully!",
        "filename": file.filename,
        "text": all_text
    }
  # NEW API: Get extracted text
@app.get("/get-text")
def get_text():
    with open("extracted_text.txt", "r", encoding="utf-8") as file:
        text = file.read()

    return {"text": text}