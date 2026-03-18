from decimal import Decimal
from rest_framework import serializers
from .models import Order, OrderItem
from products.models import Product, ProductVariant


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ['id', 'product', 'variant', 'product_name', 'variant_name', 'quantity', 'unit_price', 'total_price']


class OrderCreateSerializer(serializers.ModelSerializer):
    items = serializers.ListField(write_only=True)

    class Meta:
        model = Order
        fields = [
            'email', 'billing_first_name', 'billing_last_name', 'billing_address',
            'billing_city', 'billing_state', 'billing_postal_code', 'billing_country', 'billing_phone',
            'shipping_first_name', 'shipping_last_name', 'shipping_address',
            'shipping_city', 'shipping_state', 'shipping_postal_code', 'shipping_country', 'shipping_phone',
            'payment_method', 'payment_id', 'notes', 'items'
        ]

    def create(self, validated_data):
        items_data = validated_data.pop('items')
        validated_data.setdefault('payment_method', 'cod')
        if not validated_data.get('payment_id') and validated_data.get('payment_method') == 'cod':
            validated_data['payment_id'] = 'cod'
        import random
        order_number = f"ORD-{random.randint(100000, 999999)}"
        subtotal = Decimal('0')
        order_items = []
        for item in items_data:
            variant_id = item.get('variant_id')
            product_id = item.get('product_id')
            quantity = item.get('quantity', 1)
            if variant_id:
                variant = ProductVariant.objects.get(id=variant_id)
                product = variant.product
                unit_price = variant.price
                variant_name = variant.name
            else:
                product = Product.objects.get(id=product_id)
                variant = product.variants.filter(is_default=True).first() or product.variants.first()
                unit_price = variant.price if variant else 0
                variant_name = variant.name if variant else ''
            total_price = unit_price * quantity
            subtotal += total_price
            order_items.append({
                'product': product,
                'variant': variant,
                'product_name': product.name,
                'variant_name': variant_name,
                'quantity': quantity,
                'unit_price': unit_price,
                'total_price': total_price,
            })
        shipping = min(Decimal('500'), subtotal * Decimal('0.05')) if subtotal < 15000 else Decimal('0')  # PKR
        tax = (subtotal + shipping) * Decimal('0.05')  # 5% GST (PKR)
        total = subtotal + shipping + tax
        order = Order.objects.create(
            order_number=order_number,
            subtotal=subtotal,
            shipping_cost=shipping,
            tax=tax,
            total=total,
            **{k: v for k, v in validated_data.items() if k != 'items'}
        )
        for oi in order_items:
            OrderItem.objects.create(order=order, **oi)
        return order


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'email', 'status', 'subtotal', 'shipping_cost', 'tax', 'total',
            'payment_method', 'paid_at', 'created_at', 'items',
            'shipping_address', 'shipping_city', 'shipping_postal_code', 'shipping_country',
            'shipping_first_name', 'shipping_last_name', 'shipping_phone',
        ]


class OrderDetailSerializer(serializers.ModelSerializer):
    """Full order details for admin (billing, shipping, notes, etc.)."""
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'email', 'status', 'currency',
            'billing_first_name', 'billing_last_name', 'billing_address',
            'billing_city', 'billing_state', 'billing_postal_code', 'billing_country', 'billing_phone',
            'shipping_first_name', 'shipping_last_name', 'shipping_address',
            'shipping_city', 'shipping_state', 'shipping_postal_code', 'shipping_country', 'shipping_phone',
            'subtotal', 'shipping_cost', 'tax', 'discount', 'total',
            'payment_method', 'payment_id', 'paid_at', 'notes',
            'created_at', 'updated_at', 'items',
        ]


class OrderStatusUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = ['status']
