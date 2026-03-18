from rest_framework import serializers
from .models import Review


class ReviewSerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = ['id', 'product', 'author_name', 'rating', 'title', 'body', 'created_at']
        read_only_fields = ['created_at']
