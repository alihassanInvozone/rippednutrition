from rest_framework import serializers
from django.utils.text import slugify
from .models import Category, Brand, Product, ProductVariant, ProductImage


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'description', 'image', 'order']


class CategoryCreateSerializer(serializers.ModelSerializer):
    slug = serializers.SlugField(required=False, allow_blank=True)

    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'description', 'image', 'order']

    def create(self, validated_data):
        if not validated_data.get('slug'):
            base = slugify(validated_data['name'])
            slug = base
            n = 1
            while Category.objects.filter(slug=slug).exists():
                slug = f'{base}-{n}'
                n += 1
            validated_data['slug'] = slug
        return super().create(validated_data)


class BrandSerializer(serializers.ModelSerializer):
    class Meta:
        model = Brand
        fields = ['id', 'name', 'slug', 'logo']


class BrandCreateSerializer(serializers.ModelSerializer):
    slug = serializers.SlugField(required=False, allow_blank=True)

    class Meta:
        model = Brand
        fields = ['id', 'name', 'slug', 'logo']

    def create(self, validated_data):
        if not validated_data.get('slug'):
            base = slugify(validated_data['name'])
            slug = base
            n = 1
            while Brand.objects.filter(slug=slug).exists():
                slug = f'{base}-{n}'
                n += 1
            validated_data['slug'] = slug
        return super().create(validated_data)


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ['id', 'image', 'alt_text', 'order']


class ProductVariantSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductVariant
        fields = ['id', 'name', 'sku', 'price', 'compare_at_price', 'stock', 'flavor', 'size', 'is_default']


class ProductListSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    brand = BrandSerializer(read_only=True)
    variants = ProductVariantSerializer(many=True, read_only=True)
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'category', 'brand', 'short_description',
            'image', 'image_url', 'is_featured', 'percentage_off', 'is_bestseller', 'is_new_arrival',
            'variants', 'created_at'
        ]

    def get_image_url(self, obj):
        if obj.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url
        return None


class ProductDetailSerializer(ProductListSerializer):
    images = ProductImageSerializer(many=True, read_only=True)

    class Meta(ProductListSerializer.Meta):
        fields = ProductListSerializer.Meta.fields + [
            'description', 'calories_per_serving', 'protein_per_serving', 'serving_size',
            'ingredients', 'benefits', 'usage_instructions', 'images',
            'meta_title', 'meta_description', 'is_active'
        ]


class ProductAdminSerializer(serializers.ModelSerializer):
    """For admin create/update: all fields + image upload. Slug optional (auto from name)."""
    slug = serializers.SlugField(required=False, allow_blank=True)
    percentage_off = serializers.IntegerField(required=False, default=0, min_value=0, max_value=100)

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'category', 'brand', 'short_description', 'description',
            'image', 'calories_per_serving', 'protein_per_serving', 'serving_size',
            'ingredients', 'benefits', 'usage_instructions',
            'is_featured', 'percentage_off', 'is_bestseller', 'is_new_arrival', 'is_active',
            'meta_title', 'meta_description',
        ]

    def _unique_slug(self, base_slug):
        slug = base_slug
        idx = 1
        while Product.objects.filter(slug=slug).exists():
            slug = f'{base_slug}-{idx}'
            idx += 1
        return slug

    def create(self, validated_data):
        if not validated_data.get('slug'):
            validated_data['slug'] = self._unique_slug(slugify(validated_data['name']))
        return super().create(validated_data)

    def update(self, instance, validated_data):
        if validated_data.get('slug') == '' and instance.name:
            validated_data['slug'] = self._unique_slug(slugify(instance.name))
        return super().update(instance, validated_data)


class ProductVariantCreateUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductVariant
        fields = ['id', 'product', 'name', 'sku', 'price', 'compare_at_price', 'stock', 'flavor', 'size', 'is_default']

    def create(self, validated_data):
        if not validated_data.get('sku'):
            import uuid
            product = validated_data.get('product')
            pid = getattr(product, 'id', None) if product else None
            prefix = f'SKU-{pid}-' if pid else 'SKU-'
            validated_data['sku'] = f'{prefix}{uuid.uuid4().hex[:8]}'
        return super().create(validated_data)
