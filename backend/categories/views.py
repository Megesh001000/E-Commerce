from rest_framework import generics
from .serializers import CategorySerializer
from .models import Category

class CategoryListView(generics.ListAPIView):
    serializer_class=CategorySerializer

    def get_queryset(self):
        return Category.objects.filter(parent__isnull=True).prefetch_related("children")
    
        