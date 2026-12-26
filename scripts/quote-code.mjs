import {randomBytes,createHash} from 'node:crypto';
const token=randomBytes(32).toString('hex');
console.log('Private customer code (send securely):',token);
console.log('Store only this SHA-256 hash:',createHash('sha256').update(token).digest('hex'));
