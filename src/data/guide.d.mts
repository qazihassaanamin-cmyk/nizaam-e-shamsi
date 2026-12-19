interface Source {title:string; organization:string; checked:string; url:string}
export interface Reply {answer:string; sources:Source[]; notice:string}
export const records: {id:string; tags:string[]; fact:string; source:Source}[];
export function retrieve(question:string,previous?:string):Reply;
