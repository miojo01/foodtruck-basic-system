import pool from '../config/database.js';

// Listar todas as mensagens (Admin)
export const getMessages = async (req, res) => {
  try {
    const [messages] = await pool.query('SELECT * FROM mensagens ORDER BY id DESC');
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar mensagens.' });
  }
};

// Criar nova mensagem (Pública)
export const createMessage = async (req, res) => {
  try {
    const { nome_cliente, email_cliente, conteudo } = req.body;

    if (!nome_cliente || !email_cliente || !conteudo) {
      return res.status(400).json({ error: 'Todos os campos são obrigatórios.' });
    }

    const [result] = await pool.query(
      'INSERT INTO mensagens (nome_cliente, email_cliente, conteudo) VALUES (?, ?, ?)',
      [nome_cliente, email_cliente, conteudo]
    );

    res.status(201).json({ id: result.insertId, message: 'Mensagem enviada com sucesso!' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao enviar mensagem.' });
  }
};

// Excluir mensagem (Admin)
export const deleteMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM mensagens WHERE id = ?', [id]);
    
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Mensagem não encontrada.' });

    res.json({ message: 'Mensagem excluída com sucesso.' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao excluir mensagem.' });
  }
};
