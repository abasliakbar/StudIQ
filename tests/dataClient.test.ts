import test from 'node:test';
import assert from 'node:assert/strict';
import { createStudyDataClient } from '../src/services/dataClient.ts';

function mockClient() {
  const calls: Array<{ table:string; action:string; values?:unknown; options?:unknown; filters:Array<[string,unknown]> }> = [];
  const client = { from(table:string) {
    const call={table,action:'',filters:[]} as typeof calls[number]; calls.push(call);
    const query={
      upsert(values:unknown,options:unknown) { call.action='upsert'; call.values=values; call.options=options; return Promise.resolve({error:null}); },
      delete() { call.action='delete'; return query; },
      eq(key:string,value:unknown) { call.filters.push([key,value]); return query; },
      then(resolve:(value:{error:null})=>unknown,reject?:(reason:unknown)=>unknown) { return Promise.resolve({error:null}).then(resolve,reject); },
    };
    return query;
  }};
  return { client, calls };
}

test('database writes include account ownership and stable conflict keys', async()=>{
  const {client,calls}=mockClient();
  const db=createStudyDataClient(client as never);
  await db.saveSubject('account-a',{id:'subject-1',name:'Biology',color:'#abc',createdAt:'2026-12-01T00:00:00Z'});
  await db.saveCompletion('account-a',{habitId:'habit-1',date:'2026-12-06'});
  assert.equal((calls[0]?.values as {user_id:string}).user_id,'account-a');
  assert.deepEqual(calls[0]?.options,{onConflict:'id'});
  assert.equal((calls[1]?.values as {user_id:string}).user_id,'account-a');
  assert.deepEqual(calls[1]?.options,{onConflict:'user_id,habit_id,date'});
});

test('deletes are scoped to the active account',async()=>{
  const {client,calls}=mockClient(); const db=createStudyDataClient(client as never);
  await db.deleteTask('account-b','task-1');
  assert.equal(calls[0]?.action,'delete');
  assert.deepEqual(calls[0]?.filters,[['id','task-1'],['user_id','account-b']]);
});

test('repeated saves use conflict keys instead of creating duplicates',async()=>{
  const {client,calls}=mockClient(); const db=createStudyDataClient(client as never);
  const subject={id:'s',name:'Math',color:'#aaa',createdAt:'2026-01-01'};
  const completion={habitId:'h',date:'2026-01-01'};
  await db.saveSubject('account-c',subject); await db.saveSubject('account-c',subject);
  await db.saveCompletion('account-c',completion); await db.saveCompletion('account-c',completion);
  assert.equal(calls.length,4);
  assert.deepEqual(calls.map(c=>c.options),[{onConflict:'id'},{onConflict:'id'},{onConflict:'user_id,habit_id,date'},{onConflict:'user_id,habit_id,date'}]);
});
