import fs from 'node:fs';
import path from 'node:path';

// Daily Chai documentation publisher powered by Gemini AI (with clean fallback)
const today = new Date().toISOString().slice(0, 10);
const outDir = path.resolve('docs/daily');
const outFile = path.join(outDir, `${today}.md`);
const indexFile = path.join(outDir, 'INDEX.md');

fs.mkdirSync(outDir, { recursive: true });

if (fs.existsSync(outFile)) {
  console.log(`Daily Chai doc already exists for ${today}`);
  process.exit(0);
}

const themes = [
  'Morning Cutting Chai: Using pakka vs badlo like a pro',
  'ARC without tears: How kamzor and binaMalik keep memory clean',
  'Async Chai: Brewing parallel work with saath kaam & intezar',
  'No more null crashes: Mastering Text?, khali, ?? and pakkaDekh',
  'Write Once, Sip Everywhere: parda UI across SwiftUI, Compose & Web',
  'Cleanup Rituals: Why aakhir (defer) saves your backend handlers',
  'Enums with flavor: Modeling real-world states using chunaav & dekh',
];
const dayIndex = Math.floor(Date.now() / 86_400_000) % themes.length;
const theme = themes[dayIndex];

async function generateWithGemini() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const prompt = `Write a crisp, friendly, inspiring daily documentation article (markdown, ~220 words) for the "Chai" (.chai) programming language — a compiled, Swift-inspired, everyday Hinglish language with ARC (kamzor/binaMalik), concurrency (saath kaam/intezar), defer (aakhir), guard (pakkaDekh), optionals (khali, ??), and declarative UI (parda/dikhao/uparNeeche/aajuBaju/text/button).

Today's date: ${today}
Today's topic: "${theme}"

Include:
1. A catchy H1 title
2. One short everyday Hinglish story connecting Chai (tea) & coding
3. One valid, clean .chai code snippet in a \`\`\`chai fenced block
4. One "Aaj ka Tip" bullet for developers`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
  });

  if (!res.ok) {
    console.warn(`Gemini API returned ${res.status}, using built-in template.`);
    return null;
  }
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text ?? null;
}

function buildFallback() {
  return `# ${theme} (${today})

Har subah jaise ek cup garma-garam Chai din ki shuruaat karti hai, waise hi clean Hinglish code aapke project ko effortless banata hai.

\`\`\`chai
// Aaj ka Chai snippet — ${today}
pakka naam: Text = "Dost"
badlo cups: Int = 1

kaam orderChai(cups: Int) {
    aakhir {
        likho("Cup ready hai — garam piyo!")
    }

    pakkaDekh cups > 0 warna {
        likho("Kam se kam 1 cup order karo!")
        wapas
    }

    likho("\\(naam) ke liye \\(cups) Masala Chai ban rahi hai!")
}

orderChai(cups: cups)
\`\`\`

**Aaj ka Tip:** Jab value badalni na ho, hamesha \`pakka\` use karo — compiler aur ARC dono khush rehte hain!
`;
}

const content = (await generateWithGemini()) ?? buildFallback();
fs.writeFileSync(outFile, content.trim() + '\n', 'utf8');

// Rebuild docs/daily/INDEX.md
const files = fs
  .readdirSync(outDir)
  .filter((f) => /^\d{4}-\d{2}-\d{2}\.md$/.test(f))
  .sort()
  .reverse();

const indexLines = [
  '# Daily Chai Journal',
  '',
  'Automatically brewed every morning by **Helios** & **Gemini AI**.',
  '',
  ...files.map((f) => `- [${f.replace('.md', '')}](./${f})`),
  '',
];
fs.writeFileSync(indexFile, indexLines.join('\n'), 'utf8');
console.log(`Brewed daily Chai doc: ${outFile}`);
