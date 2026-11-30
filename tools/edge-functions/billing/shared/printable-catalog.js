export const printableTeddyId='party-posed-teddy';
export const teddyPrintWidths=Object.freeze([2,3]);

export function teddyPngFilename(width){
 return teddyPrintWidths.includes(width)?'Posed-Fondant-Teddy-'+width+'in-300ppi.png':null;
}
