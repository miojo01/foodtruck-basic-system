import bcrypt from 'bcrypt';
import { Usuario } from '../models/index.js';

// Listar usuários
export const getUsers = async (req, res) => {
  try {
    const users = await Usuario.findAll({
      attributes: ['id', 'nome', 'email'] // Omitir senha
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar usuários.' });
  }
};

// Obter usuário por ID
export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await Usuario.findByPk(id, {
      attributes: ['id', 'nome', 'email'] // Omitir senha
    });
    
    if (!user) return res.status(404).json({ error: 'Usuário não encontrado.' });
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar usuário.' });
  }
};

// Criar usuário
export const createUser = async (req, res) => {
  try {
    const { nome, email, senha } = req.body;
    
    if (!nome || !email || !senha) {
      return res.status(400).json({ error: 'Nome, e-mail e senha são obrigatórios.' });
    }

    // Verifica se e-mail já existe
    const existingUser = await Usuario.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'E-mail já está em uso.' });
    }

    const hashedPassword = await bcrypt.hash(senha, 10);
    const newUser = await Usuario.create({
      nome,
      email,
      senha: hashedPassword
    });

    res.status(201).json({ id: newUser.id, nome, email });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar usuário.' });
  }
};

// Atualizar usuário
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, email, senha } = req.body;

    if (!nome || !email) {
      return res.status(400).json({ error: 'Nome e e-mail são obrigatórios.' });
    }

    const user = await Usuario.findByPk(id);
    if (!user) return res.status(404).json({ error: 'Usuário não encontrado.' });

    // Verifica se o novo e-mail já pertence a outro usuário
    if (email !== user.email) {
      const existingEmail = await Usuario.findOne({ where: { email } });
      if (existingEmail) {
        return res.status(400).json({ error: 'E-mail já está em uso por outro usuário.' });
      }
    }

    user.nome = nome;
    user.email = email;

    if (senha) {
      user.senha = await bcrypt.hash(senha, 10);
    }

    await user.save();
    res.json({ message: 'Usuário atualizado com sucesso.' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao atualizar usuário.' });
  }
};

// Excluir usuário
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Impede a exclusão do único/último usuário administrador por segurança
    const totalUsers = await Usuario.count();
    if (totalUsers <= 1) {
      return res.status(400).json({ error: 'Não é possível excluir o único usuário administrador do sistema.' });
    }

    const user = await Usuario.findByPk(id);
    if (!user) return res.status(404).json({ error: 'Usuário não encontrado.' });

    await user.destroy();
    res.json({ message: 'Usuário excluído com sucesso.' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao excluir usuário.' });
  }
};
