import numpy as np
from app.database.mongodb import get_collection

def cosine_similarity(a, b):
    a = np.asarray(a, dtype=np.float32).reshape(-1)
    b = np.asarray(b, dtype=np.float32).reshape(-1)
    
    # Handle dimension mismatch gracefully
    if a.shape != b.shape:
        return 0.0
        
    denom = float(np.linalg.norm(a) * np.linalg.norm(b))
    if denom == 0.0:
        return 0.0
    return float(np.dot(a, b) / denom)


def similarity_search(query_embedding, collection_name=None, top_k=3):
    from app.database.mongodb import get_collections_coll, get_embeddings_coll
    import logging
    logger = logging.getLogger(__name__)

    query_filter = {"embedding": {"$exists": True}}
    
    # If collection_name provided, find its ID first
    if collection_name:
        coll_record = get_collections_coll().find_one({"name": collection_name})
        if coll_record:
            query_filter["collection_id"] = coll_record["_id"]
        else:
            logger.warning(f"Collection '{collection_name}' not found in registry.")
            return []

    collection = get_embeddings_coll()
    docs = list(collection.find(query_filter))
    logger.info(f"MongoDB search: found {len(docs)} documents with embeddings.")
    
    if len(docs) == 0:
        logger.warning(f"No documents with embeddings found.")
        return []
    
    scored_docs = []
    for doc in docs:
        emb = doc.get("embedding")
        if emb is None:
            continue
        score = cosine_similarity(query_embedding, emb)
        scored_docs.append((score, doc))

    scored_docs.sort(reverse=True, key=lambda x: x[0])
    top_docs = scored_docs[:top_k]
    
    if top_docs:
        logger.info(f"Top similarity score: {top_docs[0][0]:.4f}")
    
    return [doc for score, doc in top_docs]

def add_documents(documents, collection_name=None):
    """Inserts multiple documents into the MongoDB embeddings collection."""
    from app.database.mongodb import get_collections_coll, get_embeddings_coll
    
    collection_id = None
    if collection_name:
        # Get or create collection record
        coll_record = get_collections_coll().find_one_and_update(
            {"name": collection_name},
            {"$set": {"name": collection_name}},
            upsert=True,
            return_document=True
        )
        collection_id = coll_record["_id"]

    if documents:
        # Attach collection_id to documents
        for doc in documents:
            if collection_id:
                doc["collection_id"] = collection_id
        
        get_embeddings_coll().insert_many(documents)
