
import fitz #imports pymupdf into our python program 

pdf = fitz.open("uploads/hindi sample pdf.pdf") #open the uploaded pdf 

all_text = "" # creates an empty string .. we ll collect text from every page in this variable 

for page_number, page in enumerate(pdf): # loops through every page of the pdf 
    text = page.get_text() #extracts text from the current page 

    all_text += f"\n--- Page {page_number + 1} ---\n"
    all_text += text

with open("extracted_text.txt", "w", encoding="utf-8") as file:
    file.write(all_text) #writes all collected text into the text file 

print("Text extracted and saved successfully!")
