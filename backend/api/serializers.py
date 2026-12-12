from rest_framework import serializers
from .models import User, Document, ChatHistory


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "name", "email"]


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ["id", "name", "email", "password"]

    def create(self, validated_data):
        return User.objects.create_user(
            email=validated_data["email"],
            name=validated_data["name"],
            password=validated_data["password"],
        )


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)


class DocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Document
        fields = ["id", "user_id", "filename", "filepath", "upload_date"]


class ChatRequestSerializer(serializers.Serializer):
    question = serializers.CharField(min_length=2, max_length=2000)
    document_id = serializers.IntegerField(required=False, allow_null=True)


class ChatHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatHistory
        fields = ["id", "user_id", "question", "answer", "timestamp"]


class SummaryRequestSerializer(serializers.Serializer):
    document_id = serializers.IntegerField(min_value=1)