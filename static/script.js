let editMode = false;
let currentEditId = null;

const produtoForm = document.getElementById('produto-form');
const produtosBody = document.getElementById('produtos-body');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');

document.addEventListener('DOMContentLoaded', () => {
    carregarProdutos();
    
    produtoForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await salvarProduto();
    });
    
    cancelBtn.addEventListener('click', cancelarEdicao);
});

async function carregarProdutos() {
    try {
        const response = await fetch('/produtos');
        const produtos = await response.json();
        
        exibirProdutos(produtos);
    } catch (error) {
        console.error('Erro ao carregar produtos:', error);
        alert('Erro ao carregar produtos. Verifique se o servidor está rodando.');
    }
}

function exibirProdutos(produtos) {
    if (produtos.length === 0) {
        produtosBody.innerHTML = '<tr><td colspan="4" class="empty-message">Nenhum produto cadastrado</td></tr>';
        return;
    }
    
    produtosBody.innerHTML = produtos.map(produto => `
        <tr>
            <td>${produto.id}</td>
            <td>${produto.nome}</td>
            <td>${produto.quantidade}</td>
            <td>
                <button class="btn-edit" onclick="editarProduto(${produto.id}, '${produto.nome}', ${produto.quantidade})">Editar</button>
                <button class="btn-delete" onclick="excluirProduto(${produto.id})">Excluir</button>
            </td>
        </tr>
    `).join('');
}

async function salvarProduto() {
    const nome = document.getElementById('nome').value;
    const quantidade = parseInt(document.getElementById('quantidade').value);
    
    if (!nome || isNaN(quantidade)) {
        alert('Por favor, preencha todos os campos corretamente.');
        return;
    }
    
    try {
        if (editMode) {
            await fetch(`/produtos/${currentEditId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ nome, quantidade })
            });
            
            alert('Produto atualizado com sucesso!');
        } else {
            await fetch('/produtos', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ nome, quantidade })
            });
            
            alert('Produto adicionado com sucesso!');
        }
        
        produtoForm.reset();
        cancelarEdicao();
        carregarProdutos();
    } catch (error) {
        console.error('Erro ao salvar produto:', error);
        alert('Erro ao salvar produto. Verifique se o servidor está rodando.');
    }
}

function editarProduto(id, nome, quantidade) {
    editMode = true;
    currentEditId = id;
    
    document.getElementById('produto-id').value = id;
    document.getElementById('nome').value = nome;
    document.getElementById('quantidade').value = quantidade;
    
    formTitle.textContent = 'Editar Produto';
    submitBtn.textContent = 'Atualizar Produto';
    cancelBtn.style.display = 'inline-block';
    
    document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
}

async function excluirProduto(id) {
    if (!confirm('Tem certeza que deseja excluir este produto?')) {
        return;
    }
    
    try {
        const response = await fetch(`/produtos/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            alert('Produto excluído com sucesso!');
            carregarProdutos();
        } else {
            const error = await response.json();
            alert(`Erro ao excluir produto: ${error.error}`);
        }
    } catch (error) {
        console.error('Erro ao excluir produto:', error);
        alert('Erro ao excluir produto. Verifique se o servidor está rodando.');
    }
}

function cancelarEdicao() {
    editMode = false;
    currentEditId = null;
    
    produtoForm.reset();
    document.getElementById('produto-id').value = '';
    
    formTitle.textContent = 'Adicionar Produto';
    submitBtn.textContent = 'Adicionar Produto';
    cancelBtn.style.display = 'none';
}