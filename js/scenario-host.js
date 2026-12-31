'use strict';
// Read-only host. No game save, field, timers, or parallel cast definitions.
const art={},asset=name=>window.ON_ART?.[name]||'assets/'+name+'.webp';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),Commands={heroName:()=>'悠介'};
