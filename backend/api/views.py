import os
import uuid
import logging
from django.conf import settings
from django.db import connection
from django.contrib.auth import authenticate
from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from .models import Document, ChatHistory
from .serializers import (
    RegisterSerializer,
    LoginSerializer,
    UserSerializer,
    DocumentSerializer,
    ChatRequestSerializer,
    ChatHistorySerializer,
    SummaryRequestSerializer,
)
from .services.document_processor import extract_text_by_page, create_document_chunks
from .services.vector_store import add_chunks_to_faiss, delete_document_from_faiss
from .services.rag_pipeline import ask_question_rag
from .services.summary_service import generate_document_summary

logger = logging.getLogger(__name__)
ALLOWED_EXTENSIONS = {".pdf", ".png", ".jpg", ".jpeg"}


def _get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {
        "access_token": str(refresh.access_token),
        "refresh_token": str(refresh),
        "token_type": "bearer",
        "user": UserSerializer(user).data,
    }


@api_view(["GET"])
@permission_classes([AllowAny])
def health_check(request):
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
        return Response({"status": "ok", "database": "connected"}, status=status.HTTP_200_OK)
    except Exception as e:
        return Response(
            {"status": "error", "database": f"connection failed: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


@api_view(["POST"])
@permission_classes([AllowAny])
def register_user(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        return Response(_get_tokens_for_user(user), status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["POST"])
@permission_classes([AllowAny])
def login_user(request):
    serializer = LoginSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    user = authenticate(
        request,
        email=serializer.validated_data["email"],
        password=serializer.validated_data["password"],
    )
    if not user:
        return Response(
            {"detail": "Invalid email or password"},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    return Response(_get_tokens_for_user(user), status=status.HTTP_200_OK)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_current_user(request):
    return Response(UserSerializer(request.user).data, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def upload_document(request):
    uploaded_file = request.FILES.get("file")
    if not uploaded_file:
        return Response({"detail": "No file provided"}, status=status.HTTP_400_BAD_REQUEST)

    ext = os.path.splitext(uploaded_file.name)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        return Response(
            {"detail": "Unsupported file type. Allowed: PDF, PNG, JPG, JPEG"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user_dir = os.path.join(settings.MEDIA_ROOT, f"user_{request.user.id}")
    os.makedirs(user_dir, exist_ok=True)

    unique_name = f"{uuid.uuid4().hex}_{uploaded_file.name}"
    filepath = os.path.join(user_dir, unique_name)

    try:
        with open(filepath, "wb+") as destination:
            for chunk in uploaded_file.chunks():
                destination.write(chunk)

        pages_data = extract_text_by_page(filepath)
        if not pages_data:
            os.remove(filepath)
            return Response(
                {"detail": "No readable text could be extracted from the uploaded file."},
                status=status.HTTP_422_UNPROCESSABLE_ENTITY,
            )

        doc = Document.objects.create(
            user=request.user,
            filename=uploaded_file.name,
            filepath=filepath,
        )

        chunks, full_text = create_document_chunks(
            pages_data=pages_data,
            document_id=doc.id,
            user_id=request.user.id,
            filename=doc.filename,
        )

        add_chunks_to_faiss(user_id=request.user.id, chunks=chunks)

        doc.extracted_text = full_text
        doc.save()

        return Response(
            {
                "document": DocumentSerializer(doc).data,
                "chunks_created": len(chunks),
                "message": f"Uploaded and indexed '{doc.filename}' successfully.",
            },
            status=status.HTTP_201_CREATED,
        )
    except Exception as e:
        logger.exception("Document upload/processing error")
        if os.path.exists(filepath):
            os.remove(filepath)
        return Response(
            {"detail": f"Failed to process document: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def list_documents(request):
    search = request.query_params.get("search", "").strip()
    docs = Document.objects.filter(user=request.user)
    if search:
        docs = docs.filter(filename__icontains=search)
    return Response(DocumentSerializer(docs, many=True).data, status=status.HTTP_200_OK)


@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_document(request, document_id):
    doc = Document.objects.filter(id=document_id, user=request.user).first()
    if not doc:
        return Response({"detail": "Document not found"}, status=status.HTTP_404_NOT_FOUND)

    if doc.filepath and os.path.exists(doc.filepath):
        os.remove(doc.filepath)

    delete_document_from_faiss(user_id=request.user.id, document_id=doc.id)

    filename = doc.filename
    doc.delete()
    return Response(
        {"message": f"Document '{filename}' deleted successfully"},
        status=status.HTTP_200_OK,
    )


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def chat_with_documents(request):
    serializer = ChatRequestSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    try:
        question = serializer.validated_data["question"]
        result = ask_question_rag(
            user_id=request.user.id,
            question=question,
            document_id=serializer.validated_data.get("document_id"),
        )

        # Save Q&A to PostgreSQL chat_history table
        ChatHistory.objects.create(
            user=request.user,
            question=question,
            answer=result["answer"],
        )

        return Response(result, status=status.HTTP_200_OK)
    except Exception as e:
        logger.exception("RAG pipeline error")
        return Response(
            {"detail": f"AI generation failed: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_chat_history(request):
    history = ChatHistory.objects.filter(user=request.user)
    return Response(ChatHistorySerializer(history, many=True).data, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def summarize_document(request):
    serializer = SummaryRequestSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    doc = Document.objects.filter(
        id=serializer.validated_data["document_id"], user=request.user
    ).first()
    if not doc:
        return Response({"detail": "Document not found"}, status=status.HTTP_404_NOT_FOUND)

    if not doc.extracted_text:
        return Response(
            {"detail": "Document has no extracted text to summarize"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        summary = generate_document_summary(
            document_id=doc.id,
            filename=doc.filename,
            extracted_text=doc.extracted_text,
        )
        return Response(summary, status=status.HTTP_200_OK)
    except Exception as e:
        logger.exception("Document summary error")
        return Response(
            {"detail": f"Summary generation failed: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )