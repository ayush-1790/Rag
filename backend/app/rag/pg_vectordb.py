import json
import psycopg2
from langchain_community.vectorstores import PGVector
from app.config import (
    PG_CONNECTION_STRING,
    POSTGRES_USER,
    POSTGRES_PASSWORD,
    POSTGRES_HOST,
    POSTGRES_PORT,
    POSTGRES_DB
)
import logging

logger = logging.getLogger(__name__)

def create_vector_db(chunks, embeddings, collection_name, collection_metadata=None):
    # Step 1: Create embeddings and collection
    db = PGVector.from_documents(
        embedding=embeddings,
        documents=chunks,
        collection_name=collection_name,
        connection_string=PG_CONNECTION_STRING,
        use_jsonb=True,
        pre_delete_collection=True,
    )
    
    # Step 2: Manually update collection-level metadata if provided
    if collection_metadata:
        try:
            logger.info(f"Updating collection-level metadata for: {collection_name}...")
            conn = psycopg2.connect(
                user=POSTGRES_USER,
                password=POSTGRES_PASSWORD,
                host=POSTGRES_HOST,
                port=POSTGRES_PORT,
                dbname=POSTGRES_DB
            )
            cur = conn.cursor()
            query = "UPDATE langchain_pg_collection SET cmetadata = %s WHERE name = %s;"
            cur.execute(query, (json.dumps(collection_metadata), collection_name))
            conn.commit()
            cur.close()
            conn.close()
            logger.info("Collection metadata updated successfully.")
        except Exception as e:
            logger.error(f"Error updating collection metadata: {e}")
            
    return db

def load_vector_db(embeddings, collection_name):
    return PGVector(
        collection_name=collection_name,
        connection_string=PG_CONNECTION_STRING,
        embedding_function=embeddings,
        use_jsonb=True,
    )
