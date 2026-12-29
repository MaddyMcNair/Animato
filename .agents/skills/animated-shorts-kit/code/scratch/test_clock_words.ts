import {W, T} from '../src/engine/core/clock';

const tests: [string, string][] = [
  ['hook', 'convinced'],
  ['hook', 'suitcase'],
  ['rust', 'expensive'],
  ['rust', 'maintain'],
  ['rust', 'down'],
  ['hotel', 'lustig'],
  ['hotel', 'secret'],
  ['hotel', 'invited'],
  ['demolish', 'demolish'],
  ['demolish', 'secrecy'],
  ['demolish', 'iron'],
  ['poisson', 'desperately'],
  ['poisson', 'offered'],
  ['poisson', 'rights'],
  ['bribe_ask', 'rat'],
  ['bribe_ask', 'salary'],
  ['bribe_ask', 'hinting'],
  ['bribe_ask', 'bribe'],
  ['bribe_pay', 'convinced'],
  ['bribe_pay', 'politician'],
  ['bribe_pay', 'paid'],
  ['bribe_pay', 'cash'],
  ['escape', 'suitcase'],
  ['escape', 'boarded'],
  ['laugh', 'laughed'],
  ['laugh', 'right'],
  ['laugh', 'mars'],
  ['shame', 'terrified'],
  ['shame', 'idiot'],
  ['shame', 'police'],
  ['return', 'realized'],
  ['return', 'reported'],
  ['return', 'returned'],
  ['punchline', 'again'],
  ['punchline', 'second'],
  ['punchline', 'cash'],
];

for (const [shot, word] of tests) {
  try {
    const w = W(shot, word);
    const t = T(shot, word);
    console.log(`OK: shot=${shot} word=${word} -> W=${w} T=${t.toFixed(3)}`);
  } catch (err: any) {
    console.error(`FAIL: shot=${shot} word=${word} ->`, err.message);
  }
}
