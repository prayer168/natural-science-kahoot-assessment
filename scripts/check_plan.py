"""Read-only preflight for the tested Kahoot Excel + editor workflow."""
from pathlib import Path
import json, sys

def require(ok, msg):
    if not ok:
        raise ValueError(msg)

def check(path):
    cfg = json.loads(path.read_text(encoding="utf-8-sig"))
    root = path.parent
    pages = cfg["pages"]
    require(pages and cfg["title"].strip(), "缺標題或頁面")
    rows = {}
    if cfg.get("xlsx"):
        from openpyxl import load_workbook
        f = root / cfg["xlsx"]
        require(f.suffix.lower()==".xlsx" and f.stat().st_size<=1000000,"試算表格式或容量")
        wb = load_workbook(f, read_only=True)
        try:
            sheet = wb.active
            cols = ["Question", "Answer 1", "Answer 2", "Answer 3", "Answer 4", "Time limit", "Correct answer"]
            require(all(str(sheet.cell(8,i).value).startswith(c) for i,c in enumerate(cols,2)), "第 8 列 B:H 欄名有異，請重核官方範本")
            for n, cells in enumerate(sheet.iter_rows(min_row=9,min_col=2,max_col=8),9):
                vals = [c.value for c in cells]
                if all(v is None for v in vals):
                    continue
                require(not any(c.data_type in ('f','e') for c in cells),f"第 {n} 列有公式或錯誤")
                q,*opts,t,key = vals
                while opts and opts[-1] is None:
                    opts.pop()
                require(t in (5,10,20,30,60,120) and str(key) in ('1','2','3','4'),f"第 {n} 列時間或單選答案錯誤")
                rows[n] = dict(question=q, options=opts, seconds=t, correct=int(key))
        finally:
            wb.close()
        require(rows,"空白試算表")
    used, seen, out = [],set(),[]
    slides = images = 0
    for i,item in enumerate(pages,1):
        p = dict(item)
        kind = p["type"]
        label = f"第 {i} 頁"
        if "row" in p:
            r = p["row"]
            require(kind=="quiz" and r in rows and set(p)<= {"type","row","image"},label+" Excel 列號或欄位錯誤")
            used.append(r)
            p.update(rows[r])
        if "image" in p:
            from PIL import Image
            img = (root/p["image"]).resolve()
            require(img.stat().st_size<=50000000,label+" 圖片過大")
            with Image.open(img) as im:
                im.verify()
            p["image"] = str(img)
            images += 1
        if kind=="slide":
            require(p["title"].strip() and p["body"].strip() and set(p)<= {"type","title","body","image"},label+" 投影片欄位錯誤")
            slides += 1
        else:
            require(kind in ("quiz","tf"),label+" 未支援題型")
            q = p["question"].strip()
            require(0<len(q)<=120 and q not in seen,label+" 題幹空白、重複或過長")
            seen.add(q)
            if kind=="tf":
                require("options" not in p,label+" 是非題固定為是、否")
                p["options"]=["是","否"]
            opts = p["options"]
            require(isinstance(opts,list) and 2<=len(opts)<=4 and all(isinstance(v,str) and 0<len(v.strip()) and len(v)<=75 for v in opts),label+" 選項格式錯誤")
            require(len(set(v.strip() for v in opts))==len(opts),label+" 選項重複")
            k=p["correct"]
            require(type(k)==int and 1<=k<=len(opts),label+" 正解越界")
            require(p["seconds"] in (5,10,15,20,30,45,60,90,120,180,240),label+" 時間錯誤")
            p.update(answer=opts[k-1],number=len(seen))
        out.append(dict(p,page=i))
    require(used==list(rows),"Excel 列漏用、重複或順序不符")
    require(len(seen)==cfg["questions"] and slides==cfg["slides"] and images==cfg["images"],"題數、投影片或圖片數不符")
    return dict(title=cfg["title"],excel=len(used),questions=len(seen),slides=slides,images=images,pages=out)

if __name__=="__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    print(json.dumps(check(Path(sys.argv[1]).resolve()),ensure_ascii=False,indent=2))
