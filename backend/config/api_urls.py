from django.urls import path, include
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response


@api_view(['GET'])
@permission_classes([AllowAny])
def api_root(request, format=None):
    """Django REST Framework API root. All app endpoints are under these paths."""
    return Response({
        'auth': request.build_absolute_uri('auth/'),
        'products': request.build_absolute_uri('products/'),
        'orders': request.build_absolute_uri('orders/'),
        'reviews': request.build_absolute_uri('reviews/'),
        'blog': request.build_absolute_uri('blog/'),
        'subscriptions': request.build_absolute_uri('subscriptions/'),
    })


urlpatterns = [
    path('', api_root),
    path('auth/', include('accounts.urls')),
    path('products/', include('products.urls')),
    path('orders/', include('orders.urls')),
    path('reviews/', include('reviews.urls')),
    path('blog/', include('blog.urls')),
    path('subscriptions/', include('subscriptions.urls')),
]
