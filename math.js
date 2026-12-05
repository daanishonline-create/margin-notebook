// Arithmetic parser. Power is right-associative and binds more tightly than unary minus.
function calculate(source,x,graph=false) {
  const input = source.toLowerCase().replace(/^(?:y|f\(x\))\s*=\s*/, '').trim().replace(/=\s*$/, '').replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/\s+/g,'');
  if (!input || input.length > 180) throw Error('Enter an expression of up to 180 characters.');
  let i = 0;
  function atom() {
    if(graph){
      if(input[i]==='x'){i++;return x}
      if(input.startsWith('pi',i)){i+=2;return Math.PI}
      const fn=input.slice(i).match(/^(sin|cos|tan|abs|sqrt|exp|log|ln)(?=\()/);
      if(fn){i+=fn[0].length;const arg=atom();return Math[fn[0]==='ln'?'log':fn[0]==='log'?'log10':fn[0]](arg)}
    }
    if (input[i] === '(') {
      i++; const value = sum();
      if (input[i++] !== ')') throw Error('Close the parentheses.');
      return value;
    }
    const number = input.slice(i).match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?/i);
    if (!number) throw Error('Use numbers, parentheses and + − × ÷ ^.');
    i += number[0].length; return Number(number[0]);
  }
  function signed() {
    if (input[i] === '+') { i++; return signed(); }
    if (input[i] === '-') { i++; return -signed(); }
    const value = atom();
    if (input[i] === '^') { i++; return value ** signed(); }
    return value;
  }
  function product() {
    let result = signed();
    while (input[i] === '*' || input[i] === '/' || (graph && /[a-z(]/.test(input[i]||' '))) {
      const operator = '*/'.includes(input[i]) ? input[i++] : '*', next = signed();
      result = operator === '*' ? result * next : result / next;
    }
    return result;
  }
  function sum() {
    let result = product();
    while (input[i] === '+' || input[i] === '-') {
      const operator = input[i++], next = product();
      result = operator === '+' ? result + next : result - next;
    }
    return result;
  }
  const value = sum();
  if (i !== input.length || (!graph && !Number.isFinite(value))) throw Error('Check the expression and any division by zero.');
  return Number(value.toPrecision(12));
}
