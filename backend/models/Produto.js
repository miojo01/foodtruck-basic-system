import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Categoria from './Categoria.js';

const Produto = sequelize.define('Produto', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nome: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  descricao: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  preco: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  imagem_url: {
    type: DataTypes.STRING,
    allowNull: true,
  },
}, {
  tableName: 'produtos',
  timestamps: false,
});

// Associações
Produto.belongsTo(Categoria, { foreignKey: 'categoria_id', as: 'categoria' });
Categoria.hasMany(Produto, { foreignKey: 'categoria_id', as: 'produtos' });

export default Produto;
