import bcrypt from 'bcrypt';
import { sequelize, Usuario, Categoria, Produto } from './models/index.js';

async function seed() {
  try {
    console.log('Conectando ao banco de dados e sincronizando tabelas...');
    
    // O sync({ force: false }) cria a tabela se não existir (e altera se necessário com alter: true)
    await sequelize.sync({ alter: true });
    console.log('Tabelas sincronizadas com sucesso.');

    // 1. Criar usuário admin padrão
    const adminEmail = 'admin@foodtruck.com';
    const existingUser = await Usuario.findOne({ where: { email: adminEmail } });
    
    if (!existingUser) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await Usuario.create({
        nome: 'Administrador',
        email: adminEmail,
        senha: hashedPassword
      });
      console.log('Usuário admin criado (admin@foodtruck.com / admin123).');
    } else {
      console.log('Usuário admin já existe.');
    }

    // 2. Inserir Categorias de demonstração
    const totalCategorias = await Categoria.count();
    if (totalCategorias === 0) {
      await Categoria.bulkCreate([
        { nome: 'Hambúrgueres' },
        { nome: 'Bebidas' },
        { nome: 'Sobremesas' }
      ]);
      console.log('Categorias de demonstração inseridas.');
    } else {
      console.log('Categorias já existem. Nenhuma categoria nova inserida.');
    }

    // 3. Inserir Produtos de demonstração
    const totalProdutos = await Produto.count();
    if (totalProdutos === 0) {
      // Pega os IDs reais das categorias criadas
      const catHamburguer = await Categoria.findOne({ where: { nome: 'Hambúrgueres' } });
      const catBebida = await Categoria.findOne({ where: { nome: 'Bebidas' } });
      const catSobremesa = await Categoria.findOne({ where: { nome: 'Sobremesas' } });

      await Produto.bulkCreate([
        { 
          nome: 'X-Burguer Clássico', 
          descricao: 'Pão brioche, hambúrguer artesanal 180g, queijo prato, alface e tomate.', 
          preco: 25.90, 
          categoria_id: catHamburguer ? catHamburguer.id : 1,
          imagem_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=600&auto=format&fit=crop'
        },
        { 
          nome: 'X-Bacon Duplo', 
          descricao: 'Pão brioche, 2 hambúrgueres artesanais 180g, muito bacon, cheddar derretido e cebola caramelizada.', 
          preco: 35.90, 
          categoria_id: catHamburguer ? catHamburguer.id : 1,
          imagem_url: 'https://images.unsplash.com/photo-1594212691516-0414995f9c52?q=80&w=600&auto=format&fit=crop'
        },
        { 
          nome: 'Refrigerante Cola Lata', 
          descricao: '350ml bem gelado.', 
          preco: 6.00, 
          categoria_id: catBebida ? catBebida.id : 2,
          imagem_url: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?q=80&w=600&auto=format&fit=crop'
        },
        { 
          nome: 'Suco de Laranja Natural', 
          descricao: 'Copo 500ml feito na hora.', 
          preco: 10.00, 
          categoria_id: catBebida ? catBebida.id : 2,
          imagem_url: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?q=80&w=600&auto=format&fit=crop'
        },
        { 
          nome: 'Brownie de Chocolate', 
          descricao: 'Brownie caseiro com pedaços de nozes.', 
          preco: 12.00, 
          categoria_id: catSobremesa ? catSobremesa.id : 3,
          imagem_url: 'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?q=80&w=600&auto=format&fit=crop'
        }
      ]);
      console.log('Produtos de demonstração inseridos.');
    } else {
      console.log('Produtos já existem. Nenhum produto novo inserido.');
    }

    console.log('Seed concluída com sucesso!');
    process.exit(0);
  } catch (error) {
    console.error('Erro ao executar o seed:', error);
    process.exit(1);
  }
}

seed();
