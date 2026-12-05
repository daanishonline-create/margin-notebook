const graphFunctions={
 'Trig':'sin cos tan asin acos atan atan2 sec csc cot asec acsc acot sinh cosh tanh asinh acosh atanh',
 'Numbers':'abs sqrt cbrt nthRoot exp ln log log2 log10 floor ceil round trunc sign mod gcd lcm min max',
 'Counting':'factorial nCr nPr sum prod',
 'Lists':'mean median mode std variance hypot sort quantileSeq',
 'Matrices':'det inv transpose trace norm',
 'Probability':Object.keys(statistics).join(' '),
 'Calculus':'deriv integral'
};
const graphNames=new Set(Object.values(graphFunctions).join(' ').split(' '));
function compileGraph(source,degrees){
 const tree=math.parse(source.replace(/^(y|r)\s*=/i,'').replace(/θ/g,'theta').replace(/π/g,'pi').replace(/²/g,'^2').replace(/³/g,'^3').replace(/[−–]/g,'-').replace(/×/g,'*').replace(/÷/g,'/'));
 const factor=degrees?Math.PI/180:1;
 function build(node){
 if(node.isConstantNode&&typeof node.value==='number')return ()=>node.value;
 if(node.isArrayNode){const items=node.items.map(build);return env=>items.map(fn=>fn(env))}
 if(node.isParenthesisNode)return build(node.content);
 if(node.isSymbolNode){if(['pi','e'].includes(node.name))return ()=>node.name==='pi'?Math.PI:Math.E;if(!['x','t','theta','n','k','i'].includes(node.name))throw Error('Unknown variable '+node.name);return env=>env[node.name]??NaN}
 const operators={add:(a,b)=>a+b,subtract:(a,b)=>a-b,multiply:(a,b)=>a*b,divide:(a,b)=>a/b,pow:Math.pow,unaryMinus:a=>-a,unaryPlus:a=>a,factorial:math.factorial,mod:math.mod};
 if(node.isOperatorNode&&Object.hasOwn(operators,node.fn)){const args=node.args.map(build);return env=>operators[node.fn](...args.map(a=>a(env)))}
 if(!node.isFunctionNode||!graphNames.has(node.name))throw Error('Choose a function from the catalogue.');
 const name=node.name,args=node.args.map(build);
 if(['sum','prod','integral','deriv'].includes(name)){
 const variable=node.args[1]?.name;if(!['k','i','x','t','n','theta'].includes(variable)||args.length!==(name==='deriv'?3:4))throw Error('Use '+name+'(expression, variable, '+(name==='deriv'?'point':'start, end')+').');
 if(node.args[0].filter(child=>child.isFunctionNode&&['sum','prod','integral','deriv'].includes(child.name)).length)throw Error('Use one numerical operation per term.');
 return env=>{const local={...env},at=v=>{local[variable]=v;return args[0](local)},a=args[2](env);
 if(name==='deriv'){const h=1e-5*Math.max(1,Math.abs(a));return (at(a+h)-at(a-h))/(2*h)}
 const b=args[3](env);if(!Number.isFinite(a+b))return NaN;
 if(name==='integral'){let total=at(a)+at(b);const h=(b-a)/64;for(let j=1;j<64;j++)total+=(j%2?4:2)*at(a+j*h);return total*h/3}
 if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||b-a>2000)return NaN;let total=name==='sum'?0:1;for(let j=a;j<=b;j++){if(name==='sum')total+=at(j);else total*=at(j)}return total}
 }
 const aliases={ln:Math.log,log:(x,b=10)=>Math.log(x)/Math.log(b),nCr:math.combinations,nPr:math.permutations};
 const fn=statistics[name]||aliases[name]||Math[name]||math[name];
 return env=>{const values=args.map(a=>a(env));if(['sin','cos','tan','sec','csc','cot'].includes(name))values[0]*=factor;
 const result=fn(...values);return ['asin','acos','atan','atan2','asec','acsc','acot'].includes(name)?result/factor:result}
 }
 return build(tree)
}
const modes=['Function','Parametric','Polar','Sequence'];
const graphColors=['#3169b2','#bd4d72','#278666','#a96612','#784db5','#356d79','#a34728','#84557b','#536e28','#745040'];
function graphDialog(existing){
 let expr,angle,mode,span,low,high,table;
 sheet('Graph calculator',f=>{
 function labelled(name,control){const l=document.createElement('label');l.textContent=name;l.append(control);f.append(l);return control}
 function select(name,values,initial){const el=document.createElement('select');values.forEach(v=>el.add(new Option(v,v)));el.value=initial;return labelled(name,el)}
 mode=select('Graph mode',modes,existing?.mode||'Function');angle=select('Angle unit',['Radians','Degrees'],existing?.degrees?'Degrees':'Radians');
 expr=labelled('Equations · one per line',document.createElement('textarea'));expr.value=(existing?.expressions||['sin(x)','cos(x)']).join('\n');
 function number(name,value){const el=document.createElement('input');el.type='number';el.step='any';el.value=value;return labelled(name,el)}
 span=number('Axis range (±)',existing?.range||10);low=number('Parameter start',existing?.low??0);high=number('Parameter end',existing?.high??(2*Math.PI));
 function fields(){low.parentNode.hidden=high.parentNode.hidden=mode.value==='Function'}
 mode.onchange=()=>{expr.value=({Function:'sin(x)\ncos(x)',Parametric:'cos(t); sin(t)',Polar:'2cos(3theta)',Sequence:'n/2'})[mode.value];low.value=0;high.value=mode.value==='Sequence'?10:angle.value==='Degrees'?360:2*Math.PI;fields()};fields();
 const catalog=select('Insert function',['Choose…',...graphNames],'Choose…');catalog.onchange=()=>{const k=catalog.value;if(k==='Choose…')return;const examples={sum:'sum(k^2,k,1,5)',prod:'prod(k,k,1,4)',integral:'integral(t^2,t,0,x)',deriv:'deriv(t^2,t,x)',nCr:'nCr(5,2)',nPr:'nPr(5,2)'};const pos=expr.selectionStart;expr.setRangeText(examples[k]||k+'()',pos,expr.selectionEnd,'end');expr.focus();if(!examples[k])expr.selectionStart=expr.selectionEnd=expr.selectionEnd-1;catalog.selectedIndex=0};
 const operation=select('Curve analysis',['Trace','Zero','Minimum','Maximum','Intersection'],'Trace');const guess=number('x value or starting guess',0);const result=document.createElement('output');f.append(btn('Find point',()=>{try{result.textContent=analyzeCurves(values(),operation.value,Number(guess.value))}catch(e){result.textContent=e.message}}),result);
 const test=labelled('Evaluate an expression',document.createElement('input'));test.placeholder='normalcdf(-1,1)';const answer=document.createElement('output');f.append(btn('Calculate',()=>{try{answer.textContent=math.format(compileGraph(test.value,angle.value==='Degrees')({}),{precision:12})}catch(e){answer.textContent=e.message}}),answer);
 table=document.createElement('pre');f.append(btn('Show value table',()=>{try{const it=values(),series=graphSeries(it);table.textContent=Array.from({length:9},(_,i)=>{const t=it.mode==='Function'?i-4:it.low+i*(it.high-it.low)/8;return Number(t.toPrecision(4))+'   '+series.map(fn=>fn(t).map(v=>Number.isFinite(v)?Number(v.toPrecision(4)):'—').join(', ')).join(' | ')}).join('\n')}catch(e){table.textContent=e.message}}),table);
 },()=>{const opts=values();graphSeries(opts);if(existing){remember();Object.assign(existing,opts);render();save()}else add({...opts,type:'graph',x:note.view.x-160/note.view.z,y:note.view.y-160/note.view.z,w:320/note.view.z,h:(325+20*opts.expressions.length)/note.view.z})});
 function values(){const expressions=expr.value.split('\n').map(v=>v.trim()).filter(Boolean);if(!expressions.length||expressions.length>10||expressions.some(s=>s.length>180))throw Error('Enter 1–10 equations, up to 180 characters each.');const range=Number(span.value),a=Number(low.value),b=Number(high.value);if(!(range>=.001&&range<=100000&&Number.isFinite(a+b)&&b>a))throw Error('Check the axis and parameter ranges.');return {expressions,range,low:a,high:b,mode:mode.value,degrees:angle.value==='Degrees'}}
}
function graphSeries(it){return it.expressions.filter(Boolean).map(s=>{const parts=it.mode==='Parametric'?s.split(';'):[s];if(it.mode==='Parametric'&&parts.length!==2)throw Error('Use x(t); y(t) for each parametric curve.');const funcs=parts.map(p=>compileGraph(p.trim(),it.degrees));return t=>{try{const env={x:t,n:t,t,theta:t},y=funcs[0](env);if(it.mode==='Parametric')return [y,funcs[1](env)];if(it.mode==='Polar'){const a=t*(it.degrees?Math.PI/180:1);return [y*Math.cos(a),y*Math.sin(a)]}return [t,y]}catch{return [NaN,NaN]}}})}

