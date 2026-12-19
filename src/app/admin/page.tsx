import { authenticated } from '@/lib/auth';
import { getProjects } from '@/lib/store';
import { Admin } from '@/components/admin';
export const dynamic='force-dynamic';
export const metadata={title:'Studio manager',robots:{index:false,follow:false}};
export default async function AdminPage(){const loggedIn=await authenticated();return <main id="main"><Admin loggedIn={loggedIn} initial={loggedIn?await getProjects():[]}/></main>;}
