// node tests/cloud-legacy-benchmark.mjs [baseline git ref] > results.csv
// Uses only the disposable Unix socket created below. Run on an idle machine.
import {execFileSync, spawnSync} from "node:child_process";
import {mkdtempSync, rmSync, readFileSync} from "node:fs";
import assert from "node:assert/strict";

const baseline = process.argv[2] ?? "origin/main";
const tmp = mkdtempSync("/tmp/ro-legacy-bench-");
const env = {...process.env, LC_ALL:process.platform==="darwin" ? "en_US.UTF-8" : "C"};
delete env.PGHOSTADDR;
delete env.PGSERVICE;
const run = (program,args) => execFileSync(program,args,{env,encoding:"utf8",stdio:"pipe"});
const ctl = (...args) => run("pg_ctl",["-D",tmp+"/db",...args]);
function sql(database, input) {
  const r = spawnSync("psql",["-XqAt","-v","ON_ERROR_STOP=1","-h",tmp,"-U","postgres","-d",database],
    {env,encoding:"utf8",input});
  if (r.status !== 0) throw new Error(r.stderr);
  return r;
}
const fixture = readFileSync("tests/cloud-legacy-benchmark.sql","utf8");
const cases = [
  ["small",0,0],["modern",4999,0],["run",5000,0],
  ["flat",436,0],["drop",436,0],["drop",4975,0],["append",4975,0],
  ["flat",5000,0],["flat",5000,4446],["modern",5000,4446],
  ["unsafe",5000,4446],["overfull",5000,0],["rotate",436,0],
  ["unsafe",5000,4446,13900000],["flat",5000,4446,13900000],
];
let started=false;
try {
  run("initdb",["-D",tmp+"/db","-U","postgres","-E","UTF8","--no-locale","--auth-local=trust","--auth-host=reject"]);
  ctl("-o",`-k ${tmp} -h '' -c autovacuum=off -c checkpoint_timeout=1h -c max_wal_size=2GB`,"-l",tmp+"/log","start");
  started=true;
  sql("postgres",readFileSync("tests/fixtures/guild-auth.sql","utf8"));
  for (const file of ["cloud-save","player-profiles","friends","cloud-save-protection","cloud-handoff",
    "game-security","save-rejections","account-deletion","cloud-run-sync","cloud-full-transport","cloud-warehouse","cloud-bag"]) {
    sql("postgres",run("git",["show",baseline+":server/"+file+".sql"]));
  }
  sql("postgres","update ro_guard.run_sync set enabled=true,bundle_full_bag=true; create database compat template postgres;");
  sql("compat",readFileSync("server/cloud-bag.sql","utf8"));
  console.log("version,case,warehouse,reserve,padding,round,step,status,cpu_ms,wal_bytes,rpc_ms");
  for (let round=1; round<=3; round++) for (const [kind,wh,reserve,padding=0] of cases) {
    const count = padding ? 3 : 8;
    for (const db of round===2 ? ["compat","postgres"] : ["postgres","compat"]) {
      const {stderr,stdout}=sql(db,fixture+`
        begin;
        set local plpgsql.check_asserts=on;
        select pg_temp.legacy_setup('${kind}',${wh},${reserve},${padding});
        set local client_min_messages=log;
        set local log_statement_stats=on;
        ${"select * from pg_temp.legacy_sample();\n".repeat(count)}
        set local log_statement_stats=off;
        rollback;`);
      // getrusage includes the small SQL harness, including payload building.
      const cpu=Array.from(stderr.matchAll(/([\d.]+) s user, ([\d.]+) s system,/g),
        m => ((Number(m[1])+Number(m[2]))*1000).toFixed(3));
      const rows=stdout.trim().split("\n");
      assert.equal(cpu.length,count+1); // final SET ... off also logs its own usage
      assert.equal(rows.length,count);
      const expected=["small","modern","run","append"].includes(kind) ||
        (db==="compat" && !["overfull","unsafe"].includes(kind)) ? "saved" : "PT422";
      rows.forEach((row,i)=>{
        const [status,wal,ms]=row.split("|");
        assert.equal(status,expected,kind);
        console.log([db==="compat"?"compat":"baseline",kind,wh,reserve,padding,round,i+1,status,cpu[i],wal,ms].join(","));
      });
    }
  }
} finally {
  if (started) ctl("-m","fast","stop");
  rmSync(tmp,{recursive:true,force:true});
}
