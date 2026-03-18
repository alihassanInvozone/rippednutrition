from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.db.models import Sum, Count, F
from django.db.models.functions import Greatest
from django.utils import timezone
from datetime import timedelta
from .models import Order, OrderItem
from .serializers import OrderSerializer, OrderDetailSerializer, OrderCreateSerializer, OrderStatusUpdateSerializer
from products.models import ProductVariant


class OrderViewSet(viewsets.GenericViewSet):
    def get_queryset(self):
        if self.request.user.is_authenticated and self.request.user.is_staff:
            return Order.objects.all().prefetch_related('items')
        if self.request.user.is_authenticated:
            return Order.objects.filter(user=self.request.user).prefetch_related('items')
        return Order.objects.none()

    def get_serializer_class(self):
        if self.action == 'create':
            return OrderCreateSerializer
        if self.action in ('partial_update', 'update'):
            return OrderStatusUpdateSerializer
        if self.action == 'retrieve' and self.request.user.is_staff:
            return OrderDetailSerializer
        return OrderSerializer

    def get_permissions(self):
        if self.action in ('create', 'by_number'):
            return [AllowAny()]
        return [IsAuthenticated()]

    def create(self, request):
        serializer = OrderCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = serializer.save()
        if request.user.is_authenticated:
            order.user = request.user
            order.save()
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)

    def list(self, request):
        orders = self.get_queryset()
        serializer = OrderSerializer(orders, many=True)
        return Response(serializer.data)

    def retrieve(self, request, pk=None):
        order = self.get_queryset().filter(pk=pk).first()
        if not order:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = self.get_serializer(order)
        return Response(serializer.data)

    def partial_update(self, request, pk=None):
        if not request.user.is_staff:
            return Response({'detail': 'Forbidden'}, status=status.HTTP_403_FORBIDDEN)
        order = Order.objects.filter(pk=pk).prefetch_related('items').first()
        if not order:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        old_status = order.status
        serializer = OrderStatusUpdateSerializer(order, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        order.refresh_from_db()
        # When status changes to delivered, reduce inventory for each order item's variant
        if old_status != 'delivered' and order.status == 'delivered':
            for item in order.items.all():
                if item.variant_id:
                    ProductVariant.objects.filter(pk=item.variant_id).update(
                        stock=Greatest(0, F('stock') - item.quantity)
                    )
        return Response(OrderSerializer(order).data)

    @action(detail=False, url_path='by-number/(?P<order_number>[^/.]+)', methods=['get'], permission_classes=[AllowAny])
    def by_number(self, request, order_number=None):
        order = Order.objects.filter(order_number=order_number).prefetch_related('items').first()
        if not order:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = OrderSerializer(order)
        return Response(serializer.data)


class AdminDashboardViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]

    def list(self, request):
        if not request.user.is_staff:
            return Response({'detail': 'Forbidden'}, status=status.HTTP_403_FORBIDDEN)
        orders = Order.objects.exclude(status='cancelled')
        total_revenue = orders.aggregate(Sum('total'))['total__sum'] or 0
        total_orders = orders.count()
        total_items_sold = OrderItem.objects.filter(order__in=orders).aggregate(Sum('quantity'))['quantity__sum'] or 0
        today = timezone.now().date()
        week_ago = today - timedelta(days=7)
        month_ago = today - timedelta(days=30)
        revenue_today = orders.filter(created_at__date=today).aggregate(Sum('total'))['total__sum'] or 0
        revenue_week = orders.filter(created_at__date__gte=week_ago).aggregate(Sum('total'))['total__sum'] or 0
        revenue_month = orders.filter(created_at__date__gte=month_ago).aggregate(Sum('total'))['total__sum'] or 0
        orders_today = orders.filter(created_at__date=today).count()
        orders_week = orders.filter(created_at__date__gte=week_ago).count()
        orders_month = orders.filter(created_at__date__gte=month_ago).count()
        delivered_today = orders.filter(status='delivered', updated_at__date=today).count()
        delivered_week = orders.filter(status='delivered', updated_at__date__gte=week_ago).count()
        delivered_month = orders.filter(status='delivered', updated_at__date__gte=month_ago).count()
        by_status = list(Order.objects.values('status').annotate(count=Count('id')))
        to_deliver = orders.exclude(status__in=('delivered', 'cancelled')).count()
        recent_orders = OrderSerializer(Order.objects.order_by('-created_at')[:10], many=True).data
        return Response({
            'total_revenue': float(total_revenue),
            'total_orders': total_orders,
            'total_items_sold': total_items_sold,
            'to_deliver': to_deliver,
            'revenue_today': float(revenue_today),
            'revenue_week': float(revenue_week),
            'revenue_month': float(revenue_month),
            'orders_today': orders_today,
            'orders_week': orders_week,
            'orders_month': orders_month,
            'delivered_today': delivered_today,
            'delivered_week': delivered_week,
            'delivered_month': delivered_month,
            'by_status': by_status,
            'recent_orders': recent_orders,
        })
