from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import OrderViewSet, AdminDashboardViewSet

router = DefaultRouter()
# Register dashboard first so /orders/dashboard/ is not matched as pk=dashboard
router.register(r'dashboard', AdminDashboardViewSet, basename='dashboard')
router.register(r'', OrderViewSet, basename='order')

urlpatterns = [
    path('', include(router.urls)),
]
