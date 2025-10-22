from flask import Flask, render_template, request, jsonify
import sqlite3
import os

app = Flask(__name__)

def init_db():
    conn = sqlite3.connect('banco.db')
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS produtos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL,
            quantidade INTEGER NOT NULL
        )
    ''')
    conn.commit()
    conn.close()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/produtos', methods=['GET'])
def get_produtos():
    conn = sqlite3.connect('banco.db')
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM produtos')
    produtos = cursor.fetchall()
    conn.close()
    
    produtos_list = []
    for produto in produtos:
        produtos_list.append({
            'id': produto[0],
            'nome': produto[1],
            'quantidade': produto[2]
        })
    
    return jsonify(produtos_list)

@app.route('/produtos', methods=['POST'])
def add_produto():
    data = request.get_json()
    nome = data.get('nome')
    quantidade = data.get('quantidade')
    
    if not nome or quantidade is None:
        return jsonify({'error': 'Nome e quantidade são obrigatórios'}), 400
    
    conn = sqlite3.connect('banco.db')
    cursor = conn.cursor()
    cursor.execute('INSERT INTO produtos (nome, quantidade) VALUES (?, ?)', (nome, quantidade))
    conn.commit()
    produto_id = cursor.lastrowid
    conn.close()
    
    return jsonify({
        'id': produto_id,
        'nome': nome,
        'quantidade': quantidade
    }), 201

@app.route('/produtos/<int:id>', methods=['PUT'])
def update_produto(id):
    data = request.get_json()
    nome = data.get('nome')
    quantidade = data.get('quantidade')
    
    if not nome or quantidade is None:
        return jsonify({'error': 'Nome e quantidade são obrigatórios'}), 400
    
    conn = sqlite3.connect('banco.db')
    cursor = conn.cursor()
    cursor.execute('UPDATE produtos SET nome = ?, quantidade = ? WHERE id = ?', (nome, quantidade, id))
    conn.commit()
    
    if cursor.rowcount == 0:
        conn.close()
        return jsonify({'error': 'Produto não encontrado'}), 404
    
    conn.close()
    return jsonify({
        'id': id,
        'nome': nome,
        'quantidade': quantidade
    })

@app.route('/produtos/<int:id>', methods=['DELETE'])
def delete_produto(id):
    conn = sqlite3.connect('banco.db')
    cursor = conn.cursor()
    cursor.execute('DELETE FROM produtos WHERE id = ?', (id,))
    conn.commit()
    
    if cursor.rowcount == 0:
        conn.close()
        return jsonify({'error': 'Produto não encontrado'}), 404
    
    conn.close()
    return jsonify({'message': 'Produto excluído com sucesso'})

if __name__ == '__main__':
    init_db()
    app.run(debug=True)