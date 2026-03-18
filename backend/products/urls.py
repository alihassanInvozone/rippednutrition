from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    CategoryViewSet, BrandViewSet, ProductViewSet, ProductAdminViewSet,
    admin_inventory_list, variant_create, variant_detail,
)

router = DefaultRouter()
router.register(r'categories', CategoryViewSet, basename='category')
router.register(r'brands', BrandViewSet, basename='brand')
router.register(r'', ProductViewSet, basename='product')

admin_router = DefaultRouter()
admin_router.register(r'products', ProductAdminViewSet, basename='admin-product')

urlpatterns = [
    path('admin/inventory/', admin_inventory_list),
    path('admin/', include(admin_router.urls)),
    path('variants/', variant_create),
    path('variants/<int:pk>/', variant_detail),
    path('', include(router.urls)),
]
