-- Disposable PostgreSQL only. The old game sees the whole bag; neither the
-- 5,000-row warehouse nor a multi-block reserve may be duplicated or lost.
begin;
set local plpgsql.check_asserts=on;
update ro_guard.run_sync set enabled=true,bundle_full_bag=true;
do $$
declare
  actor uuid:=gen_random_uuid();
  lease uuid;
  base uuid;
  rev uuid;
  seed jsonb:='{"format":"ro-survivors-save","version":1,"exportedAt":"2027-01-01T12:00:00Z",
    "data":{"ro-survivors.characters.v1":[{"id":"hero","slot":0,"level":1}],
    "ro-survivors.account.v1":{"inventory":[],"kafra":123},
    "ro-survivors.run.v1.hero":{"time":1,"runLoot":[],"runCards":[]}}}';
  bag constant text[]:='{data,ro-survivors.account.v1,inventory}';
  vault constant text[]:='{data,ro-survivors.warehouse.v1}';
  reserve constant text[]:='{data,ro-survivors.reserve.v1}';
  gear jsonb;
  active jsonb;
  vaulted jsonb;
  pending jsonb;
  doc jsonb;
  projected jsonb;
  result jsonb;
  bad jsonb;
  versions integer;
  captured timestamptz;
begin
  assert not has_function_privilege('authenticated','ro_guard.legacy_split(uuid,jsonb,jsonb)','execute');
  assert ro_guard.gear_json('{"z":[1.20,"hello",true,false,null],"a":{}}')='{"a":{},"z":[1.2,"hello",true,false,null]}';
  assert ro_guard.gear_json('[{"1":"nonportable"}]') is null;
  assert ro_guard.gear_json('[0.0000001]') is null;
  insert into auth.users(id) values(actor);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',actor,'session_id',gen_random_uuid())::text,true);
  perform set_config('request.method','POST',true);
  select jsonb_agg(jsonb_build_object('uid','g'||i,'itemId',1105,'cards','[]'::jsonb) order by i)
    into gear from generate_series(1,10446)i;
  active:=jsonb_path_query_array(gear,'$[0 to 999]');
  vaulted:=jsonb_path_query_array(gear,'$[1000 to 5999]');
  pending:=jsonb_path_query_array(gear,'$[6000 to last]');
  doc:=jsonb_set(jsonb_set(jsonb_set(seed,bag,active),vault,
    jsonb_build_object('digest',repeat('a',64),'count',5000,'items',vaulted)),reserve,
    jsonb_build_object('digest',repeat('b',64),'count',4446,'items',pending));
  set local role authenticated;
  lease:=(public.ro_cloud_claim(gen_random_uuid())->>'lease_id')::uuid;
  base:=(public.ro_cloud_commit(lease,null,doc)->>'revision')::uuid;
  assert base is not null;
  select count(*) into versions from public.ro_cloud_warehouse_segments;
  projected:=jsonb_set(jsonb_set(seed,bag,gear),'{data,ro-survivors.characters.v1,0,level}','2');
  rev:=(public.ro_cloud_commit(lease,base,projected)->>'revision')::uuid;
  assert rev is not null and rev<>base;
  assert (select save#>bag=active and save#>vault->>'count'='5000' and save#>reserve->>'count'='4446'
    from public.ro_cloud_saves);
  assert (select count(*)=versions from public.ro_cloud_warehouse_segments);
  assert (select items=pending from public.ro_cloud_warehouses where digest=repeat('b',64));

  -- Selling one ordinary bag piece is allowed. A changed stored piece is
  -- ambiguous even if its UID is identical. Never add new drops to reserve.
  projected:=jsonb_set(projected,bag,gear-5);
  rev:=(public.ro_cloud_commit(lease,rev,projected)->>'revision')::uuid;
  assert rev is not null and (select save#>bag=active-5 from public.ro_cloud_saves);
  bad:=jsonb_set(projected,bag,gear||'[{"uid":"extra","itemId":1105,"cards":[]}]'::jsonb);
  result:=public.ro_cloud_commit(lease,rev,bad);
  assert result->>'code'='PT422' and current_setting('response.status')='422';
  reset role;
  select captured_at into strict captured from ro_guard.legacy_save_rescue where owner_id=actor and candidate=bad;
  set local role authenticated;
  bad:=jsonb_set(projected,bag||array['6001','refine'],'2');
  assert public.ro_cloud_commit(lease,rev,bad)->>'code'='PT422';
  assert (select revision=rev and save#>bag=active-5 from public.ro_cloud_saves);
  reset role;
  assert (select captured_at=captured from ro_guard.legacy_save_rescue where owner_id=actor);
  assert (select count(*)=versions from public.ro_cloud_warehouse_segments where owner_id=actor);
  -- A size violation is never eligible for rescue and cannot rotate a copy.
  update ro_guard.legacy_save_rescue set next_at='-infinity' where owner_id=actor;
  bad:=jsonb_set(bad,'{data,pad}',to_jsonb(repeat('x',16777216)));
  assert public.ro_cloud_commit(lease,rev,bad)->>'code'='PT422';
  assert (select captured_at=captured from ro_guard.legacy_save_rescue where owner_id=actor);
end;
$$;
rollback;
