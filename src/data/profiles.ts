import type {ApiProviderEntry, ApiTrackId, Lang} from '../types'

const sites:Record<string,string>={
 openai:'https://platform.openai.com/api-keys',anthropic:'https://console.anthropic.com/',
 'google-ai-studio':'https://aistudio.google.com/apikey','grok-xai':'https://console.x.ai/',
 deepseek:'https://platform.deepseek.com/',openrouter:'https://openrouter.ai/keys',
 'aliyun-bailian':'https://bailian.console.aliyun.com/',siliconflow:'https://cloud.siliconflow.cn/',
 'volcano-ark':'https://console.volcengine.com/ark','cloudflare-workers-ai':'https://dash.cloudflare.com/',
 runway:'https://dev.runwayml.com/',fal:'https://fal.ai/dashboard/keys'
}

// Examples are copied locally. No credential is ever requested or fetched by the site.
export function profile(e:ApiProviderEntry,track:ApiTrackId,lang:Lang){
 const zh=lang==='zh',video=track==='video',id=e.id
 const say=(en:string,cn:string)=>zh?cn:en
 let baseUrl=e.baseUrl.replace(/\/$/,''),sampleModel=e.modelId,path='/chat/completions'
 let key=e.envKey,protocol='OpenAI Chat',auth='Bearer',extra='',form=''
 const prompt='A chrome turbine turning under studio lights'
 let payload:object={messages:[{role:'user',content:'Hello'}]}
 let quota=e.metrics.freeQuota[lang],access=e.metrics.directAccess[lang],verdict=e.verdict[lang]
 if(track==='text'){
   if(id==='deepseek')sampleModel='deepseek-v4-flash'
   if(id==='anthropic'){
     path='/messages';protocol='Anthropic Messages';sampleModel='claude-sonnet-5-6'
     extra=' -H "anthropic-version: 2023-06-01"';payload={...payload,max_tokens:256}
   }
   if(id==='cloudflare-workers-ai')baseUrl=baseUrl.replace('ACCOUNT_ID','YOUR_ACCOUNT_ID')
   if(id==='openrouter')sampleModel='openrouter/free'
   if(id==='opencode-go'){baseUrl='https://opencode.ai/zen/go/v1';sampleModel='deepseek-v4-flash';access='Go 订阅密钥 · 先确认模型列表'}
   if(id==='grok-xai'){sampleModel='grok-4.3';quota=say('API credits, separate from web plans','API 余额与网页订阅分开');access=say('xAI console key','网页订阅在网页端下单，API 另开密钥')}
   if(id==='volcano-ark'){sampleModel='YOUR_ENDPOINT_ID';access='填入已开通的推理接入点 ID';quota='需开通方舟推理服务'}
 }else{
   protocol=video?'Video jobs':'Image generation'
   quota=say(video?'API credits required before submitting a clip':'Enable paid image inference first',video?'需开通视频推理并准备可用额度':'需开通图像推理并准备可用额度')
   access=say('API key from the provider console','在服务商控制台创建 API Key')
   path='/images/generations';payload={prompt}
   if(id==='openai'){sampleModel='gpt-image-1';verdict='Choose this for instruction-heavy image edits and typography.'}
   if(id==='grok-xai'){sampleModel='grok-imagine-image-2.0';verdict='适合用简短指令反复调整画面和构图。'}
   if(id==='google-ai-studio'){
     baseUrl='https://generativelanguage.googleapis.com/v1beta';sampleModel=video?'veo-3.1-generate-preview':'gemini-3.1-flash-image'
     path='/models/'+sampleModel+(video?':predictLongRunning':':generateContent')
     payload=video?{instances:[{prompt}]}:{contents:[{parts:[{text:'Draw: '+prompt}]}]}
     protocol=video?'Veo · long-running operation':'Gemini generateContent'
     verdict=video?'Use Veo for short shots with synchronized audio.':'Iterate on a design in a multimodal conversation.'
   }
   if(id==='fal'){
     sampleModel=video?'fal-ai/wan/v2.2-a14b/text-to-video':'fal-ai/flux/dev';path='/'+sampleModel;auth='Key';protocol='fal queue'
     verdict=video?'Queue independent text-to-video jobs for a batch of shots.':'Compare FLUX drafts from a batch of prompts.'
   }
   if(id==='stability'){sampleModel='core';path='/stable-image/generate/core';form=' -H "Accept: image/*" -F "prompt='+prompt+'" -F "output_format=webp" -o result.webp';protocol='multipart/form-data';verdict='Render a single WebP draft directly into your project.'}
   if(id==='runway'){
     path='/text_to_video';sampleModel='gen4.5';extra=' -H "X-Runway-Version: 2024-11-06"'
     payload={promptText:prompt,ratio:'1280:720',duration:5}
     verdict=say('Plan a five-second camera move from a single text prompt.','适合用文字预演五秒运镜，先看构图再做长片。')
   }
   if(id==='luma'){path='/generations';payload={prompt,duration:'5s',resolution:'720p'}}
   if(id==='jimeng'||id==='volcano-ark'){
     sampleModel=video?'doubao-seedance-2-6-261215':'doubao-seedream-4-5-251128'
     if(video){path='/contents/generations/tasks';payload={content:[{type:'text',text:prompt}]}}
     access='使用方舟密钥，先开通对应模型';protocol=video?'Ark · Seedance':'Ark · Seedream'
     verdict=video?'用 Seedance 测试中文分镜和连续动作。':'用 Seedream 制作中文海报和商品排版草图。'
   }
   if(id==='aliyun-bailian'){
     baseUrl='https://dashscope.aliyuncs.com/api/v1';path='/services/aigc/text2image/image-synthesis'
     sampleModel='wan2.2-t2i-flash';payload={input:{prompt}};extra=' -H "X-DashScope-Async: enable"';protocol='DashScope · 异步任务';verdict='适合用万相快速批量试构图。'
   }
   if(id==='kling'){
     key='KLING_JWT';sampleModel=video?'kling-v2-master':'kling-v1-5';path=video?'/videos/text2video':'/images/generations'
     payload={model_name:sampleModel,prompt};protocol='Kling REST · JWT';access='用 AccessKey 和 SecretKey 签发短期 JWT'
   }
 }
 const authHeader=id==='anthropic'?'x-api-key':id==='google-ai-studio'&&track!=='text'?'x-goog-api-key':'Authorization'
 const header=authHeader+': '+(authHeader==='Authorization'?auth+' ':'')+'$'+key
 const embed=!['google-ai-studio','kling','fal'].includes(id)||track==='text'
 const body=JSON.stringify(embed?{model:sampleModel,...payload}:payload)
 const env=key+'=YOUR_'+(key==='KLING_JWT'?'JWT':'API_KEY')+'\nBASE_URL='+baseUrl+'\nMODEL='+sampleModel
 const curl='curl -sS -X POST "'+baseUrl+path+'" -H "'+header+'"'+extra+(form||' -H "Content-Type: application/json" -d \''+body+'\'')
 return {verdict,quota,access,protocol,baseUrl,sampleModel,env,curl,officialUrl:sites[id]??e.official[lang]}
}
