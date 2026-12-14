// Normalize old desktop, phone, overlay and backup selections before loading any art.
const sona=Object.freeze({id:'sona',label:'Sona',src:'/sona-motions.webp'});
export const COMPANION_APPEARANCES=Object.freeze([sona]);
export const companionAppearance=()=>sona.id;
export const appearanceInfo=()=>sona;
