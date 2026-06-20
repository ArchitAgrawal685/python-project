import pytest
from app import create_app, db
from app.models import User
import json

@pytest.fixture
def app():
    app = create_app()
    app.config.update({
        "TESTING": True,
        "SQLALCHEMY_DATABASE_URI": "sqlite:///:memory:"
    })

    with app.app_context():
        db.create_all()
        yield app
        db.session.remove()
        db.drop_all()

@pytest.fixture
def client(app):
    return app.test_client()

def test_register(client):
    response = client.post('/api/auth/register', json={
        'username': 'testuser',
        'password': 'testpassword',
        'email': 'test@test.com'
    })
    assert response.status_code == 201

def test_login(client, app):
    with app.app_context():
        from app import bcrypt
        user = User(username='loginuser', email='login@test.com', password_hash=bcrypt.generate_password_hash('password').decode('utf-8'))
        db.session.add(user)
        db.session.commit()

    response = client.post('/api/auth/login', json={
        'username': 'loginuser',
        'password': 'password'
    })
    assert response.status_code == 200
    assert 'access' in json.loads(response.data)
