import bcrypt from 'bcryptjs';

const password = process.argv[2] || '123123';
const hash = bcrypt.hashSync(password, 12);
console.log(hash);
