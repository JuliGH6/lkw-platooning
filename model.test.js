const assert = require('node:assert/strict');
const {air, litres, ref, adj, stop} = require('./model.js');
const rounded = n => Number(n.toFixed(1));
assert.equal(rounded(air(80)),1693.8);
assert.equal(rounded(litres(1)),25.9);
assert.equal(rounded(litres(.92,100)-litres(.745,100)),3.2);
for (const [n, saving] of [[2,4.6],[3,9.1],[4,13.3],[5,17.3]]) {
  assert.equal(adj[n].length,n);
  const sum=adj[n].reduce((v,f,i)=>v+litres(ref[i])-litres(f),0);
  assert.equal(rounded(sum),saving);
}
assert.equal(rounded(stop(6)),41.2);
assert.equal(rounded(stop(5)),49.4);
assert.equal(rounded(stop(5)-3-45),1.4);
console.log('Verbrauch, Kolonnensummen und Bremswege geprüft.');
