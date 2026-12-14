const test = require('node:test');
const assert = require('node:assert/strict');
const {runInNewContext} = require('node:vm');
const {readFileSync} = require('node:fs');
const source = readFileSync(require.resolve('../trip.js'),'utf8');
function create() {
  return runInNewContext(source+'\nTrip',{Surfaces:{supplies:['Camera','Boots']}});
}
test('trip edits affect the exported plan and the next question, only in this session', () => {
  const trip = create();
  Object.assign(trip.state,{departure:'21:45',flight:true,edited:true,days:1});
  trip.state.items[0].packed = true;
  assert.equal(trip.summary(),'1 of 2 packed');
  assert.match(trip.answer('行李').text,/Boots/);
  assert.doesNotMatch(trip.answer('行李').text,/Camera/);
  assert.match(trip.answer('itinerary').text,/21:45/);
  assert.match(trip.itinerary().join(' '),/DA-418/);
  assert.doesNotMatch(trip.itinerary().join(' '),/Day 2/);
  assert.equal(create().state.flight,false);
});
