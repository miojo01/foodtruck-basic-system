import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Mensagem = sequelize.define('Mensagem', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nome_cliente: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email_cliente: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  conteudo: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
}, {
  tableName: 'mensagens',
  timestamps: false,
});

export default Mensagem;
