"use client";
import {useEffect,useMemo,useRef,useState,type ReactNode} from "react";
import {db} from "../lib/db";
import {sharedScores,togetherOptions,type Scores} from "../lib/together";
import type {Dish,Entry,Preferences,Slot} from "../lib/catalog";
type Pair={state:"unlinked"|"pending"|"linked";invite?:string;expires?:string;scores?:Scores};
export default function Together({profile,entries,city,userId,ready,online,zh,onOpen,onBack,renderPhoto}:{profile:Preferences;entries:Entry[];city:string;userId?:string;ready:boolean;online:boolean;zh:boolean;onOpen:(d:Dish)=>void;onBack:()=>void;renderPhoto:(dish:Dish)=>ReactNode}){
 const [pair,setPair]=useState<Pair|null>(null),[invite,setInvite]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState(""),[slot,setSlot]=useState<Slot>("Dinner"),[mode,setMode]=useState<"shared"|"separate">("shared"),[rotation,setRotation]=useState(0),[consent,setConsent]=useState(false);
 const scores=useMemo(()=>sharedScores(profile,entries),[profile,entries]),alive=useRef(true),busyRef=useRef(false),sequence=useRef(0);
 const t=(en:string,cn:string)=>zh?cn:en;
 const enabled=!!userId&&ready&&online&&!!db;
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;sequence.current++}},[]);
 async function rpc(op:string,code?:string,share=false){
  if(!enabled||!db||busyRef.current)return;
  busyRef.current=true;const serial=++sequence.current;setBusy(true);setError("");
  try{
   const {data,error:err}=await db.rpc("mogu_together_action",{op,invite:code??null,scores:share?scores:null});
   if(!alive.current||serial!==sequence.current)return;
   if(err)throw err;
   setPair(data as Pair);
  }catch{if(alive.current&&serial===sequence.current)setError(t("Could not connect. Check the invite or connection and retry.","未能连接，请检查邀请链接或网络后重试。"));}
  finally{busyRef.current=false;if(alive.current&&serial===sequence.current)setBusy(false)}
 }
 useEffect(()=>{if(!enabled)return;void rpc("status");const timer=window.setInterval(()=>void rpc("status"),35000);return()=>window.clearInterval(timer)},[enabled]);
 useEffect(()=>{if(pair?.state==="linked"||pair?.state==="pending")void rpc("sync",undefined,true)},[scores,pair?.state,enabled]);
 const options=useMemo(()=>pair?.state==="linked"&&pair.scores?togetherOptions(city,slot,scores,pair.scores,rotation):null,[city,slot,scores,pair,rotation]);
 const cards=(list:Dish[],partnerOnly=false)=>list.length?list.map(d=>partnerOnly?<div className="together-dish" key={d.id}>{renderPhoto(d)}<span className="together-dish-label"><strong>{d.name}</strong><small>{d.local}</small></span></div>:<button className="together-dish" key={d.id} onClick={()=>onOpen(d)}>{renderPhoto(d)}<span className="together-dish-label"><strong>{d.name}</strong><small>{d.local}</small></span><span aria-hidden="true">›</span></button>):<p>{t("No suitable match yet. Check individual options instead.","暂时没有合适的选择，请查看各自的推荐。")}</p>;
 return <section className="together-page">
 <div className="heading"><button className="outline" onClick={onBack}>{t("‹ Back","‹ 返回")}</button><span>{city}</span></div>
 <div className="intro"><div><div className="eyebrow">TOGETHER</div><h1>{t("A table for two.","两个人的餐桌。")}</h1><p>{t("Different tastes. One good meal.","不同口味，一起好好吃饭。")}</p></div></div>
 {!enabled?<p>{t("Sign in and connect to the internet to use Together.","登录并连接网络后使用 Together。")}</p>:!pair?<p role="status">{busy?t("Loading…","加载中…"):t("Connection unavailable.","无法连接。")} <button className="outline" disabled={busy} onClick={()=>void rpc("status")}>{t("Retry","重试")}</button></p>:pair.state==="unlinked"?<article className="meal together-setup"><h2>{t("Link your tables","连接你们的餐桌")}</h2><p>{t("Share dish recommendation scores and exclusions only with your partner. Your health notes, questionnaire and journal remain private. Either person can disconnect anytime.","仅与伴侣分享菜品推荐分数和忌口筛选。健康记录、问卷和饮食日记保持私密，任一方可随时解除连接。")}</p><label className="together-consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/>{t("I agree to share dish scores and exclusions.","我同意分享菜品分数和忌口筛选。")}</label><button className="primary" disabled={!consent||busy} onClick={()=>void rpc("create",undefined,true)}>{t("Create an invite","创建邀请")}</button><label>{t("Or enter your partner’s invitation code","或输入伴侣的邀请码")}<input value={invite} onChange={e=>setInvite(e.target.value)} placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" autoComplete="off"/></label><button className="outline" disabled={!consent||busy||!invite.trim()} onClick={()=>void rpc("join",invite.trim(),true)}>{t("Join their table","加入对方餐桌")}</button></article>:pair.state==="pending"?<article className="meal together-setup"><h2>{t("Invite someone","邀请伴侣")}</h2><p>{t("Share this one-time code privately. It expires after 24 hours.","请私下分享此一次性邀请码，24小时内有效。")}</p><input aria-label="Invitation code" readOnly value={pair.invite||""}/><button className="primary" onClick={async()=>{try{await navigator.clipboard.writeText(pair.invite||"");setError(t("Invite copied.","已复制邀请码。"))}catch{setError(t("Select and copy the code manually.","请手动选择并复制代码。"))}}}>{t("Copy invite","复制邀请")}</button><button className="outline" disabled={busy} onClick={()=>void rpc("status")}>{t("Check connection","检查连接")}</button><button className="outline" disabled={busy} onClick={()=>void rpc("leave")}>{t("Cancel invite","取消邀请")}</button></article>:<><div className="together-status">{t("Connected · personal journals stay separate","已连接 · 各自日记保持独立")}</div><div className="together-tabs">{(["Breakfast","Lunch","Dinner","Snack"] as Slot[]).map(s=><button key={s} aria-pressed={slot===s} onClick={()=>{setSlot(s);setRotation(0)}}>{zh?({Breakfast:"早餐",Lunch:"午餐",Dinner:"晚餐",Snack:"加餐"}[s]):s}</button>)}</div><div className="together-tabs together-modes"><button aria-pressed={mode==="shared"} onClick={()=>setMode("shared")}>{t("Share a dish","一起点菜")}</button><button aria-pressed={mode==="separate"} onClick={()=>setMode("separate")}>{t("Separate orders","各自点菜")}</button></div>
 {options&&<article className="meal together-results">{mode==="shared"?<><h2>{t("Fits both profiles","符合双方偏好")}</h2>{cards(options.shared)}<p>{t("Check ingredients and preparation with the restaurant; scores are not an allergy or nutrition guarantee.","请与商家确认配料和做法；推荐分数不保证过敏安全或营养数值。")}</p></>:<><h2>{t("Your options","你的选择")}</h2>{cards(options.mine)}<h2>{t("Their options","对方的选择")}</h2>{cards(options.theirs,true)}<p>{t("Partner options are for them, not for you. Check individual ingredients before ordering.","对方的选项仅供对方参考，请各自核实配料。")}</p></>}</article>}
 <button className="outline" disabled={busy} onClick={()=>void rpc("sync",undefined,true)}>{t("Refresh tastes","刷新口味")}</button><p className="muted">{t("Each person logs their own meal. To disconnect, remove your link below.","每个人分别记录自己的餐食。可在下方解除连接。")}</p><button className="outline" disabled={busy} onClick={()=>{if(window.confirm(t("Disconnect both accounts from Together?","解除两个人的 Together 连接？")))void rpc("leave")}}>{t("Disconnect","解除连接")}</button></>}
 {error&&<p role="status">{error}</p>}
 </section>
}
