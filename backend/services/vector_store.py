import chromadb
from chromadb.config import Settings
from sentence_transformers import SentenceTransformer
import os
from dotenv import load_dotenv

load_dotenv()

CHROMA_PATH = os.getenv("CHROMA_DB_PATH", "./chroma_db")

class VectorStoreService:
    def __init__(self):
        self.client = chromadb.PersistentClient(path=CHROMA_PATH)
        self.collection = self.client.get_or_create_collection(name="aml_rules")
        self.model = SentenceTransformer('all-MiniLM-L6-v2') 
        # Using a small, fast model for embeddings. Can be swapped for OpenAI.

    def add_rule(self, rule_text: str, rule_id: str, metadata: dict = None):
        embedding = self.model.encode(rule_text).tolist()
        self.collection.add(
            documents=[rule_text],
            embeddings=[embedding],
            metadatas=[metadata or {}],
            ids=[rule_id]
        )

    def search_rules(self, query: str, n_results: int = 5):
        embedding = self.model.encode(query).tolist()
        results = self.collection.query(
            query_embeddings=[embedding],
            n_results=n_results
        )
        return results

vector_store = VectorStoreService()
