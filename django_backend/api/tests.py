import pytest
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from core.models import User

@pytest.fixture
def api_client():
    return APIClient()

@pytest.fixture
def create_user(db):
    user = User.objects.create_user(username='testuser', password='testpassword', email='test@test.com')
    return user

@pytest.mark.django_db
def test_register_user(api_client):
    url = reverse('register')
    data = {
        'username': 'newuser',
        'password': 'newpassword123',
        'email': 'new@test.com'
    }
    response = api_client.post(url, data)
    assert response.status_code == status.HTTP_201_CREATED

@pytest.mark.django_db
def test_login_user(api_client, create_user):
    url = reverse('token_obtain_pair')
    data = {
        'username': 'testuser',
        'password': 'testpassword'
    }
    response = api_client.post(url, data)
    assert response.status_code == status.HTTP_200_OK
    assert 'access' in response.data
