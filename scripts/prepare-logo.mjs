import sharp from 'sharp';
const {data,info}=await sharp('public/brand/le-logo.png').ensureAlpha().raw().toBuffer({resolveWithObject:true});
for(let i=0;i<data.length;i+=4){const max=Math.max(data[i],data[i+1],data[i+2]),min=Math.min(data[i],data[i+1],data[i+2]);const saturation=max-min;data[i+3]=Math.round(255*Math.min(1,Math.max(0,(saturation-18)/45)));}
await sharp(data,{raw:{width:info.width,height:info.height,channels:4}}).trim({threshold:12}).resize({width:600,withoutEnlargement:true}).png().toFile('public/brand/monogram.png');
