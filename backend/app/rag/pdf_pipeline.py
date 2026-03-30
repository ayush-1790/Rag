from app.rag.pg_vectordb import load_vector_db
from app.embeddings.embedder import get_embeddings
from app.services.llm import LLMService
from app.utils.prompt import build_rag_prompt
import logging

logger = logging.getLogger(__name__)

def run_rag(question: str, file_name: str):
    logger.info(f"Starting RAG query for file: {file_name}")
    embeddings = get_embeddings()
    llm = LLMService.get_llm()
    
    db = load_vector_db(embeddings, collection_name=file_name)
    retriever = db.as_retriever(search_kwargs={"k": 3})
    
    docs = retriever.invoke(question) 
    context = "\n\n---\n\n".join([doc.page_content for doc in docs])
    
    prompt = build_rag_prompt(question, context)
    answer = llm.invoke(prompt)
    
    return answer, docs