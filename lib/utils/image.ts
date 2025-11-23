/**
 * Comprime uma imagem para base64 otimizado
 * @param file Arquivo de imagem
 * @param maxWidth Largura máxima (padrão: 1280)
 * @param quality Qualidade JPEG (0-1, padrão: 0.7)
 * @returns Promise<string> Base64 da imagem comprimida
 */
export async function compressImageToBase64(
  file: File,
  maxWidth = 1280,
  quality = 0.7
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const img = new Image();
      
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        
        // Redimensiona se necessário
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
        
        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Não foi possível criar contexto do canvas'));
          return;
        }
        
        ctx.drawImage(img, 0, 0, width, height);
        
        // Converte para base64 JPEG
        const base64 = canvas.toDataURL('image/jpeg', quality);
        resolve(base64);
      };
      
      img.onerror = () => reject(new Error('Erro ao carregar imagem'));
      img.src = e.target?.result as string;
    };
    
    reader.onerror = () => reject(new Error('Erro ao ler arquivo'));
    reader.readAsDataURL(file);
  });
}

/**
 * Valida se o base64 está dentro do limite de tamanho
 * @param base64 String base64
 * @param maxSizeMB Tamanho máximo em MB (padrão: 0.8 MB)
 * @returns boolean
 */
export function validateBase64Size(base64: string, maxSizeMB = 0.8): boolean {
  const sizeInBytes = (base64.length * 3) / 4;
  const sizeInMB = sizeInBytes / (1024 * 1024);
  return sizeInMB <= maxSizeMB;
}

