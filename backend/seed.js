import mysql from 'mysql2/promise';
import bcrypt from 'bcrypt';

async function seed() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '12345',
    database: 'foodtruck_db'
  });

  try {
    console.log('Conectado ao banco de dados.');

    // 1. Adicionar coluna imagem_url à tabela produtos, se não existir
    try {
      await connection.query('ALTER TABLE produtos ADD COLUMN imagem_url VARCHAR(255)');
      console.log('Coluna imagem_url adicionada na tabela produtos.');
    } catch (e) {
      if (e.code === 'ER_DUP_FIELDNAME') {
        console.log('A coluna imagem_url já existe na tabela produtos.');
      } else {
        throw e;
      }
    }

    // 2. Criar usuário admin padrão
    const adminEmail = 'admin@foodtruck.com';
    const [users] = await connection.query('SELECT * FROM usuarios WHERE email = ?', [adminEmail]);
    
    if (users.length === 0) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await connection.query('INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)', 
        ['Administrador', adminEmail, hashedPassword]);
      console.log('Usuário admin criado (admin@foodtruck.com / admin123).');
    } else {
      console.log('Usuário admin já existe.');
    }

    // 3. Inserir Categorias de demonstração
    const [categories] = await connection.query('SELECT * FROM categorias');
    if (categories.length === 0) {
      await connection.query(`INSERT INTO categorias (nome) VALUES 
        ('Hambúrgueres'),
        ('Bebidas'),
        ('Sobremesas')`);
      console.log('Categorias de demonstração inseridas.');
    } else {
      console.log('Categorias já existem.');
    }

    // 4. Inserir Produtos de demonstração
    const [products] = await connection.query('SELECT * FROM produtos');
    if (products.length === 0) {
      const [burgersCat] = await connection.query('SELECT id FROM categorias WHERE nome = "Hambúrgueres"');
      const [drinksCat] = await connection.query('SELECT id FROM categorias WHERE nome = "Bebidas"');
      const [dessertsCat] = await connection.query('SELECT id FROM categorias WHERE nome = "Sobremesas"');
      
      const burgersId = burgersCat[0]?.id || 1;
      const drinksId = drinksCat[0]?.id || 2;
      const dessertsId = dessertsCat[0]?.id || 3;

      await connection.query(`INSERT INTO produtos (nome, descricao, preco, categoria_id, imagem_url) VALUES 
        ('Classic Burger', 'Pão brioche, blend de 160g, queijo cheddar, alface e tomate.', 25.50, ?, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'),
        ('Bacon Smash', 'Pão australiano, 2 smash burgers de 90g, muito queijo e bacon.', 32.00, ?, 'https://images.unsplash.com/photo-1594212754637-646e3e506ab6?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'),
        ('Coca-Cola Lata', '350ml bem gelada.', 6.00, ?, 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'),
        ('Suco de Laranja', 'Suco natural de laranja 500ml.', 8.50, ?, 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'),
        ('Brownie com Sorvete', 'Brownie de chocolate belga com uma bola de sorvete de creme.', 18.00, ?, 'https://images.unsplash.com/photo-1564355808539-22fda35bed7e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80')
      `, [burgersId, burgersId, drinksId, drinksId, dessertsId]);
      console.log('Produtos de demonstração inseridos.');
    } else {
      console.log('Produtos já existem.');
    }

    console.log('Seed concluído com sucesso!');
  } catch (err) {
    console.error('Erro durante o seed:', err);
  } finally {
    await connection.end();
  }
}

seed();
