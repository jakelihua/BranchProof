"""Local-only Bittensor SDK transport, model miner and read-only test-chain requests."""
import os,sys,asyncio,json,hashlib,re,secrets,threading,time,socket,subprocess,getpass,ssl,webbrowser
from pathlib import Path
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from types import SimpleNamespace
from typing import ClassVar
import certifi,requests,websockets
import bittensor as bt
from bittensor_wallet import Keypair
from bittensor.utils import networking
from bittensor.core.axon import Axon
from bittensor.core.dendrite import Dendrite
from bittensor.core.synapse import Synapse

HERE=Path(__file__).resolve().parent
RUNTIME=Path(os.environ.get("HARBOR_RUNTIME",HERE/"runtime"))
HTML=HERE.parent/'index.html'
CHAIN='wss://test.finney.opentensor.ai:443'
GENESIS='0x8f9cf856bf558a14440e75569c9e58594757048d7b3a84b5d25f6bd978263105'
LOCAL='127.0.0.1'
MODEL='deepseek-flash'
LOCAL_NAME='Qwen2.5-1.5B-Instruct-Q4_K_M'
LLAMA=RUNTIME/'llama-b13171'/'llama-server'
GGUF=RUNTIME/'model.gguf'
secret=os.environ.pop('DEEPSEEK_API_KEY','')
token=secrets.token_hex(24)
child=None
gate=threading.Lock()
LOOPBACK_ONLY='127.0.0.1'
# The demo never needs a public IP lookup or an existing wallet.
networking.get_external_ip=lambda *a,**kw:LOCAL
def key():return Keypair.create_from_mnemonic(Keypair.generate_mnemonic())
def free_port():
    with socket.socket() as s:
        s.bind((LOCAL,0))
        return s.getsockname()[1]
def packed(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'),sort_keys=True)
def digest(x):return hashlib.sha256(packed(x).encode()).hexdigest()
def safe_error(code):return {'error':code}
def local_ready():return LLAMA.is_file() and GGUF.is_file()
def start_model():
    global child,local_port
    if child is not None and child.poll() is None:return True
    if not local_ready():return False
    local_port=free_port()
    child=subprocess.Popen([str(LLAMA),'-m',str(GGUF),'--host',LOCAL,'--port',str(local_port),'-c','3072','-np','1','--no-webui','--offline','--no-warmup','--alias',LOCAL_NAME],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,env={k:v for k,v in os.environ.items() if k in ('HOME','PATH','TMPDIR','LANG','LC_ALL')})
    for _ in range(100):
        if child.poll() is not None:return False
        try:
            if requests.get('http://127.0.0.1:%s/health'%local_port,timeout=.5).status_code==200:return True
        except requests.RequestException:pass
        time.sleep(.18)
    child.terminate()
    return False
async def testnet():
    ctx=ssl.create_default_context(cafile=certifi.where())
    async with websockets.connect(CHAIN,ssl=ctx,open_timeout=10,close_timeout=1,max_size=262144) as ws:
        async def rpc(method,params=[]):
            await ws.send(packed(dict(jsonrpc='2.0',id=1,method=method,params=params)))
            return json.loads(await asyncio.wait_for(ws.recv(),6))['result']
        if await rpc('chain_getBlockHash',[0])!=GENESIS:raise ValueError('wrong network')
        h=await rpc('chain_getFinalizedHead')
        if not re.fullmatch('0x[0-9a-f]{64}',h):raise ValueError('bad head')
        n=int((await rpc('chain_getHeader',[h]))['number'],16)
        if await rpc('chain_getBlockHash',[n])!=h:raise ValueError('bad header')
        return dict(height=n,hash=h,genesis=GENESIS,seed=int(h[2:10],16)%10000000)
MENU=['接下送信委托 / 借灯室钥匙 / 认识阿遥','领一枚邮票 / 领一瓶灯油 / 记下呼号','走旧栈桥 / 乘缆车 / 搭邮艇','拜访邮局 / 进入灯室 / 参观电台','封好邮袋 / 尝试点灯 / 发送呼叫','留守驿站 / 重启发电机 / 切换频段','查询投递 / 归还工具 / 回拨电台','核对邮单 / 检查灯室 / 拜访阿遥','登上邮船 / 搭巡检船 / 乘客轮']
THEMES=['信件是否如约送达，邮票和投递记录是否一致','灯塔照明、灯油消耗和钥匙归还是否一致','熟人记忆、回拨呼号和离港称呼是否一致']
def prompt(t):
    focus=THEMES[t['theme']]
    task='你是原创互动小说《雾港末班船》的试玩员。请自己设计6条不同的九步玩家选择路线，检查'+focus+'。每步按顺序选左、中、右之一，分别用 A、B、C 编码。每条路线恰好9个大写英文字母。前三条围绕任务连贯选择，后三条探索中断、重启、跨任务路径。只输出 json 对象，routes 字段为六个字符串的数组。\n'
    task+='\n'.join(str(i+1)+'. '+a for i,a in enumerate(MENU))
    task+='\n本轮编号 '+str(t['seed'])+'。'
    if t['history']:task+='上轮轨迹和验证器观察（空列表表示未发现），请换不同路线：'+packed(t['history'])
    return [{'role':'system','content':'仅提交符合格式的虚构游戏玩家选择。禁止输出解释。'},{'role':'user','content':task}]
def infer(t):
    remote=t['provider']=='deepseek'
    body=dict(model=MODEL if remote else LOCAL_NAME,messages=prompt(t),temperature=.55,max_tokens=240,stream=False)
    headers={}
    if remote:
        if not secret:return safe_error('missing_key')
        url='https://api.deepseek.com/chat/completions'
        headers={'Authorization':'Bearer '+secret}
        body['response_format']={'type':'json_object'}
        body['thinking']={'type':'disabled'}
    else:
        if not start_model():return safe_error('missing_local')
        url='http://127.0.0.1:%d/v1/chat/completions'%local_port
        body['seed']=t['seed']
        body['response_format']={'type':'json_schema','json_schema':{'name':'voyage','strict':True,'schema':{'type':'object','properties':{'routes':{'type':'array','minItems':6,'maxItems':6,'items':{'type':'string','pattern':'^[ABC]{9}$'}}},'required':['routes'],'additionalProperties':False}}}
    try:
        r=requests.post(url,json=body,headers=headers,allow_redirects=False,timeout=(10,35))
        if r.status_code!=200:return safe_error('http_'+str(r.status_code))
        x=r.json();raw=json.loads(x['choices'][0]['message']['content'])['routes']
        if not isinstance(raw,list):raise ValueError()
        routes=[v for v in raw[:6] if isinstance(v,str) and re.fullmatch('[ABC]{9}',v)]
        usage=x.get('usage',{})
        return dict(routes=routes,invalid=min(6,len(raw))-len(routes),model=body['model'],input=int(usage.get('prompt_tokens') or 0),output=int(usage.get('completion_tokens') or 0))
    except requests.RequestException:return safe_error('network')
    except (KeyError,IndexError,ValueError,TypeError):return safe_error('format')
class VoyageTask(Synapse):
    required_hash_fields:ClassVar[tuple[str,...]]=('challenge',)
    challenge:str=''
    answer:str=''
    proof:str=''
def check_task(t):
    if not isinstance(t,dict) or set(t)!=set(['theme','seed','provider','history']):raise ValueError()
    if t['provider'] not in ('deepseek','local','probe') or type(t['seed'])!=int or not 0<=t['seed']<10000000 or type(t['theme'])!=int or t['theme'] not in range(3):raise ValueError()
    if not isinstance(t['history'],list) or len(t['history'])>6:raise ValueError()
    for h in t['history']:
        if not isinstance(h,list) or len(h)!=2 or not re.fullmatch('[ABC]{9}',h[0]) or not isinstance(h[1],list) or len(h[1])>9 or any(not re.fullmatch('[PLR][123]',k) for k in h[1]):raise ValueError()
    return t
class Bridge:
    def __init__(self):
        self.validator=key()
        self.miner=key()
        account=SimpleNamespace(hotkey=self.miner,coldkeypub=key())
        self.axon=Axon(wallet=account,ip=LOCAL,port=free_port(),external_ip=LOCAL)
        self.axon.fast_config.host=LOCAL
        self.axon.fast_server.config.host=LOCAL
        self.axon.attach(forward_fn=self.respond)
        self.axon.start()
        for i in range(80):
            if self.axon.fast_server.started:break
            time.sleep(.05)
    async def respond(self,synapse:VoyageTask)->VoyageTask:
        if synapse.dendrite.hotkey!=self.validator.ss58_address:raise PermissionError()
        task=check_task(json.loads(synapse.challenge))
        result={'probe':'ok'} if task['provider']=='probe' else await asyncio.to_thread(infer,task)
        synapse.answer=packed(result)
        synapse.proof=self.miner.sign(synapse.challenge+'|'+synapse.answer).hex()
        return synapse
    async def run(self,task):
        challenge=packed(check_task(task))
        async with Dendrite(wallet=self.validator) as d:
            d._get_endpoint_url=lambda info,request_name:'http://127.0.0.1:%d/%s'%(self.axon.port,request_name)
            r=await d.call(self.axon.info(),synapse=VoyageTask(challenge=challenge),timeout=72,deserialize=False)
        if r.dendrite.status_code!=200:raise RuntimeError('SDK status '+str(r.dendrite.status_code))
        if r.challenge!=challenge or not self.miner.verify(challenge+'|'+r.answer,bytes.fromhex(r.proof)):raise ValueError('unverified')
        return dict(result=json.loads(r.answer),signature=r.proof,miner=self.miner.ss58_address,validator=self.validator.ss58_address,challenge=task,verified=True,sdk=bt.__version__)
    def close(self):self.axon.stop()

class API(BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def send_data(self,body,mime='application/json',code=200):
        raw=body.encode() if isinstance(body,str) else packed(body).encode()
        self.send_response(code)
        self.send_header("Cache-Control","no-store")
        self.send_header("X-Content-Type-Options","nosniff")
        self.send_header("X-Frame-Options","DENY")
        self.send_header("Referrer-Policy","no-referrer")
        self.send_header("Content-Type",mime+"; charset=utf-8")
        self.send_header("Content-Length",str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)
    def do_GET(self):
        if self.headers.get('Host')!=self.server.target or self.path!='/':return self.send_error(404)
        body=HTML.read_text().replace('const LIVE_TOKEN=""','const LIVE_TOKEN="'+token+'"')
        self.send_data(body,'text/html')
    def do_POST(self):
        global secret
        if (self.headers.get('Host')!=self.server.target or self.headers.get('Origin')!='http://'+self.server.target
            or self.headers.get('X-Harbor')!=token or self.headers.get('Content-Type')!='application/json'):return self.send_error(403)
        try:
            length=int(self.headers.get('Content-Length','0'))
            if not 0<length<=2048:raise ValueError()
            task=json.loads(self.rfile.read(length))
        except Exception:return self.send_error(400)
        if self.path=='/status':return self.send_data(dict(deepseek=bool(secret),local=local_ready(),sdk=bt.__version__))
        if self.path=='/forget':
            secret=''
            return self.send_data({'ok':True})
        if self.path=='/block':
            try:return self.send_data(asyncio.run(testnet()))
            except Exception:return self.send_data(safe_error('testnet'))
        if self.path!='/voyage':return self.send_error(404)
        if not gate.acquire(False):return self.send_data(safe_error('busy'))
        try:
            outcome=asyncio.run(self.server.bridge.run(task))
            self.send_data(outcome)
        except Exception as e:
            print('SDK 请求未完成',type(e).__name__)
            self.send_data(safe_error('sdk'))
        finally:gate.release()

def serve():
    global secret
    if not secret and sys.stdin.isatty() and '--offline' not in sys.argv:
        secret=getpass.getpass('DeepSeek API Key（输入隐藏，回车可跳过，密钥不保存）: ').strip()
    port=int(os.environ.get('HARBOR_PORT','0'))
    server=ThreadingHTTPServer((LOCAL,port),API)
    server.target=LOCAL+':'+str(server.server_port)
    server.bridge=Bridge()
    try:
        if not asyncio.run(server.bridge.run(dict(provider='probe',theme=0,seed=427,history=[])))['verified']:raise RuntimeError()
        url='http://'+server.target+'/'
        print('BranchProof · Bittensor SDK 本机传输自检通过',flush=True)
        print(url,flush=True)
        print('关闭演示请按 Control + C。密钥仅供当前进程使用。',flush=True)
        if '--no-browser' not in sys.argv:webbrowser.open(url)
        server.serve_forever()
    except KeyboardInterrupt:pass
    finally:
        secret=''
        server.server_close()
        server.bridge.close()
        if child is not None and child.poll() is None:child.terminate()
if __name__=='__main__':serve()
