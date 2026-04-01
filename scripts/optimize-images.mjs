import sharp from 'sharp';
import { readdir, stat } from 'fs/promises';
import { join, extname, basename } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const IMAGES_DIR = join(__dirname, '..', 'src', 'assets', 'images');

async function optimizeImages() {
  const files = await readdir(IMAGES_DIR);
  
  for (const file of files) {
    const filePath = join(IMAGES_DIR, file);
    const ext = extname(file).toLowerCase();
    const stats = await stat(filePath);
    const sizeKB = (stats.size / 1024).toFixed(1);
    
    if (ext === '.png') {
      const outputName = basename(file, ext) + '.webp';
      const outputPath = join(IMAGES_DIR, outputName);
      
      console.log(`Converting ${file} (${sizeKB} KB) → ${outputName}`);
      
      await sharp(filePath)
        .webp({ quality: 82, effort: 6 })
        .toFile(outputPath);
      
      const newStats = await stat(outputPath);
      const newSizeKB = (newStats.size / 1024).toFixed(1);
      const savings = ((1 - newStats.size / stats.size) * 100).toFixed(0);
      
      console.log(`  ✅ ${newSizeKB} KB (${savings}% reduction)`);
    } else if (ext === '.webp') {
      // Re-optimize existing webp files
      const tempPath = filePath + '.tmp';
      
      console.log(`Re-optimizing ${file} (${sizeKB} KB)`);
      
      await sharp(filePath)
        .webp({ quality: 75, effort: 6 })
        .toFile(tempPath);
      
      const newStats = await stat(tempPath);
      const newSizeKB = (newStats.size / 1024).toFixed(1);
      const savings = ((1 - newStats.size / stats.size) * 100).toFixed(0);
      
      // Only replace if actually smaller
      if (newStats.size < stats.size) {
        const { rename } = await import('fs/promises');
        await rename(tempPath, filePath);
        console.log(`  ✅ ${newSizeKB} KB (${savings}% reduction)`);
      } else {
        const { unlink } = await import('fs/promises');
        await unlink(tempPath);
        console.log(`  ⏭️ Already optimal, skipped`);
      }
    }
  }
  
  console.log('\n🎉 Image optimization complete!');
}

optimizeImages().catch(console.error);
