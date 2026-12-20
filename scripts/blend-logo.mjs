import sharp from 'sharp';
const {data,info}=await sharp('public/brand/le-logo.png').removeAlpha().raw().toBuffer({resolveWithObject:true});
const white=[230,225,228];
for(let i=0;i<data.length;i+=3){for(let c=0;c<3;c++){const value=data[i+c]/white[c]*255;data[i+c]=Math.min(255,Math.round(value>=247?255:value*255/247));}}
await sharp(data,{raw:{width:info.width,height:info.height,channels:3}}).png().toFile('public/brand/logo-blend.png');
