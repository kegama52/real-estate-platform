from django.core.management.base import BaseCommand
from properties.models import Location, PropertyCategory

KENYAN_COUNTIES = [
    'Baringo', 'Bomet', 'Bungoma', 'Busia', 'Calibri', 'Elgeyo Marakwet',
    'Embu', 'Garissa', 'Homa Bay', 'Isiolo', 'Kajiado', 'Kakamega',
    'Kericho', 'Kiambu', 'Kilifi', 'Kirinyaga', 'Kisii', 'Kisumu',
    'Kitui', 'Kwale', 'Laikipia', 'Lamu', 'Machakos', 'Makueni',
    'Mandera', 'Mara', 'Marsabit', 'Meru', 'Migori', 'Mombasa',
    'Murang\'a', 'Nairobi', 'Nakuru', 'Nandi', 'Narok', 'Nyamira',
    'Nyandarua', 'Nyeri', 'Samburu', 'Siaya', 'Solai', 'Taita Taveta',
    'Tana River', 'Tharaka Nithi', 'Trans Nzoia', 'Turkana', 'Uasin Gishu',
    'Vihiga', 'Wajir', 'West Pokot'
]

PROPERTY_CATEGORIES = [
    {
        'name': 'Residential',
        'description': 'Residential properties including apartments, houses, and flats'
    },
    {
        'name': 'Commercial',
        'description': 'Commercial properties including offices, shops, and malls'
    },
    {
        'name': 'Industrial',
        'description': 'Industrial properties including warehouses and factories'
    },
    {
        'name': 'Land',
        'description': 'Land plots for sale or lease'
    },
    {
        'name': 'Mixed Use',
        'description': 'Properties with mixed residential and commercial usage'
    }
]


class Command(BaseCommand):
    help = 'Populate initial data: counties and property categories'

    def handle(self, *args, **options):
        # Create counties
        self.stdout.write(self.style.SUCCESS('Creating counties...'))
        for i, county_name in enumerate(KENYAN_COUNTIES, 1):
            county, created = Location.objects.get_or_create(
                name=county_name,
                location_type='county',
                defaults={
                    'code': f'COUNTY_{i:03d}',
                }
            )
            if created:
                self.stdout.write(f'  ✓ Created {county_name}')
        
        self.stdout.write(self.style.SUCCESS(f'Successfully created {len(KENYAN_COUNTIES)} counties'))
        
        # Create property categories
        self.stdout.write(self.style.SUCCESS('Creating property categories...'))
        for category in PROPERTY_CATEGORIES:
            cat, created = PropertyCategory.objects.get_or_create(
                name=category['name'],
                defaults={
                    'slug': category['name'].lower().replace(' ', '-'),
                    'description': category['description']
                }
            )
            if created:
                self.stdout.write(f'  ✓ Created {category["name"]}')
        
        self.stdout.write(self.style.SUCCESS(f'Successfully created {len(PROPERTY_CATEGORIES)} property categories'))
        self.stdout.write(self.style.SUCCESS('Initial data population completed!'))
