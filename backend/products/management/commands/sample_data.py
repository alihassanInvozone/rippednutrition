from django.core.management.base import BaseCommand
from products.models import Category, Brand, Product, ProductVariant


class Command(BaseCommand):
    help = 'Create sample categories, brands, and products'

    def handle(self, *args, **options):
        categories = [
            ('whey-protein', 'Whey Protein'),
            ('vegan-protein', 'Vegan Protein'),
            ('pre-workout', 'Pre-Workout'),
            ('post-workout', 'Post-Workout'),
            ('creatine', 'Creatine'),
            ('amino-acids', 'Amino Acids'),
        ]
        for slug, name in categories:
            cat, _ = Category.objects.get_or_create(slug=slug, defaults={'name': name})
            self.stdout.write(f'Category: {cat.name}')

        brands = [
            ('optimum', 'Optimum Nutrition'),
            ('dymatize', 'Dymatize'),
            ('myprotein', 'MyProtein'),
        ]
        for slug, name in brands:
            b, _ = Brand.objects.get_or_create(slug=slug, defaults={'name': name})
            self.stdout.write(f'Brand: {b.name}')

        products_data = [
            ('whey-gold-standard', 'Whey Gold Standard', 'whey-protein', 'optimum', True, True),
            ('vegan-blend', 'Vegan Protein Blend', 'vegan-protein', 'myprotein', True, False),
            ('pre-workout-explosion', 'Pre-Workout Explosion', 'pre-workout', 'dymatize', False, True),
            ('creatine-monohydrate', 'Creatine Monohydrate', 'creatine', 'optimum', False, False),
        ]
        for slug, name, cat_slug, brand_slug, featured, bestseller in products_data:
            cat = Category.objects.get(slug=cat_slug)
            brand = Brand.objects.get(slug=brand_slug)
            p, created = Product.objects.get_or_create(
                slug=slug,
                defaults={
                    'name': name,
                    'category': cat,
                    'brand': brand,
                    'short_description': f'Premium {name.lower()} for serious athletes.',
                    'description': 'High quality ingredients. Great taste. Trusted by millions.',
                    'protein_per_serving': 24,
                    'calories_per_serving': 120,
                    'serving_size': '1 scoop (30g)',
                    'is_featured': featured,
                    'is_bestseller': bestseller,
                    'is_active': True,
                }
            )
            if created:
                ProductVariant.objects.get_or_create(
                    product=p,
                    name='Default',
                    defaults={'price': 8499, 'stock': 100, 'is_default': True, 'sku': f'SKU-{p.id}'}  # PKR
                )
            self.stdout.write(f'Product: {p.name}')
        self.stdout.write(self.style.SUCCESS('Sample data created.'))
