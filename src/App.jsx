import { useState, useEffect, useRef } from "react";

const PINK = "#FF2D78";
const NAVY = "#0B0F2E";
const NAVY2 = "#151B3E";
const NAVY3 = "#1E2654";
const PINK_DIM = "rgba(255,45,120,0.10)";
const CYAN = "#00E5FF";
const WHITE = "#FFFFFF";
const WHITE70 = "rgba(255,255,255,0.70)";
const WHITE40 = "rgba(255,255,255,0.40)";
const WHITE15 = "rgba(255,255,255,0.12)";
const WHITE08 = "rgba(255,255,255,0.07)";

const WORKER_URL = "https://holy-sunset-bdeb.tvss2p.workers.dev";

const QUESTIONS = [
  { id:"q1", text:"仕事のペースとして自然なのは？", opts:[
    {v:"fast",l:"スピード重視でどんどん動く"},{v:"steady",l:"じっくり丁寧に積み上げる"},{v:"balance",l:"状況に応じて切り替える"}]},
  { id:"q2", text:"職場での人間関係、心地よいのは？", opts:[
    {v:"team",l:"チームで盛り上がれる関係"},{v:"solo",l:"個人作業に集中できる環境"},{v:"small",l:"少人数で深く関わる関係"}]},
  { id:"q3", text:"仕事の目的として最も共感できるのは？", opts:[
    {v:"money",l:"収入・待遇・キャリアアップ"},{v:"mission",l:"社会貢献・意義ある仕事"},{v:"growth",l:"スキルアップ・自己成長"},{v:"fun",l:"楽しさ・やりがい・好きなこと"}]},
  { id:"q4", text:"一番エネルギーが湧く瞬間は？", opts:[
    {v:"create",l:"新しいものを生み出したとき"},{v:"solve",l:"複雑な問題を解決したとき"},{v:"help",l:"誰かの役に立てたとき"},{v:"lead",l:"チームを牽引して達成したとき"}]},
  { id:"q5", text:"職場のルールや意思決定、合うのは？", opts:[
    {v:"rule",l:"明確なルールがあると安心"},{v:"free",l:"自分で判断できる自由度"},{v:"discuss",l:"みんなで話し合って決める"}]},
  { id:"q6", text:"惹かれる会社の規模・文化は？", opts:[
    {v:"big",l:"安定した大企業・老舗"},{v:"startup",l:"成長中のスタートアップ"},{v:"creative",l:"クリエイティブ系・専門企業"},{v:"social",l:"社会課題に取り組むNPO・公共系"}]},
  { id:"q7", text:"ストレスを感じやすい状況は？", opts:[
    {v:"interrupt",l:"突然の割り込み・計画変更"},{v:"routine",l:"毎日同じことの繰り返し"},{v:"people",l:"多くの人と関わり続けること"},{v:"alone",l:"一人で黙々と作業し続けること"}]},
];

const Q_LABELS = {
  q1:{fast:"スピード重視",steady:"じっくり丁寧",balance:"状況に応じて切替"},
  q2:{team:"チームで盛り上がる",solo:"個人集中環境",small:"少人数深く関わる"},
  q3:{money:"収入・キャリアアップ",mission:"社会貢献・意義",growth:"スキル・成長",fun:"楽しさ・やりがい"},
  q4:{create:"新しいものを生み出す",solve:"問題解決",help:"誰かの役に立つ",lead:"チームを牽引"},
  q5:{rule:"明確なルール",free:"自由な判断",discuss:"みんなで話し合い"},
  q6:{big:"大企業・安定",startup:"スタートアップ",creative:"クリエイティブ系",social:"社会課題系"},
  q7:{interrupt:"計画変更がストレス",routine:"繰り返しがストレス",people:"多人数接触がストレス",alone:"一人作業がストレス"},
};

const MBTI_OPTS = ["INTJ","INTP","ENTJ","ENTP","INFJ","INFP","ENFJ","ENFP","ISTJ","ISFJ","ESTJ","ESFJ","ISTP","ISFP","ESTP","ESFP"];
const MBTI_NAMES = {INTJ:"建築家",INTP:"論理学者",ENTJ:"指揮官",ENTP:"討論者",INFJ:"提唱者",INFP:"仲介者",ENFJ:"主人公",ENFP:"運動家",ISTJ:"管理者",ISFJ:"擁護者",ESTJ:"幹部",ESFJ:"領事官",ISTP:"巨匠",ISFP:"冒険家",ESTP:"起業家",ESFP:"エンターテイナー"};
const LOAD_MSGS = ["性格パターンを解析中…","企業タイプと照合中…","職種データを走査中…","相性スコアを計算中…","レポートを生成中…"];

function Particles() {
  const particles = Array.from({length:18},(_,i)=>i);
  return (
    <div style={{position:"absolute",inset:0,overflow:"hidden",pointerEvents:"none",zIndex:0}}>
      {particles.map(i=>(
        <div key={i} style={{
          position:"absolute",
          width: i%3===0?2:1, height: i%3===0?2:1,
          borderRadius:"50%",
          background: i%4===0?PINK:i%4===1?CYAN:WHITE40,
          left:`${(i*17+11)%100}%`,
          top:`${(i*13+7)%100}%`,
          animation:`float${i%3} ${4+i%4}s ease-in-out infinite`,
          animationDelay:`${i*0.4}s`,
          opacity: i%5===0?0.8:0.4,
        }}/>
      ))}
    </div>
  );
}

function GlowOrb({top,left,color,size=300}) {
  return <div style={{position:"absolute",top,left,width:size,height:size,borderRadius:"50%",background:`radial-gradient(circle, ${color} 0%, transparent 70%)`,pointerEvents:"none",zIndex:0}}/>;
}

function FadeIn({children,delay=0}) {
  const [vis,setVis]=useState(false);
  useEffect(()=>{const t=setTimeout(()=>setVis(true),delay);return()=>clearTimeout(t);},[delay]);
  return <div style={{opacity:vis?1:0,transform:vis?"translateY(0)":"translateY(16px)",transition:"opacity 0.5s ease, transform 0.5s ease"}}>{children}</div>;
}

function CompanyCard({type, reason, isGood, index}) {
  const [hov,setHov]=useState(false);
  return (
    <FadeIn delay={index*120}>
      <div
        onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
        style={{
          position:"relative", overflow:"hidden",
          background: isGood ? (hov?`linear-gradient(135deg,${NAVY3},rgba(255,45,120,0.15))`:`linear-gradient(135deg,${NAVY2},${NAVY3})`) : NAVY2,
          border:`1px solid ${isGood?(hov?PINK:"rgba(255,45,120,0.35)"):"rgba(255,255,255,0.08)"}`,
          borderRadius:16, padding:"20px 20px", marginBottom:10,
          transition:"all 0.3s ease",
          boxShadow: isGood&&hov?`0 8px 32px rgba(255,45,120,0.25)`:"none",
        }}>
        {isGood && <div style={{position:"absolute",top:0,left:0,right:0,height:2,background:`linear-gradient(90deg,transparent,${PINK},transparent)`,opacity:hov?1:0.4,transition:"opacity 0.3s"}}/>}
        <div style={{display:"flex",alignItems:"flex-start",gap:14}}>
          <div style={{
            width:42,height:42,borderRadius:12,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,
            background: isGood?`linear-gradient(135deg,${PINK},rgba(255,45,120,0.4))`:WHITE08,
          }}>
            {isGood?"✦":"✕"}
          </div>
          <div style={{flex:1}}>
            <div style={{fontSize:15,fontWeight:700,color:WHITE,marginBottom:6,letterSpacing:"0.01em"}}>{type}</div>
            <div style={{fontSize:13,color:WHITE70,lineHeight:1.7}}>{reason}</div>
          </div>
        </div>
      </div>
    </FadeIn>
  );
}

function JobPill({label, good, index}) {
  const [hov,setHov]=useState(false);
  return (
    <FadeIn delay={index*60}>
      <div
        onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
        style={{
          display:"inline-flex",alignItems:"center",gap:6,
          padding:"7px 14px",borderRadius:30,marginRight:6,marginBottom:8,
          background: good?(hov?`rgba(255,45,120,0.22)`:PINK_DIM):(hov?"rgba(255,255,255,0.06)":WHITE08),
          border:`1px solid ${good?(hov?PINK:"rgba(255,45,120,0.4)"):"rgba(255,255,255,0.1)"}`,
          fontSize:13,color:good?PINK:"rgba(255,255,255,0.55)",
          cursor:"default",transition:"all 0.2s ease",
          boxShadow:good&&hov?`0 0 12px rgba(255,45,120,0.3)`:"none",
        }}>
        <span style={{fontSize:10}}>{good?"▲":"▼"}</span>
        {label}
      </div>
    </FadeIn>
  );
}

function ScoreBar({label, score, index}) {
  const [w,setW]=useState(0);
  useEffect(()=>{const t=setTimeout(()=>setW(score),300+index*100);return()=>clearTimeout(t);},[score,index]);
  return (
    <div style={{marginBottom:14}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
        <span style={{fontSize:13,color:WHITE70}}>{label}</span>
        <span style={{fontSize:13,fontWeight:700,color:PINK}}>{score}%</span>
      </div>
      <div style={{height:4,background:WHITE08,borderRadius:2,overflow:"hidden"}}>
        <div style={{height:"100%",width:`${w}%`,background:`linear-gradient(90deg,${PINK},${CYAN})`,borderRadius:2,transition:"width 1.2s cubic-bezier(0.16,1,0.3,1)"}}/>
      </div>
    </div>
  );
}

function MBTIBadge({type, name}) {
  return (
    <div style={{textAlign:"center",padding:"32px 0 24px"}}>
      <div style={{
        display:"inline-block",position:"relative",
        background:`linear-gradient(135deg,${NAVY3},${NAVY2})`,
        border:`1.5px solid ${PINK}`,borderRadius:24,padding:"28px 40px",
        boxShadow:`0 0 48px rgba(255,45,120,0.3), 0 0 96px rgba(255,45,120,0.12)`,
      }}>
        <div style={{position:"absolute",inset:-1,borderRadius:24,background:`linear-gradient(135deg,${PINK},transparent,${CYAN})`,opacity:0.3,zIndex:-1}}/>
        <div style={{fontSize:11,letterSpacing:"0.2em",color:PINK,marginBottom:8,textTransform:"uppercase"}}>あなたの推定タイプ</div>
        <div style={{fontSize:52,fontWeight:900,letterSpacing:"0.08em",color:WHITE,lineHeight:1,marginBottom:6,textShadow:`0 0 40px ${PINK}`}}>{type}</div>
        <div style={{fontSize:16,color:WHITE70,letterSpacing:"0.05em"}}>{name}</div>
      </div>
    </div>
  );
}

function SectionTitle({children,sub,icon}) {
  return (
    <div style={{marginBottom:16,paddingBottom:12,borderBottom:`1px solid ${WHITE15}`}}>
      <div style={{display:"flex",alignItems:"center",gap:10}}>
        {icon&&<span style={{fontSize:18}}>{icon}</span>}
        <span style={{fontSize:17,fontWeight:700,color:WHITE,letterSpacing:"0.02em"}}>{children}</span>
      </div>
      {sub&&<div style={{fontSize:12,color:WHITE40,marginTop:4,paddingLeft:icon?28:0}}>{sub}</div>}
    </div>
  );
}

export default function App() {
  const [phase,setPhase]=useState("form");
  const [attrs,setAttrs]=useState({gender:"",age:"",situation:"",mbti:""});
  const [answers,setAnswers]=useState({});
  const [free,setFree]=useState({f1:"",f2:"",f3:"",f4:""});
  const [loadMsg,setLoadMsg]=useState(LOAD_MSGS[0]);
  const [loadPct,setLoadPct]=useState(0);
  const [result,setResult]=useState(null);
  const [errDetail,setErrDetail]=useState("");
  const [formPct,setFormPct]=useState(0);
  const intv=useRef(null);

  useEffect(()=>{
    const n=Object.keys(answers).length;
    const a=attrs.gender&&attrs.age&&attrs.situation?3:0;
    setFormPct(Math.round(((n+a)/(7+3))*100));
  },[answers,attrs]);

  const setAns=(q,v)=>setAnswers(p=>({...p,[q]:v}));

  const gL={male:"男性",female:"女性",other:"その他"}[attrs.gender]||"";
  const aL={"10s":"10代","20s_student":"20代(学生)","20s_work":"20代(社会人)","30s":"30代","40s":"40代以上"}[attrs.age]||"";
  const sL={student:"学生",jobhunting:"就活・転職中",working:"在職中",career_change:"キャリアチェンジ検討"}[attrs.situation]||"";

  async function submit() {
    if(!attrs.gender||!attrs.age||!attrs.situation){alert("基本情報（性別・年代・状況）を選択してください");return;}
    if(Object.keys(answers).length<5){alert("Q1〜Q7のうち少なくとも5問に回答してください");return;}
    setPhase("loading"); setLoadPct(0);
    let li=0,lp=0;
    intv.current=setInterval(()=>{li=(li+1)%LOAD_MSGS.length;setLoadMsg(LOAD_MSGS[li]);},2000);
    const pIntv=setInterval(()=>{lp=Math.min(lp+2,92);setLoadPct(lp);},120);

    const at=Object.entries(answers).map(([q,v])=>`${q}: ${Q_LABELS[q]?.[v]||v}`).join("\n");
    const prompt=`あなたはキャリアと性格分析の専門家です。以下のユーザー情報をもとに詳細なキャリア適性診断を行ってください。

【基本情報】性別:${gL} 年代:${aL} 状況:${sL} MBTI:${attrs.mbti||"未診断"}
【選択回答】\n${at}
【好きなこと】${free.f1||"未記入"}
【嫌いなこと】${free.f2||"未記入"}
【理想の働き方】${free.f3||"未記入"}
【現在の状況】${free.f4||"未記入"}

以下のJSONのみ返してください。前置き・説明不要。

{
  "mbti_type":"推定タイプ(例:INFJ)",
  "mbti_name":"タイプ名(例:提唱者)",
  "type_summary":"この人の性格・働き方の傾向を2〜3文で",
  "scores":{"自律性":85,"創造性":72,"協調性":60,"安定志向":45,"リーダーシップ":78},
  "strengths":["強み1","強み2","強み3","強み4"],
  "weaknesses":["注意点1","注意点2","注意点3"],
  "companies_good":[
    {"type":"企業タイプ名(例:戦略系スタートアップ)","reason":"具体的にどんな環境でなぜ合うか2文で","example":"具体的な業種・職場例"},
    {"type":"企業タイプ名2","reason":"理由2文","example":"業種・職場例"},
    {"type":"企業タイプ名3","reason":"理由2文","example":"業種・職場例"}
  ],
  "companies_bad":[
    {"type":"避けるべき企業タイプ1","reason":"なぜ合わないか1〜2文"},
    {"type":"避けるべき企業タイプ2","reason":"理由1〜2文"}
  ],
  "jobs_good":["向いている職種1","職種2","職種3","職種4","職種5"],
  "jobs_bad":["向いていない職種1","職種2","職種3"],
  "tasks_good":["得意な作業タイプ1","作業2","作業3","作業4"],
  "tasks_bad":["苦手な作業1","作業2","作業3"],
  "current_fit":"今の状況や会社との相性コメント(2〜3文)",
  "gender_age_note":"この性別・年代特有の傾向(1〜2文)",
  "advice":"背中を押す前向きなアドバイス(2〜3文)"
}`;

    try {
      const res = await fetch(WORKER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 2048 },
        }),
      });
      const data = await res.json();
      clearInterval(intv.current); clearInterval(pIntv); setLoadPct(100);

      if (data.error) {
        setErrDetail(`Gemini APIエラー [${data.error.code}]: ${data.error.message}`);
        setPhase("error"); return;
      }

      const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      if (!raw) {
        setErrDetail(`レスポンスが空です。finishReason: ${data?.candidates?.[0]?.finishReason||"不明"}`);
        setPhase("error"); return;
      }

      const jsonMatch = raw.match(/```json\s*([\s\S]*?)```/) || raw.match(/```\s*([\s\S]*?)```/);
      const clean = jsonMatch ? jsonMatch[1].trim() : raw.trim();
      let parsed;
      try { parsed = JSON.parse(clean); }
      catch(e) { setErrDetail(`JSON解析エラー。先頭: ${clean.slice(0,150)}`); setPhase("error"); return; }

      setTimeout(()=>{ setResult(parsed); setPhase("result"); }, 400);

    } catch(e) {
      clearInterval(intv.current); clearInterval(pIntv);
      setErrDetail(`通信エラー: ${e.message}`); setPhase("error");
    }
  }

  function reset(){setPhase("form");setAttrs({gender:"",age:"",situation:"",mbti:""});setAnswers({});setFree({f1:"",f2:"",f3:"",f4:""});setResult(null);setErrDetail("");}

  const base={fontFamily:"'Hiragino Sans','Noto Sans JP',sans-serif",background:NAVY,color:WHITE,minHeight:"100vh"};

  return (
    <div style={base}>
      <style>{`
        @keyframes float0{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
        @keyframes float1{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}
        @keyframes float2{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes blink{0%,100%{opacity:1}50%{opacity:0.3}}
        @keyframes glow{0%,100%{box-shadow:0 0 20px rgba(255,45,120,0.4)}50%{box-shadow:0 0 40px rgba(255,45,120,0.8)}}
        @keyframes slideUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
        * { box-sizing:border-box; margin:0; padding:0; }
        select,textarea{background:${NAVY3}!important;color:${WHITE}!important;border:1px solid rgba(255,255,255,0.15)!important;border-radius:10px!important;padding:11px 14px!important;font-family:inherit!important;font-size:14px!important;outline:none!important;width:100%;}
        select:focus,textarea:focus{border-color:${PINK}!important;box-shadow:0 0 0 3px rgba(255,45,120,0.15)!important;}
        textarea{resize:vertical;min-height:80px;line-height:1.6;}
        ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-track{background:${NAVY2}} ::-webkit-scrollbar-thumb{background:${PINK};border-radius:2px}
      `}</style>

      <div style={{maxWidth:660,margin:"0 auto",padding:"0 16px 80px",position:"relative"}}>

        {/* ===== FORM ===== */}
        {phase==="form" && (
          <div style={{animation:"slideUp 0.6s ease both"}}>
            <div style={{position:"relative",textAlign:"center",padding:"52px 0 36px",overflow:"hidden"}}>
              <GlowOrb top={-60} left={-40} color="rgba(255,45,120,0.12)" size={280}/>
              <GlowOrb top={-40} left={300} color="rgba(0,229,255,0.07)" size={220}/>
              <Particles/>
              <div style={{position:"relative",zIndex:1}}>
                <div style={{fontSize:10,letterSpacing:"0.25em",color:PINK,marginBottom:12,textTransform:"uppercase",animation:"blink 3s ease infinite"}}>● Career × MBTI Analysis</div>
                <h1 style={{fontSize:28,fontWeight:900,lineHeight:1.25,letterSpacing:"-0.02em",marginBottom:12,background:`linear-gradient(135deg,${WHITE},${PINK})`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>
                  あなたらしい<br/>働き方を見つけよう
                </h1>
                <p style={{fontSize:14,color:WHITE70,lineHeight:1.7,maxWidth:380,margin:"0 auto"}}>性格・価値観・好き嫌いから、合う企業タイプ・職種・作業スタイルをAIが分析します。</p>
              </div>
            </div>

            <div style={{marginBottom:28}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                <span style={{fontSize:11,color:WHITE40,letterSpacing:"0.08em"}}>COMPLETION</span>
                <span style={{fontSize:11,color:PINK,fontWeight:700}}>{formPct}%</span>
              </div>
              <div style={{height:2,background:WHITE08,borderRadius:1}}>
                <div style={{height:"100%",width:`${formPct}%`,background:`linear-gradient(90deg,${PINK},${CYAN})`,borderRadius:1,transition:"width 0.4s ease"}}/>
              </div>
            </div>

            <Block title="基本情報" sub="年代・性別によって分析視点が変わります" icon="◈">
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                {[
                  {k:"gender",l:"性別",o:[["","選択"],["male","男性"],["female","女性"],["other","その他"]]},
                  {k:"age",l:"年代",o:[["","選択"],["10s","10代（学生）"],["20s_student","20代（学生・就活）"],["20s_work","20代（社会人）"],["30s","30代"],["40s","40代以上"]]},
                  {k:"situation",l:"今の状況",o:[["","選択"],["student","学生（就活前）"],["jobhunting","就職・転職活動中"],["working","働いている（在職中）"],["career_change","キャリアチェンジ検討"]]},
                  {k:"mbti",l:"MBTIタイプ（任意）",o:[["","未診断 / わからない"],...MBTI_OPTS.map(t=>[t,`${t} — ${MBTI_NAMES[t]}`])]},
                ].map(({k,l,o})=>(
                  <div key={k}>
                    <div style={{fontSize:11,color:WHITE40,marginBottom:6,letterSpacing:"0.06em",textTransform:"uppercase"}}>{l}</div>
                    <select value={attrs[k]} onChange={e=>setAttrs(p=>({...p,[k]:e.target.value}))}>
                      {o.map(([v,t])=><option key={v} value={v}>{t}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </Block>

            <Block title="働き方の好み" sub="直感でOK。「どちらかといえば」で選んでください" icon="◈">
              {QUESTIONS.map((q,qi)=>(
                <div key={q.id} style={{marginBottom:20}}>
                  <div style={{fontSize:13,fontWeight:600,color:WHITE,marginBottom:10,display:"flex",gap:10,alignItems:"flex-start"}}>
                    <span style={{color:PINK,fontWeight:900,fontSize:11,letterSpacing:"0.1em",flexShrink:0,marginTop:1}}>Q{qi+1}</span>
                    {q.text}
                  </div>
                  <div style={{display:"flex",flexDirection:"column",gap:6}}>
                    {q.opts.map(o=>{
                      const sel=answers[q.id]===o.v;
                      return (
                        <div key={o.v} onClick={()=>setAns(q.id,o.v)} style={{
                          display:"flex",alignItems:"center",gap:10,padding:"10px 14px",borderRadius:10,cursor:"pointer",
                          border:`1px solid ${sel?PINK:WHITE15}`,
                          background:sel?`linear-gradient(135deg,rgba(255,45,120,0.15),rgba(255,45,120,0.05))`:WHITE08,
                          transition:"all 0.2s ease",
                        }}>
                          <div style={{width:14,height:14,borderRadius:"50%",flexShrink:0,border:`1.5px solid ${sel?PINK:WHITE40}`,background:sel?PINK:"transparent",transition:"all 0.2s"}}/>
                          <span style={{fontSize:13,color:sel?WHITE:WHITE70}}>{o.l}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </Block>

            <Block title="あなたの言葉で" sub="自由記述ほどAIの分析精度が上がります" icon="◈">
              {[
                {k:"f1",l:"好きなこと・得意なこと",ph:"例：データを整理すること、人に教えること、アイデアをカタチにすること"},
                {k:"f2",l:"嫌いなこと・苦手なこと",ph:"例：大勢の前で話すこと、同じことの繰り返し、曖昧な指示"},
                {k:"f3",l:"理想の働き方・将来像",ph:"例：リモートで自由に、40代までに独立、副業しながら"},
                {k:"f4",l:"今の会社・状況（任意）",ph:"例：ケーブルTV会社でマーケ担当。やりがいはあるけどもっとクリエイティブな仕事もしたい"},
              ].map(({k,l,ph})=>(
                <div key={k} style={{marginBottom:16}}>
                  <div style={{fontSize:12,color:WHITE70,marginBottom:6,fontWeight:600}}>{l}</div>
                  <textarea placeholder={ph} value={free[k]} onChange={e=>setFree(p=>({...p,[k]:e.target.value}))}/>
                </div>
              ))}
            </Block>

            <button onClick={submit} style={{
              width:"100%",padding:"16px",borderRadius:14,border:`1.5px solid ${PINK}`,
              background:`linear-gradient(135deg,rgba(255,45,120,0.3),rgba(255,45,120,0.1))`,
              color:WHITE,fontSize:15,fontWeight:700,cursor:"pointer",
              fontFamily:"inherit",letterSpacing:"0.04em",marginTop:4,
              boxShadow:`0 0 24px rgba(255,45,120,0.3)`,animation:"glow 3s ease-in-out infinite",
            }}>
              AIで分析する  →
            </button>
            <div style={{fontSize:11,color:WHITE40,textAlign:"center",marginTop:16,lineHeight:1.7}}>
              入力内容はAI分析のみに使用。結果はMBTI理論と統計的傾向に基づく参考情報です。
            </div>
          </div>
        )}

        {/* ===== LOADING ===== */}
        {phase==="loading" && (
          <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:"70vh",gap:24,animation:"slideUp 0.4s ease"}}>
            <div style={{position:"relative",width:80,height:80}}>
              <div style={{position:"absolute",inset:0,borderRadius:"50%",border:`2px solid ${WHITE08}`}}/>
              <div style={{position:"absolute",inset:0,borderRadius:"50%",border:`2px solid transparent`,borderTopColor:PINK,animation:"spin 0.9s linear infinite"}}/>
              <div style={{position:"absolute",inset:8,borderRadius:"50%",border:`1px solid transparent`,borderTopColor:CYAN,animation:"spin 1.4s linear infinite reverse"}}/>
              <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>◈</div>
            </div>
            <div>
              <div style={{fontSize:15,fontWeight:600,color:WHITE,textAlign:"center",marginBottom:6}}>{loadMsg}</div>
              <div style={{fontSize:12,color:WHITE40,textAlign:"center"}}>Gemini 2.0 Flash が全データを統合分析しています</div>
            </div>
            <div style={{width:240,height:2,background:WHITE08,borderRadius:1,overflow:"hidden"}}>
              <div style={{height:"100%",width:`${loadPct}%`,background:`linear-gradient(90deg,${PINK},${CYAN})`,transition:"width 0.3s ease",borderRadius:1}}/>
            </div>
            <div style={{fontSize:11,color:PINK,fontWeight:700}}>{loadPct}%</div>
          </div>
        )}

        {/* ===== RESULT ===== */}
        {phase==="result" && result && (
          <div style={{animation:"slideUp 0.6s ease"}}>
            <div style={{position:"relative",overflow:"hidden",marginBottom:24,paddingTop:24}}>
              <GlowOrb top={-80} left={-60} color="rgba(255,45,120,0.15)" size={320}/>
              <GlowOrb top={20} left={280} color="rgba(0,229,255,0.08)" size={200}/>
              <Particles/>
              <MBTIBadge type={result.mbti_type} name={result.mbti_name}/>
              <FadeIn delay={300}>
                <p style={{fontSize:14,color:WHITE70,lineHeight:1.8,textAlign:"center",padding:"0 8px",position:"relative",zIndex:1}}>
                  {result.type_summary}
                </p>
              </FadeIn>
            </div>

            <FadeIn delay={100}>
              <Block title="あなたの特性スコア" icon="▸">
                {Object.entries(result.scores||{}).map(([k,v],i)=>(
                  <ScoreBar key={k} label={k} score={v} index={i}/>
                ))}
              </Block>
            </FadeIn>

            <FadeIn delay={200}>
              <Block title="強み & 注意点" icon="▸">
                <div style={{marginBottom:14}}>
                  <div style={{fontSize:11,color:PINK,letterSpacing:"0.1em",marginBottom:8,fontWeight:700}}>STRENGTHS</div>
                  <div style={{display:"flex",flexWrap:"wrap"}}>
                    {(result.strengths||[]).map((s,i)=>(
                      <div key={i} style={{display:"inline-flex",alignItems:"center",gap:5,padding:"6px 13px",borderRadius:30,margin:"0 6px 6px 0",background:`linear-gradient(135deg,rgba(255,45,120,0.2),rgba(255,45,120,0.08))`,border:`1px solid rgba(255,45,120,0.4)`,fontSize:13,color:PINK}}>
                        <span style={{fontSize:9}}>✦</span>{s}
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <div style={{fontSize:11,color:WHITE40,letterSpacing:"0.1em",marginBottom:8,fontWeight:700}}>WATCH OUT</div>
                  <div style={{display:"flex",flexWrap:"wrap"}}>
                    {(result.weaknesses||[]).map((s,i)=>(
                      <div key={i} style={{display:"inline-flex",alignItems:"center",gap:5,padding:"6px 13px",borderRadius:30,margin:"0 6px 6px 0",background:WHITE08,border:`1px solid ${WHITE15}`,fontSize:13,color:WHITE70}}>
                        <span style={{fontSize:9}}>△</span>{s}
                      </div>
                    ))}
                  </div>
                </div>
              </Block>
            </FadeIn>

            <FadeIn delay={300}>
              <Block title="合う企業タイプ" sub="あなたの性格・価値観が活きる組織" icon="▸">
                {(result.companies_good||[]).map((c,i)=>(
                  <CompanyCard key={i} type={c.type} reason={`${c.reason}　例：${c.example}`} isGood={true} index={i}/>
                ))}
              </Block>
            </FadeIn>

            <FadeIn delay={380}>
              <Block title="避けた方がいい企業タイプ" sub="ミスマッチになりやすい環境" icon="▸">
                {(result.companies_bad||[]).map((c,i)=>(
                  <CompanyCard key={i} type={c.type} reason={c.reason} isGood={false} index={i}/>
                ))}
              </Block>
            </FadeIn>

            <FadeIn delay={460}>
              <Block title="向いている職種 / 向いていない職種" icon="▸">
                <div style={{fontSize:11,color:PINK,letterSpacing:"0.1em",marginBottom:8,fontWeight:700}}>RECOMMENDED</div>
                <div style={{marginBottom:16,display:"flex",flexWrap:"wrap"}}>
                  {(result.jobs_good||[]).map((j,i)=><JobPill key={i} label={j} good={true} index={i}/>)}
                </div>
                <div style={{fontSize:11,color:WHITE40,letterSpacing:"0.1em",marginBottom:8,fontWeight:700}}>CAUTION</div>
                <div style={{display:"flex",flexWrap:"wrap"}}>
                  {(result.jobs_bad||[]).map((j,i)=><JobPill key={i} label={j} good={false} index={i}/>)}
                </div>
              </Block>
            </FadeIn>

            <FadeIn delay={520}>
              <Block title="得意な作業 / 苦手な作業" icon="▸">
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                  <div>
                    <div style={{fontSize:11,color:PINK,letterSpacing:"0.1em",marginBottom:10,fontWeight:700}}>GOOD AT</div>
                    {(result.tasks_good||[]).map((t,i)=>(
                      <div key={i} style={{fontSize:13,color:WHITE70,padding:"7px 0",borderBottom:`1px solid ${WHITE08}`,display:"flex",gap:8,alignItems:"center"}}>
                        <span style={{color:PINK,fontSize:10}}>▶</span>{t}
                      </div>
                    ))}
                  </div>
                  <div>
                    <div style={{fontSize:11,color:WHITE40,letterSpacing:"0.1em",marginBottom:10,fontWeight:700}}>STRUGGLE WITH</div>
                    {(result.tasks_bad||[]).map((t,i)=>(
                      <div key={i} style={{fontSize:13,color:"rgba(255,255,255,0.4)",padding:"7px 0",borderBottom:`1px solid ${WHITE08}`,display:"flex",gap:8,alignItems:"center"}}>
                        <span style={{color:WHITE40,fontSize:10}}>▷</span>{t}
                      </div>
                    ))}
                  </div>
                </div>
              </Block>
            </FadeIn>

            <FadeIn delay={580}>
              <Block title="今の状況との相性" icon="▸">
                <p style={{fontSize:14,color:WHITE70,lineHeight:1.8}}>{result.current_fit}</p>
                {result.gender_age_note&&(
                  <div style={{marginTop:14,padding:"12px 14px",borderRadius:10,background:WHITE08,border:`1px solid ${WHITE15}`}}>
                    <span style={{fontSize:11,color:CYAN,letterSpacing:"0.08em",fontWeight:700,display:"block",marginBottom:4}}>TREND NOTE</span>
                    <p style={{fontSize:13,color:WHITE70,lineHeight:1.7}}>{result.gender_age_note}</p>
                  </div>
                )}
              </Block>
            </FadeIn>

            <FadeIn delay={640}>
              <div style={{position:"relative",overflow:"hidden",borderRadius:16,padding:"24px",background:`linear-gradient(135deg,rgba(255,45,120,0.18),rgba(255,45,120,0.05))`,border:`1.5px solid rgba(255,45,120,0.5)`,marginBottom:14,boxShadow:`0 8px 32px rgba(255,45,120,0.15)`}}>
                <div style={{position:"absolute",top:0,left:0,right:0,height:1.5,background:`linear-gradient(90deg,transparent,${PINK},transparent)`}}/>
                <div style={{fontSize:11,color:PINK,letterSpacing:"0.15em",fontWeight:700,marginBottom:10}}>MESSAGE FOR YOU</div>
                <p style={{fontSize:15,color:WHITE,lineHeight:1.85,fontWeight:500}}>{result.advice}</p>
              </div>
            </FadeIn>

            <FadeIn delay={700}>
              <button onClick={reset} style={{width:"100%",padding:"14px",borderRadius:12,border:`1px solid ${WHITE15}`,background:WHITE08,color:WHITE70,fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:"inherit",marginTop:4}}>
                ← もう一度診断する
              </button>
              <div style={{fontSize:11,color:WHITE40,textAlign:"center",marginTop:16,lineHeight:1.7}}>
                この診断はMBTI理論と統計的傾向に基づく参考情報です。最終的なキャリア判断はご自身でご検討ください。
              </div>
            </FadeIn>
          </div>
        )}

        {/* ===== ERROR ===== */}
        {phase==="error" && (
          <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:"60vh",gap:16,animation:"slideUp 0.4s ease"}}>
            <div style={{fontSize:32,color:PINK}}>⚠</div>
            <div style={{fontSize:15,fontWeight:600,color:WHITE}}>分析中にエラーが発生しました</div>
            {errDetail&&<div style={{fontSize:12,color:"#ff6b9d",background:WHITE08,borderRadius:10,padding:"10px 14px",maxWidth:420,wordBreak:"break-all",lineHeight:1.6,border:`1px solid rgba(255,45,120,0.2)`}}>{errDetail}</div>}
            <button onClick={reset} style={{padding:"12px 28px",borderRadius:12,border:`1px solid ${WHITE15}`,background:WHITE08,color:WHITE,fontSize:14,cursor:"pointer",fontFamily:"inherit",marginTop:8}}>
              ← やり直す
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

function Block({title,sub,icon,children}) {
  return (
    <div style={{background:NAVY2,border:`1px solid ${WHITE15}`,borderRadius:16,padding:"20px",marginBottom:12}}>
      <SectionTitle icon={icon} sub={sub}>{title}</SectionTitle>
      {children}
    </div>
  );
}
