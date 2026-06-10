import pool from '../config/database.js';

// Listar categorias
export const getCategories = async (req, res) => {
  try {
    const [categories] = await pool.query('SELECT * FROM categorias');
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar categorias.' });
  }
};

// Criar categoria
export const createCategory = async (req, res) => {
  try {
    const { nome } = req.body;
    if (!nome) return res.status(400).json({ error: 'O nome da categoria é obrigatório.' });

    const [result] = await pool.query('INSERT INTO categorias (nome) VALUES (?)', [nome]);
    res.status(201).json({ id: result.insertId, nome });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar categoria.' });
  }
};

// Atualizar categoria
export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { nome } = req.body;
    if (!nome) return res.status(400).json({ error: 'O nome da categoria é obrigatório.' });

    const [result] = await pool.query('UPDATE categorias SET nome = ? WHERE id = ?', [nome, id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Categoria não encontrada.' });

    res.json({ message: 'Categoria atualizada com sucesso.' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao atualizar categoria.' });
  }
};

// Excluir categoria
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    // Verifica se existem produtos vinculados a esta categoria
    const [products] = await pool.query('SELECT id FROM produtos WHERE categoria_id = ?', [id]);
    if (products.length > 0) {
      return res.status(400).json({ error: 'Não é possível excluir a categoria pois existem produtos vinculados a ela.' });
    }

    const [result] = await pool.query('DELETE FROM categorias WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Categoria não encontrada.' });

    res.json({ message: 'Categoria excluída com sucesso.' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao excluir categoria.' });
  }
};
