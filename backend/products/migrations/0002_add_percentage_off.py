# Generated manually for percentage_off

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('products', '0001_initial'),
    ]

    operations = [
        migrations.AddField(
            model_name='product',
            name='percentage_off',
            field=models.PositiveSmallIntegerField(default=0),
        ),
    ]
