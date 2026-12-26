"""Durable per-work checkpoints. No browser access or authentication data."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import tempfile

def fingerprint(plan):
    data=json.loads(plan.read_text(encoding='utf-8-sig'))
    h=hashlib.sha256(plan.read_bytes())
    for name in [data.get('xlsx')]+[p.get('image') for p in data['pages']]:
        if name:
            h.update(hashlib.sha256((plan.parent/name).read_bytes()).digest())
    return data,h.hexdigest()

def update(path,plan,workspace,event,work_id=None,page=0,step=None):
    data,digest=fingerprint(plan)
    if not workspace.strip() or page<0 or page>len(data['pages']):
        raise ValueError("工作區或頁碼錯誤")
    if work_id and not re.fullmatch(r'[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}',work_id):
        raise ValueError("只接受作品 UUID")
    base=dict(version='1.4.2',workspace=workspace,title=data['title'],digest=digest)
    if path.exists():
        current=json.loads(path.read_text(encoding='utf8'))
        if any(current[k]!=v for k,v in base.items()) or (work_id and current['id'] not in (None,work_id)):
            raise ValueError("檢查點與作品、範圍或教材不符")
    elif event=='begin':
        current=dict(base,id=None,pending=None,verified=[])
    else:
        raise ValueError("檢查點不存在")
    if event=='show':
        return current
    if work_id:
        current['id']=work_id
    action=[step,page]
    if not step or (step in ('page','image','play') and page==0):
        raise ValueError("缺少步驟或頁碼")
    if event=='begin':
        if current['pending'] or action in current['verified']:
            raise ValueError("已有待核對或已驗證的步驟，禁止重送")
        if step=='create' and (current['id'] or current['verified']):
            raise ValueError("作品已存在")
        if not current['id'] and step!='create':
            raise ValueError("先核實作品 ID")
        current['pending']=action
    elif event=='confirm':
        if current['pending']!=action or not current['id']:
            raise ValueError("步驟不符或缺少作品 ID")
        current['verified'].append(action)
        current['pending']=None
    else:
        raise ValueError("未知事件")
    with tempfile.NamedTemporaryFile('w',dir=path.parent,encoding='utf8',delete=False) as f:
        json.dump(current,f,ensure_ascii=False,indent=2)
        f.flush()
        os.fsync(f.fileno())
    os.replace(f.name,path)
    return current

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('path',type=Path)
    p.add_argument('plan',type=Path)
    p.add_argument('workspace')
    p.add_argument('event',choices=['begin','confirm','show'])
    p.add_argument('--work-id')
    p.add_argument('--page',type=int,default=0)
    p.add_argument('--step',choices=['create','import','page','image','save','play'])
    print(json.dumps(update(**vars(p.parse_args())),ensure_ascii=False))
