const statistics={
 normalpdf:(x,m=0,s=1)=>jStat.normal.pdf(x,m,s),
 normalcdf:(a,b,m=0,s=1)=>jStat.normal.cdf(b,m,s)-jStat.normal.cdf(a,m,s),
 invNorm:(p,m=0,s=1)=>jStat.normal.inv(p,m,s),
 tpdf:(x,df)=>jStat.studentt.pdf(x,df),tcdf:(a,b,df)=>jStat.studentt.cdf(b,df)-jStat.studentt.cdf(a,df),invT:(p,df)=>jStat.studentt.inv(p,df),
 binompdf:(n,p,k)=>jStat.binomial.pdf(k,n,p),binomcdf:(n,p,k)=>jStat.binomial.cdf(k,n,p),
 poissonpdf:(m,k)=>jStat.poisson.pdf(k,m),poissoncdf:(m,k)=>jStat.poisson.cdf(k,m),
 geometpdf:(p,k)=>k>=1&&Number.isInteger(k)?p*(1-p)**(k-1):0,geometcdf:(p,k)=>1-(1-p)**Math.max(0,Math.floor(k)),
 chi2pdf:(x,df)=>jStat.chisquare.pdf(x,df),chi2cdf:(a,b,df)=>jStat.chisquare.cdf(b,df)-jStat.chisquare.cdf(a,df),
 Fpdf:(x,a,b)=>jStat.centralF.pdf(x,a,b),Fcdf:(lo,hi,a,b)=>jStat.centralF.cdf(hi,a,b)-jStat.centralF.cdf(lo,a,b)
};
