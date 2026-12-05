function analyzeCurves(it,operation,guess){
 const curves=graphSeries(it);
 if(it.mode!=='Function')throw Error('Choose Function mode for curve analysis.');
 if(operation==='Intersection'&&curves.length<2)throw Error('Enter two functions to find their intersection.');
 const y=x=>curves[0](x)[1];
 if(operation==='Trace')return curves.map((fn,i)=>'Y'+(i+1)+' = '+Number(fn(guess)[1].toPrecision(8))).join('   ');
 const value=operation==='Intersection'?x=>y(x)-curves[1](x)[1]:y;
 let candidates=[],step=it.range/200,prev=value(-it.range);
 for(let i=1;i<=400;i++){
 const x=-it.range+i*step,next=value(x);
 if(Number.isFinite(prev)&&Number.isFinite(next)){
 if(operation==='Zero'||operation==='Intersection'){
 if(prev*next<=0){let a=x-step,b=x,fa=prev;for(let j=0;j<38;j++){const c=(a+b)/2,fc=value(c);if(fa*fc<=0)b=c;else{a=c;fa=fc}}const root=(a+b)/2;if(Math.abs(value(root))<1e-6*(1+Math.min(Math.abs(next),Math.abs(prev))))candidates.push(root)}
 }else{
 const sign=operation==='Minimum'?1:-1,after=value(x+step);
 if(sign*next<sign*prev&&sign*next<=sign*after){let a=x-step,b=x+step;for(let j=0;j<35;j++){const c=(2*a+b)/3,d=(a+2*b)/3;if(sign*value(c)<sign*value(d))b=d;else a=c}candidates.push((a+b)/2)}
 }}
 prev=next
 }
 if(!candidates.length)throw Error('No matching point found in this window.');
 const x=candidates.sort((a,b)=>Math.abs(a-guess)-Math.abs(b-guess))[0];
 return 'x = '+Number(x.toPrecision(8))+'   y = '+Number(y(x).toPrecision(8))
}

