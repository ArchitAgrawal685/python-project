import os
import django
import sys
from datetime import date, timedelta
import random

# Add django_backend to path so config.settings can be found
sys.path.append(os.path.join(os.path.dirname(__file__), 'django_backend'))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from core.models import User, Category, Transaction, Budget

def seed_data():
    print("Clearing old data...")
    User.objects.exclude(is_superuser=True).delete()

    print("Creating user 'demo'...")
    user = User.objects.create_user(username='demo', password='password', email='demo@example.com', first_name='Demo', last_name='User')

    print("Creating categories...")
    cat_food = Category.objects.create(user=user, name='Food', type='expense', color_code='#ffcd56')
    cat_transport = Category.objects.create(user=user, name='Transport', type='expense', color_code='#36a2eb')
    cat_salary = Category.objects.create(user=user, name='Salary', type='income', color_code='#4bc0c0')

    print("Creating transactions...")
    today = date.today()
    for i in range(30):
        # Income
        if i % 15 == 0:
            Transaction.objects.create(
                user=user, category=cat_salary, amount=2500.00, type='income',
                date=today - timedelta(days=i), description='Bi-weekly Salary', status='approved'
            )
        # Expenses
        Transaction.objects.create(
            user=user, category=random.choice([cat_food, cat_transport]),
            amount=round(random.uniform(10, 100), 2), type='expense',
            date=today - timedelta(days=i), description=f'Random Expense {i}', status=random.choice(['pending', 'approved', 'rejected'])
        )

    print("Creating budgets...")
    Budget.objects.create(user=user, category=cat_food, amount=500.00, month=today.month, year=today.year)

    print("Seed data generated successfully! Login with username 'demo' and password 'password'.")

if __name__ == '__main__':
    seed_data()
