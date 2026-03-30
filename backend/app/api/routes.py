from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from app.schemas.request import QuestionRequest, QuestionWithFileRequest
from app.schemas.response import AnswerResponse, PdfAnswerResponse
from app.rag.mongo_pipeline import run_mongo_rag
from app.rag.pdf_pipeline import run_rag as run_pdf_rag
from app.services.indexer import index_document
import os
import shutil

router = APIRouter()


@router.get("/api/collections")
def list_collections():
    from app.database.mongodb import get_collections_coll
    import psycopg2
    from app.config import PG_CONNECTION_STRING
    
    # Fetch Mongo collections
    mongo_cols = list(get_collections_coll().find({}, {"_id": 0, "name": 1}))
    
    # Fetch Postgres collections
    pg_cols = []
    try:
        conn = psycopg2.connect(PG_CONNECTION_STRING.replace("postgresql+psycopg2://", "postgresql://"))
        cur = conn.cursor()
        cur.execute("SELECT name FROM langchain_pg_collection;")
        pg_cols = [r[0] for r in cur.fetchall()]
        cur.close()
        conn.close()
    except Exception as e:
        print(f"Error fetching PG collections: {e}")

    return {
        "mongo": [c["name"] for c in mongo_cols],
        "postgres": pg_cols if pg_cols else ["14271.pdf", "India's Struggle for Independence Bipan chandra.pdf", "ragquest.txt"]
    }


def serialize_mongo(obj):
    """Recursively convert non-JSON-serializable objects (like ObjectId) to strings."""
    if isinstance(obj, list):
        return [serialize_mongo(i) for i in obj]
    if isinstance(obj, dict):
        return {k: serialize_mongo(v) for k, v in obj.items()}
    if isinstance(obj, (str, int, float, bool, type(None))):
        return obj
    return str(obj)


@router.post("/api/ask", response_model=AnswerResponse)
def ask_question(request: QuestionRequest):
    answer, docs = run_mongo_rag(request.question, collection_name=request.collection_name)

    # Return answer along with formatted sources
    return {
        "query": request.question,
        "answer": answer,
        "sources": [{
            # Parity fallback
            "content": (doc.get("page_content") or doc.get("text", ""))[:200],
            "metadata": serialize_mongo(doc.get("metadata") or {k: v for k, v in doc.items() if k != "embedding" and k != "_id"})
        } for doc in docs]
    }


@router.post("/api/pdf-query", response_model=PdfAnswerResponse)
def query_pdf_rag(request: QuestionWithFileRequest):
    answer, docs = run_pdf_rag(request.query, request.file_name)

    return {
        "query": request.query,
        "answer": answer,
        "sources": [{
            "content": doc.page_content[:200],
            "metadata": serialize_mongo(doc.metadata)
        } for doc in docs]
    }


@router.post("/api/upload")
async def upload_document(
    file: UploadFile = File(...),
    database: str = Form(...)
):
    """Uploads a PDF and indexes it in the selected database."""
    allowed_extensions = {".pdf", ".txt", ".html", ".csv", ".xlsx", ".xls", ".docx"}
    file_ext = os.path.splitext(file.filename)[1].lower()
    if file_ext not in allowed_extensions:
        raise HTTPException(
            status_code=400, detail=f"Unsupported file type. Supported: {', '.join(allowed_extensions)}")

    temp_path = f"temp_{file.filename}"
    try:
        with open(temp_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        await index_document(temp_path, file.filename, database)

        return {"message": f"Successfully indexed {file.filename} in {database}"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)
