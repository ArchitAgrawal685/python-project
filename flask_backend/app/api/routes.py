from flask import Blueprint, request, jsonify, Response
from app import db
from app.models import Category, Transaction, Budget
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime
import csv
from io import StringIO

api_bp = Blueprint('api', __name__)

@api_bp.route('/dashboard', methods=['GET'])
@jwt_required()
def dashboard():
    user_id = get_jwt_identity()
    transactions = Transaction.query.filter_by(user_id=user_id).all()
    
    total_income = sum(t.amount for t in transactions if t.type == 'income')
    total_expense = sum(t.amount for t in transactions if t.type == 'expense')
    balance = total_income - total_expense
    
    return jsonify({
        'total_income': float(total_income),
        'total_expense': float(total_expense),
        'balance': float(balance)
    }), 200

@api_bp.route('/transactions', methods=['GET', 'POST'])
@jwt_required()
def transactions():
    user_id = get_jwt_identity()
    if request.method == 'POST':
        data = request.get_json()
        date_obj = datetime.strptime(data['date'], '%Y-%m-%d').date()
        t = Transaction(
            user_id=user_id,
            category_id=data.get('category_id'),
            amount=data['amount'],
            type=data['type'],
            date=date_obj,
            description=data.get('description', '')
        )
        db.session.add(t)
        db.session.commit()
        return jsonify({'message': 'Transaction added'}), 201
        
    transactions = Transaction.query.filter_by(user_id=user_id).order_by(Transaction.date.desc()).all()
    return jsonify([{
        'id': t.id,
        'amount': float(t.amount),
        'type': t.type,
        'date': t.date.isoformat(),
        'description': t.description
    } for t in transactions]), 200

@api_bp.route('/export/csv', methods=['GET'])
@jwt_required()
def export_csv():
    user_id = get_jwt_identity()
    transactions = Transaction.query.filter_by(user_id=user_id).order_by(Transaction.date.desc()).all()
    
    def generate():
        data = StringIO()
        writer = csv.writer(data)
        writer.writerow(['Date', 'Type', 'Category ID', 'Amount', 'Description'])
        yield data.getvalue()
        data.seek(0)
        data.truncate(0)
        
        for t in transactions:
            writer.writerow([t.date, t.type, t.category_id, float(t.amount), t.description])
            yield data.getvalue()
            data.seek(0)
            data.truncate(0)
            
    response = Response(generate(), mimetype='text/csv')
    response.headers.set('Content-Disposition', 'attachment', filename='transactions.csv')
    return response
