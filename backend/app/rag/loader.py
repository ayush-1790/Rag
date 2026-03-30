from langchain_community.document_loaders import (
    PyPDFLoader,
    TextLoader,
    BSHTMLLoader,
    CSVLoader,
    UnstructuredExcelLoader,
    Docx2txtLoader
)
import os
import uuid
from app.config import DATA_PATH

def get_loader(file_path):
    file_ext = os.path.splitext(file_path)[1].lower()
    loader_mapping = {
        ".pdf": PyPDFLoader,
        ".txt": TextLoader,
        ".html": BSHTMLLoader,
        ".csv": CSVLoader,
        ".xlsx": UnstructuredExcelLoader,
        ".xls": UnstructuredExcelLoader,
        ".docx": Docx2txtLoader,
    }
    
    if file_ext in loader_mapping:
        return loader_mapping[file_ext](file_path)
    return None

def load_documents(data_path=DATA_PATH):
    docs = []
    
    # Ensure data_path exist, if not create or return empty
    if not os.path.exists(data_path):
        print(f"Data path {data_path} does not exist.")
        return []

    for file in os.listdir(data_path):
        file_path = os.path.join(data_path, file)
        loader = get_loader(file_path)
        if loader:
            try:
                file_docs = loader.load()
                doc_id = str(uuid.uuid4())

                for i, d in enumerate(file_docs):
                    d.metadata.update({
                        "source": file,
                        "doc_id": doc_id,
                        "page": d.metadata.get("page", i),
                        "category": classify_doc(file)
                    })

                docs.extend(file_docs)
            except Exception as e:
                print(f"Error loading {file}: {e}")

    return docs


def classify_doc(filename):
    name = filename.lower()
    if "india" in name or "independence" in name:
        return "history"
    return "general"
