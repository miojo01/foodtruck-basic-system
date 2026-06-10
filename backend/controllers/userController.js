import pool from '../config/database.js';
import bcrypt from 'bcrypt';

// Listar usuários
export const getUsers = async (req, res) => {
  try {
    const [users] = await pool.query('SELECT id, nome, email FROM usuarios');
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar usuários.' });
  }
};

// Obter usuário por ID
export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const [users] = await pool.query('SELECT id, nome, email FROM usuarios WHERE id = ?', [id]);
    if (users.length === 0) return res.status(404).json({ error: 'Usuário não encontrado.' });
    res.json(users[0]);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar usuário.' });
  }
};

// Criar usuário
export const createUser = async (req, res) => {
  try {
    const { nome, email, senha } = req.body;
    if (!nome || !email || !senha) return res.status(400).json({ error: 'Todos os campos são obrigatórios.' });
    
    // Verificar se e-mail já existe
    const [existing] = await pool.query('SELECT id FROM usuarios WHERE email = ?', [email]);
    if (existing.length > 0) return res.status(400).json({ error: 'E-mail já está em uso.' });

    const hashedPassword = await bcrypt.hash(senha, 10);
    const [result] = await pool.query('INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)', [nome, email, hashedPassword]);
    
    res.status(201).json({ id: result.insertId, nome, email });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar usuário.' });
  }
};

// Atualizar usuário
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, email, senha } = req.body;

    let query = 'UPDATE usuarios SET nome = ?, email = ?';
    let params = [nome, email];

    if (senha) {
      const hashedPassword = await bcrypt.hash(senha, 10);
      query += ', senha = ?';
      params.push(hashedPassword);
    }
    
    query += ' WHERE id = ?';
    params.push(id);

    const [result] = await pool.query(query, params);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Usuário não encontrado.' });

    res.json({ message: 'Usuário atualizado com sucesso.' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao atualizar usuário.' });
  }
};

// Excluir usuário
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM usuarios WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Usuário não encontrado.' });
    
    res.json({ message: 'Usuário excluído com sucesso.' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao excluir usuário.' });
  }
};
