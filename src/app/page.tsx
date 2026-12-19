import { getProjects } from '@/lib/store';
import { Navigation,Hero,Services,Footer } from '@/components/studio';
import { Gallery } from '@/components/gallery';
export const dynamic='force-dynamic';
export default async function Home(){const projects=(await getProjects()).filter(p=>p.published).map(p=>({...p,original:undefined}));return <div id="top" className="site-shell"><Navigation/><main id="main"><Hero/><Gallery initial={projects}/><Services/></main><Footer/></div>;}
