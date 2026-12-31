'use strict';
// The field consumes each queue with shift(). Every read gets a fresh queue.
const MioLines=Object.fromEntries([...GameStory.lines.keys()].map(key=>[key,()=>GameStory.line(key)]));
MioLines.discover=id=>GameStory.line('discover.'+id);
