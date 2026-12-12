from django.conf import settings
from pydantic import BaseModel, Field
from langchain_core.prompts import ChatPromptTemplate
from langchain_google_genai import ChatGoogleGenerativeAI


class StructuredSummary(BaseModel):
    short_summary: str = Field(default="", description="A crisp 2-3 sentence executive summary of the document.")
    detailed_summary: str = Field(default="", description="A comprehensive multi-paragraph summary covering main topics and findings.")
    key_points: list[str] = Field(default_factory=list, description="5 to 8 bullet-style key takeaways from the document.")
    keywords: list[str] = Field(default_factory=list, description="5 to 10 important domain keywords or topics.")


SUMMARY_SYSTEM_PROMPT = """You are an expert AI Research Analyst.
Analyze the provided document text and produce a comprehensive, accurate structured summary.
Base your output strictly on the provided text without inventing facts."""

SUMMARY_HUMAN_PROMPT = """Document Filename: {filename}

Document Text:
{text}"""


def generate_document_summary(document_id: int, filename: str, extracted_text: str) -> dict:
    trimmed_text = extracted_text[:45000]

    prompt = ChatPromptTemplate.from_messages(
        [
            ("system", SUMMARY_SYSTEM_PROMPT),
            ("human", SUMMARY_HUMAN_PROMPT),
        ]
    )

    llm = ChatGoogleGenerativeAI(
        model=settings.GEMINI_MODEL,
        google_api_key=settings.GEMINI_API_KEY,
        temperature=0.2,
    )

    structured_llm = llm.with_structured_output(StructuredSummary)
    chain = prompt | structured_llm

    result: StructuredSummary = chain.invoke(
        {"filename": filename, "text": trimmed_text}
    )

    return {
        "document_id": document_id,
        "filename": filename,
        "short_summary": result.short_summary,
        "detailed_summary": result.detailed_summary,
        "key_points": result.key_points,
        "keywords": result.keywords,
    }