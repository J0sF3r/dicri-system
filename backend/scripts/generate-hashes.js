// =============================================
// Script para generar hashes de contraseñas
// =============================================

const bcrypt = require('bcryptjs');

const passwords = [
  { user: 'Admin', password: 'Password123!' },
  { user: 'Jose Coordinadora', password: 'Password123!' },
  { user: 'Fernando Coordinador', password: 'Password123!' },
  { user: 'Vania Esquivel', password: 'Password123!' },
  { user: 'Pedro Martínez', password: 'Password123!' },
  { user: 'Emily Diaz', password: 'Password123!' },
];

async function generateHashes() {
  console.log('Generando hashes de contraseñas...\n');

  for (const item of passwords) {
    const hash = await bcrypt.hash(item.password, 10);
    console.log(`-- ${item.user}`);
    console.log(`'${hash}',\n`);
  }
}

generateHashes();