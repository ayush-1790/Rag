from __future__ import annotations
from typing import List, Sequence, Union
import numpy as np
from FlagEmbedding import FlagModel
from langchain_core.embeddings import Embeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter


class BGEEmbeddings(Embeddings):
    def __init__(self):
        self.model = FlagModel(
            "BAAI/bge-large-en",
            query_instruction_for_retrieval="Represent this sentence for searching relevant passages:",
            use_fp16=False
        )

    def embed_documents(self, texts: List[str]) -> List[List[float]]:
        # Map list[str] to List[List[float]]
        return self.model.encode(
            texts,
            batch_size=32,
            max_length=512
        ).tolist()

    def embed_query(self, text: str) -> List[float]:
        # Return a single vector for queries
        return self.model.encode_queries(
            [text],
            max_length=512
        )[0].tolist()


def split_documents(docs):
    """Splits documents into smaller chunks for vectorization."""
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=700,
        chunk_overlap=50,
        add_start_index=True
    )
    return text_splitter.split_documents(docs)


_embeddings_instance = None


def get_embeddings():
    global _embeddings_instance
    if _embeddings_instance is None:
        _embeddings_instance = BGEEmbeddings()
    return _embeddings_instance


def embed_text(text_or_texts: Union[str, Sequence[str]]) -> Union[List[float], List[List[float]]]:
    embeddings = get_embeddings()
    if isinstance(text_or_texts, str):
        return embeddings.embed_query(text_or_texts)
    else:
        return embeddings.embed_documents(list(text_or_texts))
