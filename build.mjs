// 정적 사이트를 dist/로 복사 (Vercel 배포용, 별도 라이브러리 없음)
import { cpSync, rmSync, mkdirSync, readdirSync } from 'node:fs';
rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');
for (const f of readdirSync('.')) {
  if (f.endsWith('.html')) cpSync(f, `dist/${f}`);
}
for (const dir of ['css', 'js', 'images']) cpSync(dir, `dist/${dir}`, { recursive: true });
console.log('built → dist/');
