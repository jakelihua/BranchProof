"""Verify a downloaded signed JSON receipt. No account or network needed."""
import sys,json
from pathlib import Path
from bittensor_wallet import Keypair
def canon(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'),sort_keys=True)
def verify(path):
    x=json.loads(Path(path).read_text(encoding='utf-8-sig'))
    r=x['receipt']
    k=Keypair(ss58_address=r['miner'])
    if not k.verify(canon(r['challenge'])+'|'+canon(r['result']),bytes.fromhex(r['signature'])):raise ValueError('回执签名不匹配')
    if x.get('block'):
        b=x['block']
        if int(b['hash'][2:10],16)%10000000!=r['challenge']['seed']:raise ValueError('种子不匹配')
    print('任务与模型结果签名相符。公钥',r['miner'])
    print('本工具核验任务及路线签名，未证明模型来源、区块真实性或链上注册。')
if __name__=='__main__':verify(sys.argv[1])
