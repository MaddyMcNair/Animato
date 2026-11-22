const fs = require('fs');
const words = JSON.parse(fs.readFileSync('./voice/words.json', 'utf8'));
const scriptLines = fs.readFileSync('./SCRIPT.md', 'utf8').split('\n')
  .filter(l => l.trim() && !l.startsWith('#') && !l.startsWith('Format:') && !l.startsWith('Facts:') && !l.startsWith('-') && !l.startsWith('Sources:') && !l.startsWith('---'));

console.log('Script lines count:', scriptLines.length);

let wIdx = 0;
scriptLines.forEach((line, lineIdx) => {
  const lineWords = line.trim().split(/\s+/);
  const startWord = words[wIdx];
  const endIdx = Math.min(wIdx + lineWords.length - 1, words.length - 1);
  const endWord = words[endIdx];
  const sTime = startWord ? startWord.s : -1;
  const eTime = endWord ? endWord.e : -1;
  const sFrame = Math.round(sTime * 30);
  const eFrame = Math.round(eTime * 30);
  console.log(`Line ${lineIdx+1}: [${sTime.toFixed(2)}s - ${eTime.toFixed(2)}s | f${sFrame}-f${eFrame}] (${lineWords.length} words, word ${wIdx} to ${endIdx})\n  "${line}"`);
  wIdx += lineWords.length;
});
