"use client";

import { useEffect, useMemo, useState } from "react";
import { Camera, Check, Clipboard, Edit3, Globe2, Plus, Save, Sparkles, Trash2, X } from "lucide-react";

type Lang = "zh" | "en";
type Form = { address:string; sqft:string; date:string; time:string; photographer:string; projects:string[]; other:string; notes:string; contact:string; phone:string; access:string };
type Template = { id:string; name:string; projects:string[]; other?:string };
type Project = { id:string; zh:string; en:string; price?:number; sized?:"photo"|"video"|"3d"|"floor" };

const EMPTY:Form = { address:"",sqft:"",date:"",time:"",photographer:"",projects:[],other:"",notes:"",contact:"",phone:"",access:"" };
const PHOTOGRAPHERS = ["Miao","Tiger","William","Peter","Xixi","Xinyue","Alvin"];
const PROJECTS:Project[] = [
  {id:"photos",zh:"房屋照片",en:"Property Photos",sized:"photo"},
  {id:"video",zh:"房屋视频",en:"Property Video",sized:"video"},
  {id:"matterport",zh:"Matterport 3D",en:"Matterport 3D",sized:"3d"},
  {id:"zillow",zh:"Zillow 3D",en:"Zillow 3D",sized:"3d"},
  {id:"floor",zh:"Floor Plan",en:"Floor Plan",sized:"floor"},
  {id:"drone_photo",zh:"Drone 航拍照片",en:"Drone Photos",price:99},
  {id:"drone_video",zh:"Drone 航拍视频",en:"Drone Video",price:199},
  {id:"twilight_photo",zh:"Twilight 黄昏照片",en:"Twilight Photos",price:199},
  {id:"twilight_video",zh:"Twilight 黄昏视频",en:"Twilight Video",price:299},
  {id:"marketing_short",zh:"Marketing Short Video",en:"Marketing Short Video",price:299},
  {id:"slideshow",zh:"Marketing Slideshow",en:"Marketing Slideshow",price:99},
  {id:"social_video",zh:"Social Media Video 加购",en:"Social Media Video Add-on",price:200},
  {id:"staging",zh:"Virtual Staging",en:"Virtual Staging"},
  {id:"portrait",zh:"Agent Portrait",en:"Agent Portrait"},
  {id:"other",zh:"其他",en:"Other"},
];
const SIZED = {
  photo:[300,350,400,450,550], video:[400,450,500,550,650], "3d":[200,250,300,350,400], floor:[150,200,250,300,350]
};
const EXTRA = { photo:50, video:100, "3d":50, floor:50 };

const TEXT = {
 zh:{title:"拍摄任务生成器",sub:"填写信息，自动计算价格并生成任务",saved:"草稿已自动保存",info:"拍摄信息",address:"房屋地址",addressPh:"例如：123 Example Street, Irvine, CA",sqft:"房屋尺寸（SQ FT）",sqftPh:"例如：2500",sqftTip:"输入面积后，照片、视频、3D 和 Floor Plan 将自动更新价格",date:"拍摄日期",time:"拍摄时间",projects:"拍摄项目",quick:"快速模板",mine:"我的模板",custom:"自定义项目",notes:"备注",notesPh:"例如：请重点拍摄厨房、后院和社区设施",contact:"联系人姓名",phone:"联系人电话",access:"门锁密码或进入方式",accessPh:"例如：Lockbox 1234",generate:"生成任务",result:"任务文字",resultSub:"确认无误后即可复制发送",copy:"一键复制",copied:"复制成功",clear:"清空内容",edit:"编辑信息",save:"保存常用模板",templateName:"模板名称",cancel:"取消",saveNow:"保存模板",empty:"请至少填写一项信息后再生成",needProject:"请至少选择一个拍摄项目",templateSaved:"模板已保存",confirm:"确定清空所有内容吗？",footer:"所有内容仅保存在当前设备",task:"📸 拍摄任务",closing:"请摄影师提前到达，并在拍摄完成后在群里回复。",pricePending:"价格待定",sizeNeeded:"输入面积后显示价格",estimate:"价格明细",total:"总价",sizeLine:"🏠房屋尺寸",priceLine:"💰价格明细",totalLine:"💵总价"},
 en:{title:"Shoot Task Generator",sub:"Enter details, calculate pricing, and create a task",saved:"Draft saved automatically",info:"Shoot details",address:"Property address",addressPh:"e.g. 123 Example Street, Irvine, CA",sqft:"Property size (SQ FT)",sqftPh:"e.g. 2500",sqftTip:"Size-based pricing updates automatically for Photos, Video, 3D, and Floor Plan",date:"Shoot date",time:"Shoot time",projects:"Services",quick:"Quick templates",mine:"My templates",custom:"Custom service",notes:"Notes",notesPh:"e.g. Please highlight the kitchen, backyard, and amenities",contact:"Contact name",phone:"Contact phone",access:"Access instructions",accessPh:"e.g. Lockbox 1234",generate:"Generate task",result:"Task message",resultSub:"Review, then copy and send",copy:"Copy message",copied:"Copied",clear:"Clear",edit:"Edit details",save:"Save as template",templateName:"Template name",cancel:"Cancel",saveNow:"Save template",empty:"Add at least one detail before generating",needProject:"Select at least one service",templateSaved:"Template saved",confirm:"Clear all details?",footer:"Everything stays on this device",task:"📸 Shoot Assignment",closing:"Please arrive early and reply in the group when the shoot is complete.",pricePending:"Price pending",sizeNeeded:"Enter size for price",estimate:"Price breakdown",total:"Total",sizeLine:"🏠Property size",priceLine:"💰Price breakdown",totalLine:"💵Total"}
};

function sizedPrice(type:keyof typeof SIZED,sqft:number){
  if(!sqft) return null;
  if(sqft<2000)return SIZED[type][0]; if(sqft<3000)return SIZED[type][1]; if(sqft<4000)return SIZED[type][2]; if(sqft<5000)return SIZED[type][3];
  return SIZED[type][4] + (sqft>7999 ? Math.ceil((sqft-7999)/1000)*EXTRA[type] : 0);
}

export default function Home(){
 const [lang,setLang]=useState<Lang>("zh"),[form,setForm]=useState<Form>(EMPTY),[ready,setReady]=useState(false),[generated,setGenerated]=useState(""),[toast,setToast]=useState(""),[modal,setModal]=useState(false),[name,setName]=useState(""),[templates,setTemplates]=useState<Template[]>([]); const t=TEXT[lang];
 useEffect(()=>{try{const d=localStorage.getItem("shoot-task-draft"),s=localStorage.getItem("shoot-task-templates"),l=localStorage.getItem("shoot-task-lang") as Lang|null;if(d){const old=JSON.parse(d);setForm({...EMPTY,...old,projects:(old.projects||[]).map((x:string)=>x==="drone"?"drone_photo":x==="twilight"?"twilight_photo":x)})}if(s)setTemplates(JSON.parse(s));if(l==="zh"||l==="en")setLang(l)}catch{}setReady(true)},[]);
 useEffect(()=>{if(ready)localStorage.setItem("shoot-task-draft",JSON.stringify(form))},[form,ready]); useEffect(()=>{if(ready)localStorage.setItem("shoot-task-lang",lang)},[lang,ready]);
 const sqft=Math.max(0,Number(form.sqft)||0), label=(id:string)=>{const p=PROJECTS.find(x=>x.id===id);return p?(lang==="zh"?p.zh:p.en):id}, price=(id:string)=>{const p=PROJECTS.find(x=>x.id===id);return p?.sized?sizedPrice(p.sized,sqft):p?.price??null};
 const priced=form.projects.map(id=>({id,name:id==="other"?(form.other.trim()||label(id)):label(id),value:price(id)})); const total=priced.reduce((n,x)=>n+(x.value||0),0),hasPending=priced.some(x=>x.value===null);
 const flash=(x:string)=>{setToast(x);setTimeout(()=>setToast(""),2200)},update=(k:keyof Form,v:string|string[])=>setForm(f=>({...f,[k]:v})),toggle=(id:string)=>update("projects",form.projects.includes(id)?form.projects.filter(x=>x!==id):[...form.projects,id]);
 const message=useMemo(()=>{
  let dv="",tv=form.time;
  if(form.date)dv=new Intl.DateTimeFormat(lang==="zh"?"zh-CN":"en-US",lang==="zh"?{year:"numeric",month:"long",day:"numeric",weekday:"short",timeZone:"UTC"}:{year:"numeric",month:"long",day:"numeric",timeZone:"UTC"}).format(new Date(form.date+"T12:00:00Z"));
  if(form.time&&lang==="en"){const[h,m]=form.time.split(":").map(Number);tv=new Intl.DateTimeFormat("en-US",{hour:"numeric",minute:"2-digit"}).format(new Date(2020,1,1,h,m))}
  const L=lang==="zh"?{a:"📍地址",d:"📅日期",ti:"⏰时间",pg:"📷摄影师",p:"🎬项目",c:"👤联系人",ph:"📞电话",ac:"🔑进入方式",n:"📝备注"}:{a:"📍Address",d:"📅Date",ti:"⏰Time",pg:"📷Photographer",p:"🎬Services",c:"👤Contact",ph:"📞Phone",ac:"🔑Access",n:"📝Notes"};
  const chosen=priced.map(x=>x.name).filter(Boolean).join(lang==="zh"?"、":", "),lines=[t.task,""];
  [[L.a,form.address],[t.sizeLine,form.sqft?`${Number(form.sqft).toLocaleString()} SQ FT`:""],[L.d,dv],[L.ti,tv],[L.pg,form.photographer],[L.p,chosen],[L.c,form.contact],[L.ph,form.phone],[L.ac,form.access],[L.n,form.notes]].forEach(([k,v])=>{if(v.trim())lines.push(`${k}：${v.trim()}`)});
  if(priced.length){lines.push("",`${t.priceLine}：`);priced.forEach(x=>lines.push(`• ${x.name}：${x.value===null?t.pricePending:`$${x.value}`}`));lines.push(`${t.totalLine}：$${total}${hasPending?` + ${t.pricePending}`:""}`)}
  lines.push("",t.closing);return lines.join("\n")
 },[form,lang,priced,total,hasPending,t]);
 const generate=()=>{if(!Object.values(form).some(v=>Array.isArray(v)?v.length:v.trim()))return flash(t.empty);setGenerated(message);setTimeout(()=>document.getElementById("result")?.scrollIntoView({behavior:"smooth"}),50)},copyIt=async()=>{try{await navigator.clipboard.writeText(generated)}catch{const e=document.createElement("textarea");e.value=generated;document.body.appendChild(e);e.select();document.execCommand("copy");e.remove()}flash(t.copied)},clear=()=>{if(confirm(t.confirm)){setForm(EMPTY);setGenerated("")}},saveTemplate=()=>{if(!name.trim()||!form.projects.length)return flash(!form.projects.length?t.needProject:t.templateName);const next=[...templates,{id:crypto.randomUUID(),name:name.trim(),projects:form.projects,other:form.other}];setTemplates(next);localStorage.setItem("shoot-task-templates",JSON.stringify(next));setName("");setModal(false);flash(t.templateSaved)},remove=(id:string)=>{const next=templates.filter(x=>x.id!==id);setTemplates(next);localStorage.setItem("shoot-task-templates",JSON.stringify(next))};
 return <main className="mx-auto min-h-screen max-w-3xl px-4 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-6 sm:pt-10">
  <header className="mb-6 flex items-start justify-between gap-3"><div className="flex gap-3"><div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand text-white shadow-lg"><Camera size={23}/></div><div><h1 className="text-xl font-extrabold sm:text-2xl">{t.title}</h1><p className="mt-1 text-sm text-slate-500">{t.sub}</p></div></div><button className="btn min-h-10 shrink-0 border border-slate-200 bg-white px-3" onClick={()=>setLang(lang==="zh"?"en":"zh")}><Globe2 size={17}/>{lang==="zh"?"EN":"中文"}</button></header>
  <section className="card"><div className="mb-5 flex items-center justify-between"><h2 className="font-bold">{t.info}</h2><span className="flex items-center gap-1 text-xs text-brand"><Check size={14}/>{t.saved}</span></div><div className="space-y-5">
   <Field label={t.address}><input className="field" value={form.address} onChange={e=>update("address",e.target.value)} placeholder={t.addressPh} autoComplete="street-address"/></Field>
   <Field label={t.sqft}><input className="field" type="number" inputMode="numeric" min="0" value={form.sqft} onChange={e=>update("sqft",e.target.value)} placeholder={t.sqftPh}/><span className="mt-1.5 block text-xs text-slate-500">{t.sqftTip}</span></Field>
   <div className="grid grid-cols-2 gap-3"><Field label={t.date}><input className="field" type="date" value={form.date} onChange={e=>update("date",e.target.value)}/></Field><Field label={t.time}><input className="field" type="time" value={form.time} onChange={e=>update("time",e.target.value)}/></Field></div>
   <Field label={lang==="zh"?"摄影师":"Photographer"}><select className="field" value={form.photographer} onChange={e=>update("photographer",e.target.value)}><option value="">{lang==="zh"?"请选择摄影师":"Select photographer"}</option>{PHOTOGRAPHERS.map(person=><option key={person} value={person}>{person}</option>)}</select></Field>
   {templates.length>0&&<div><label className="label">{t.mine}</label><div className="flex flex-wrap gap-2">{templates.map(x=><div key={x.id} className="flex items-center rounded-full border border-slate-200 bg-white"><button className="min-h-10 px-3 text-sm font-semibold" onClick={()=>setForm(f=>({...f,projects:x.projects,other:x.other||""}))}>{x.name}</button><button className="grid h-10 w-9 place-items-center text-slate-400" onClick={()=>remove(x.id)}><X size={15}/></button></div>)}</div></div>}
   <div><label className="label">{t.projects}</label><div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{PROJECTS.map(p=>{const on=form.projects.includes(p.id),v=price(p.id);return <button key={p.id} type="button" aria-pressed={on} onClick={()=>toggle(p.id)} className={`flex min-h-14 items-center gap-2 rounded-xl border px-3 text-left text-sm font-semibold ${on?"border-brand bg-brand-pale text-brand-dark":"border-slate-200 bg-white text-slate-600"}`}><span className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border ${on?"border-brand bg-brand text-white":"border-slate-300"}`}>{on&&<Check size={14}/>}</span><span><span className="block">{lang==="zh"?p.zh:p.en}</span><span className={`block text-xs ${v===null?"text-slate-400":"text-brand"}`}>{v===null?(p.sized&&!sqft?t.sizeNeeded:t.pricePending):`$${v}`}</span></span></button>})}</div></div>
   {form.projects.includes("other")&&<Field label={t.custom}><input className="field" value={form.other} onChange={e=>update("other",e.target.value)} autoFocus/></Field>}
   {form.projects.length>0&&<div className="rounded-2xl border border-brand/20 bg-brand-pale p-4"><h3 className="mb-3 font-bold">{t.estimate}</h3><div className="space-y-2 text-sm">{priced.map(x=><div className="flex justify-between gap-3" key={x.id}><span>{x.name}</span><strong>{x.value===null?t.pricePending:`$${x.value}`}</strong></div>)}</div><div className="mt-3 flex justify-between border-t border-brand/20 pt-3 text-lg font-extrabold"><span>{t.total}</span><span>${total}{hasPending&&<small className="ml-1 text-xs font-medium text-slate-500">+ {t.pricePending}</small>}</span></div></div>}
   <div className="grid gap-5 sm:grid-cols-2"><Field label={t.contact}><input className="field" value={form.contact} onChange={e=>update("contact",e.target.value)} autoComplete="name"/></Field><Field label={t.phone}><input className="field" type="tel" inputMode="tel" value={form.phone} onChange={e=>update("phone",e.target.value)} autoComplete="tel"/></Field></div>
   <Field label={t.access}><input className="field" value={form.access} onChange={e=>update("access",e.target.value)} placeholder={t.accessPh}/></Field><Field label={t.notes}><textarea className="field min-h-28 resize-y" value={form.notes} onChange={e=>update("notes",e.target.value)} placeholder={t.notesPh}/></Field><button className="btn w-full bg-brand text-base text-white shadow-lg" onClick={generate}><Sparkles size={19}/>{t.generate}</button>
  </div></section>
  {generated&&<section id="result" className="card mt-5 scroll-mt-4"><h2 className="font-bold">{t.result}</h2><p className="mb-4 mt-1 text-sm text-slate-500">{t.resultSub}</p><pre className="whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-50 p-4 font-sans text-[15px] leading-7 text-slate-700">{generated}</pre><div className="mt-4 grid grid-cols-2 gap-2"><button className="btn col-span-2 bg-brand text-white" onClick={copyIt}><Clipboard size={18}/>{t.copy}</button><button className="btn border border-slate-200 bg-white" onClick={()=>{setGenerated("");scrollTo({top:0,behavior:"smooth"})}}><Edit3 size={17}/>{t.edit}</button><button className="btn border border-slate-200 bg-white" onClick={()=>setModal(true)}><Save size={17}/>{t.save}</button><button className="btn col-span-2 border border-red-100 bg-red-50 text-red-600" onClick={clear}><Trash2 size={17}/>{t.clear}</button></div></section>}
  <p className="mt-6 text-center text-xs text-slate-400">{t.footer}</p>{toast&&<div role="status" className="fixed bottom-8 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white shadow-xl"><Check size={17}/>{toast}</div>}
  {modal&&<div className="fixed inset-0 z-40 flex items-end bg-ink/45 p-3 backdrop-blur-sm sm:items-center sm:justify-center" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(false)}}><div className="w-full rounded-2xl bg-white p-5 shadow-2xl sm:max-w-md"><div className="mb-4 flex items-center justify-between"><h3 className="font-bold">{t.save}</h3><button className="grid h-10 w-10 place-items-center rounded-full bg-slate-100" onClick={()=>setModal(false)}><X size={18}/></button></div><Field label={t.templateName}><input className="field" value={name} onChange={e=>setName(e.target.value)} autoFocus onKeyDown={e=>e.key==="Enter"&&saveTemplate()}/></Field><div className="mt-4 grid grid-cols-2 gap-2"><button className="btn bg-slate-100" onClick={()=>setModal(false)}>{t.cancel}</button><button className="btn bg-brand text-white" onClick={saveTemplate}><Plus size={17}/>{t.saveNow}</button></div></div></div>}
 </main>
}
function Field({label,children}:{label:string;children:React.ReactNode}){return <label className="block"><span className="label">{label}</span>{children}</label>}
