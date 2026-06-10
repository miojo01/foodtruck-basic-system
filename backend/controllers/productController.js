import { Produto, Categoria } from '../models/index.js';

// Listar produtos
export const getProducts = async (req, res) => {
  try {
    const products = await Produto.findAll({
      include: [{
        model: Categoria,
        as: 'categoria',
        attributes: ['nome']
      }]
    });

    // Mapear para manter o formato de retorno 'categoria_nome' esperado pelo frontend
    const mappedProducts = products.map(p => {
      const plainProduct = p.get({ plain: true });
      plainProduct.categoria_nome = plainProduct.categoria ? plainProduct.categoria.nome : null;
      delete plainProduct.categoria;
      return plainProduct;
    });

    res.json(mappedProducts);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar produtos.' });
  }
};

// Obter produto por ID
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Produto.findByPk(id, {
      include: [{
        model: Categoria,
        as: 'categoria',
        attributes: ['nome']
      }]
    });
    
    if (!product) return res.status(404).json({ error: 'Produto não encontrado.' });
    
    const plainProduct = product.get({ plain: true });
    plainProduct.categoria_nome = plainProduct.categoria ? plainProduct.categoria.nome : null;
    delete plainProduct.categoria;
    
    res.json(plainProduct);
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

    const newProduct = await Produto.create({
      nome,
      descricao: descricao || null,
      preco,
      categoria_id,
      imagem_url: imagem_url || null
    });
    
    res.status(201).json({ id: newProduct.id, nome, preco });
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

    const product = await Produto.findByPk(id);
    if (!product) return res.status(404).json({ error: 'Produto não encontrado.' });

    await product.update({
      nome,
      descricao: descricao || null,
      preco,
      categoria_id,
      imagem_url: imagem_url || null
    });

    res.json({ message: 'Produto atualizado com sucesso.' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao atualizar produto.' });
  }
};

// Excluir produto
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    
    const product = await Produto.findByPk(id);
    if (!product) return res.status(404).json({ error: 'Produto não encontrado.' });
    
    await product.destroy();
    res.json({ message: 'Produto excluído com sucesso.' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao excluir produto.' });
  }
};
