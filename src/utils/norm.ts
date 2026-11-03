/* Normaliza para comparar texto: minúsculas y sin tildes («itaca» = «Ítaca»). */
export const norm = (x: string) => x.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
