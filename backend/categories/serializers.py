from rest_framework import serializers
from .models import Category

class CategorySerializer(serializers.ModelSerializer):
    children=serializers.SerializerMethodField()

    class Meta:
        model=Category
        fields=[
            "id",
            "name",
            "slug",
            "parent",
            "children",
        ]

    def get_children(self,obj):
        return CategorySerializer(obj.children.all(),many=True,context=self.context).data