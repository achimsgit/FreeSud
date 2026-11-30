import type { de } from './de';
export const en: Record<keyof typeof de, string> = {
 tagline:'Your Sudoku. Completely free.', newGame:'New game', play:'Play', daily:'Daily', stats:'Statistics', options:'Settings',
 easy:'Easy', medium:'Medium', hard:'Hard', expert:'Expert', loading:'Loading FreeSud …',
 loadError:'Could not load your saved game.', saveError:'Could not save. Please check your device storage.',
 dailyPrefix:'Daily puzzle · ', mistakes:'Mistakes: {count}', resume:'Resume', pause:'Pause', paused:'Game paused', continue:'Continue playing',
 undo:'Undo', erase:'Erase', notes:'Notes', hint:'Hint', candidates:'Fill candidates',
 cell:'Row {row}, column {column}, {value}{given}', empty:'empty', given:', given',
 number:'Number {number}, hold to lock', completedNumber:'Number {number}, all placed',
 locked:'Number {number} locked · tap again to unlock', won:'Well done! You solved your Sudoku.',
 hintMessage:'Row {row}, column {column}: placed {number}.',
 welcome:'Time for a Sudoku', choose:'Choose your difficulty.', start:'Start game', dailyTitle:'Your daily puzzle',
 dailyDescription:'A new puzzle every day – generated on your device, even in airplane mode.',
 dailyReplay:'Already solved today · play again', dailyStart:'Play daily puzzle', days:'Days completed: {count}',
 achievements:'Your achievements', solved:'Solved: {count} · No mistakes: {perfect}', best:'Best time: {time}', withoutHints:'Without hints: {count}',
 preferences:'Make it yours', language:'Language', dark:'Dark theme', timer:'Show timer', errors:'Highlight mistakes',
 highlight:'Highlight row, column and box', remaining:'Show remaining numbers', clean:'Automatically remove notes',
 howTo:'How to play',
 rules:'Each number from 1 to 9 appears exactly once in every row, column and 3×3 box. Tap a cell, then a number. Hold a number to lock it for multiple cells. Use notes to track possible numbers. Look for cells with only one candidate first.',
 generation:'All puzzles are generated locally and checked for a unique solution. Hints are unlimited. Mistakes never end your game. Difficulty currently depends on the number of given cells.',
 privacy:'Free · Offline · No account · No ads\nYour saved games and statistics stay on your device.'
};
