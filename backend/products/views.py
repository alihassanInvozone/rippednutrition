from rest_framework import viewsets, filters, status
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.permissions import IsAuthenticated, IsAdminUser, AllowAny
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import Category, Brand, Product, ProductVariant
from .pagination import ProductListPagination
from .serializers import (
    CategorySerializer, CategoryCreateSerializer,
    BrandSerializer, BrandCreateSerializer,
    ProductListSerializer, ProductDetailSerializer, ProductAdminSerializer,
    ProductVariantSerializer, ProductVariantCreateUpdateSerializer,
)


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.filter(parent__isnull=True).prefetch_related('children')
    lookup_field = 'slug'

    def get_serializer_class(self):
        if self.action == 'create':
            return CategoryCreateSerializer
        return CategorySerializer

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy'):
            return [IsAdminUser()]
        return [AllowAny()]


class BrandViewSet(viewsets.ModelViewSet):
    queryset = Brand.objects.all()
    lookup_field = 'slug'

    def get_serializer_class(self):
        if self.action == 'create':
            return BrandCreateSerializer
        return BrandSerializer

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy'):
            return [IsAdminUser()]
        return [AllowAny()]


class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Product.objects.filter(is_active=True).select_related('category', 'brand').prefetch_related('variants', 'images')
    lookup_field = 'slug'
    pagination_class = ProductListPagination
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category', 'brand', 'is_featured', 'is_bestseller', 'is_new_arrival']
    search_fields = ['name', 'short_description', 'description']
    ordering_fields = ['created_at', 'name']
    ordering = ['-created_at']

    def get_queryset(self):
        qs = super().get_queryset()
        in_stock = self.request.query_params.get('in_stock') == 'true'
        is_featured = self.request.query_params.get('is_featured') == 'true'
        if in_stock or is_featured:
            qs = qs.filter(variants__stock__gt=0).distinct()
        return qs

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return ProductDetailSerializer
        return ProductListSerializer


class ProductAdminViewSet(viewsets.ModelViewSet):
    """Staff only: full CRUD for products (create, image upload, description, brand, etc.)."""
    permission_classes = [IsAuthenticated, IsAdminUser]
    queryset = Product.objects.all().order_by('-created_at').select_related('category', 'brand').prefetch_related('variants', 'images')

    def get_serializer_class(self):
        if self.action in ('create', 'update', 'partial_update'):
            return ProductAdminSerializer
        return ProductDetailSerializer

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        product = serializer.save()
        return Response(ProductDetailSerializer(product, context={'request': request}).data, status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        product = serializer.save()
        return Response(ProductDetailSerializer(product, context={'request': request}).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_inventory_list(request):
    """Staff only: list all products with variants and stock for inventory management."""
    if not request.user.is_staff:
        return Response({'detail': 'Forbidden'}, status=status.HTTP_403_FORBIDDEN)
    products = Product.objects.all().order_by('name').prefetch_related('variants')
    out = []
    for p in products:
        out.append({
            'id': p.id,
            'name': p.name,
            'slug': p.slug,
            'is_active': p.is_active,
            'variants': ProductVariantSerializer(p.variants.all(), many=True).data,
        })
    return Response(out)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def variant_create(request):
    """Staff only: create a product variant."""
    if not request.user.is_staff:
        return Response({'detail': 'Forbidden'}, status=status.HTTP_403_FORBIDDEN)
    serializer = ProductVariantCreateUpdateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(ProductVariantSerializer(serializer.instance).data, status=status.HTTP_201_CREATED)


@api_view(['GET', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def variant_detail(request, pk):
    """Staff only: get, update (full or partial), or delete a variant."""
    if not request.user.is_staff:
        return Response({'detail': 'Forbidden'}, status=status.HTTP_403_FORBIDDEN)
    try:
        variant = ProductVariant.objects.get(pk=pk)
    except ProductVariant.DoesNotExist:
        return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
    if request.method == 'GET':
        return Response(ProductVariantSerializer(variant).data)
    if request.method == 'DELETE':
        variant.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    # PATCH
    serializer = ProductVariantCreateUpdateSerializer(variant, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(ProductVariantSerializer(serializer.instance).data)
