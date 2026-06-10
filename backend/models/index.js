import sequelize from '../config/database.js';
import Usuario from './Usuario.js';
import Categoria from './Categoria.js';
import Produto from './Produto.js';
import Mensagem from './Mensagem.js';

export {
  sequelize,
  Usuario,
  Categoria,
  Produto,
  Mensagem
};
