import { Categoria, Produto } from '../models/index.js';

// Listar categorias
export const getCategories = async (req, res) => {
  try {
    const categories = await Categoria.findAll();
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

    const newCategory = await Categoria.create({ nome });
    res.status(201).json({ id: newCategory.id, nome: newCategory.nome });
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

    const category = await Categoria.findByPk(id);
    if (!category) return res.status(404).json({ error: 'Categoria não encontrada.' });

    category.nome = nome;
    await category.save();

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
    const productsCount = await Produto.count({ where: { categoria_id: id } });
    if (productsCount > 0) {
      return res.status(400).json({ error: 'Não é possível excluir a categoria pois existem produtos vinculados a ela.' });
    }

    const category = await Categoria.findByPk(id);
    if (!category) return res.status(404).json({ error: 'Categoria não encontrada.' });

    await category.destroy();
    res.json({ message: 'Categoria excluída com sucesso.' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao excluir categoria.' });
  }
};
