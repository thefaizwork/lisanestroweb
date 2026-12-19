import {randomBytes} from 'node:crypto';
import {access,writeFile} from 'node:fs/promises';
try{await access('.env.local');console.log('Existing .env.local preserved.');}catch{await writeFile('.env.local',`ADMIN_PASSWORD=${randomBytes(18).toString('base64url')}\nSESSION_SECRET=${randomBytes(48).toString('hex')}\nNEXT_PUBLIC_SITE_URL=http://localhost:3000\n`);console.log('Created .env.local. Read ADMIN_PASSWORD there to sign in; keep this file private.');}
