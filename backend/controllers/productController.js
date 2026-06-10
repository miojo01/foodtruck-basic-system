import pool from '../config/database.js';

// Listar produtos
export const getProducts = async (req, res) => {
  try {
    const [products] = await pool.query(`
      SELECT p.*, c.nome as categoria_nome 
      FROM produtos p
      LEFT JOIN categorias c ON p.categoria_id = c.id
    `);
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar produtos.' });
  }
};

// Obter produto por ID
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const [products] = await pool.query(`
      SELECT p.*, c.nome as categoria_nome 
      FROM produtos p
      LEFT JOIN categorias c ON p.categoria_id = c.id
      WHERE p.id = ?
    `, [id]);
    
    if (products.length === 0) return res.status(404).json({ error: 'Produto não encontrado.' });
    res.json(products[0]);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar produto.' });
  }
};

// Criar produto
export const createProduct = async (req, res) => {
  try {
    const { nome, descricao, preco, categoria_id, imagem_url } = req.body;
    
    if (!nome || !preco || !categoria_id) {
      return res.status(400).json({ error: 'Nome, preço e categoria são obrigatórios.' });
    }

    const [result] = await pool.query(
      'INSERT INTO produtos (nome, descricao, preco, categoria_id, imagem_url) VALUES (?, ?, ?, ?, ?)', 
      [nome, descricao || null, preco, categoria_id, imagem_url || null]
    );
    
    res.status(201).json({ id: result.insertId, nome, preco });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar produto.' });
  }
};

// Atualizar produto
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, descricao, preco, categoria_id, imagem_url } = req.body;

    if (!nome || !preco || !categoria_id) {
      return res.status(400).json({ error: 'Nome, preço e categoria são obrigatórios.' });
    }

    const [result] = await pool.query(
      'UPDATE produtos SET nome = ?, descricao = ?, preco = ?, categoria_id = ?, imagem_url = ? WHERE id = ?',
      [nome, descricao || null, preco, categoria_id, imagem_url || null, id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ error: 'Produto não encontrado.' });

    res.json({ message: 'Produto atualizado com sucesso.' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao atualizar produto.' });
  }
};

// Excluir produto
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM produtos WHERE id = ?', [id]);
    
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Produto não encontrado.' });
    
    res.json({ message: 'Produto excluído com sucesso.' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao excluir produto.' });
  }
};
