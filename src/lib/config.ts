// Cal.com booking path such as "yourname/30min". Set NEXT_PUBLIC_CAL_LINK to enable the embedded scheduler.
const calLink = /^[a-z0-9_-]+(\/[a-z0-9_-]+)*$/i.test(process.env.NEXT_PUBLIC_CAL_LINK ?? '') ? process.env.NEXT_PUBLIC_CAL_LINK : undefined;
export const site = {
  calLink,
  name: 'Lisan Estro', email: '', discord: 'https://discord.gg/AFDvZRphd', socials: [] as {label:string;url:string}[],
  introduction: 'Lisan Estro creates motion graphics, brand identities, and compelling video content for brands and creators globally.',
  beliefs: ['Craft over concept decks.', 'Most design problems are writing problems first.', 'Motion is not decoration — it explains.', 'Good work ships. Great work ships and holds up.'],
  services: [
    { name: 'Design & branding', items: ['Creative direction', 'Logo design', 'Brand identity', 'Banner design', 'Graphic design', 'Digital campaigns'] },
    { name: 'Motion & video', items: ['Motion graphics', 'Logo animation', 'Animated banners', 'Short-form video editing', 'Long-form video editing', 'Visual storytelling', 'Content creation'] },
  ],
};
