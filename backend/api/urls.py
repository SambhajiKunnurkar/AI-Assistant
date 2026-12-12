from django.urls import path
from .views import (
    health_check,
    register_user,
    login_user,
    get_current_user,
    upload_document,
    list_documents,
    delete_document,
    chat_with_documents,
    get_chat_history,
    summarize_document,
)

urlpatterns = [
    path("health", health_check, name="health-check"),
    path("register", register_user, name="register"),
    path("login", login_user, name="login"),
    path("me", get_current_user, name="current-user"),
    path("documents/upload", upload_document, name="upload-document"),
    path("documents", list_documents, name="list-documents"),
    path("documents/<int:document_id>", delete_document, name="delete-document"),
    path("chat", chat_with_documents, name="chat"),
    path("chat/history", get_chat_history, name="chat-history"),
    path("summary", summarize_document, name="summary"),
]