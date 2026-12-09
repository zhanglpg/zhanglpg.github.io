# Trail Races 20–35 km 看板

中国 + 东亚，只收录有 **20–35 km 组别**的国际知名越野赛。
线上地址：<https://zhanglpg.github.io/trail-races/>

## 文件

| 文件 | 作用 |
|---|---|
| `index.html` | 单文件 React 看板（CDN React + Babel，无构建步骤） |
| `races.json` | 唯一数据源（人工维护 + 每日状态重算） |
| `data.js` | 由 `update.py` 生成，页面实际读取的数据 |
| `update.py` | 每日更新、写数据、git push、生成提醒文本 |

## 每日更新

Hermes cron `ceba0ab6ea26`（`Trail races daily update`，每天 08:10）执行
`~/.hermes/scripts/trail-races-update.py`，后者是一个薄包装，实际运行本目录的
`update.py`。

- `no_agent` 模式：脚本 stdout 就是推送内容；**stdout 为空则什么都不发**。
- 只有重要节点才会输出：报名开放/截止（T-14/T-3/T-1/当天）、抽签结果、
  赛前 30 天、比赛周、赛前一天、比赛日，以及报名状态翻转（开放→售罄/截止）。
- 其余时间静默。

手动运行：

```bash
cd ~/claudews/zhanglpg.github.io/trail-races
python3 update.py --dry-run    # 只看状态和当天应发的提醒
python3 update.py --no-push    # 只更新 races.json / data.js
python3 update.py              # 更新并 push
```

## 数据字段（添加赛事时）

```json
{
  "id": "race-2027",
  "name": "中文名",
  "name_en": "English name",
  "region": "中国内地 | 香港 | 台湾 | 日本 | 韩国",
  "city": "城市",
  "date": "2027-04-18",          // 未知则 null
  "date_text": "2027 年 3 月（待公布）",
  "date_status": "confirmed | estimated | tba",
  "distance_km": 23,
  "climb_m": 1200,
  "cutoff_h": 6.5,
  "category": "EMG 20K",
  "series": "UTMB World Series | Independent | ...",
  "stones": 1,
  "utmb_tenant": "mogan",        // 仅 UTMB 赛事，用于自动状态检查
  "registration": {
    "status": "open | upcoming | tba | closed | sold_out | lottery",
    "opens": "2026-09-23",       // 可空
    "closes": "2027-03-31",      // 可空
    "lottery": null,
    "url": "https://...",
    "entry_url": "https://...",
    "note": "报名说明"
  },
  "why": "一句话推荐理由",
  "priority": 1,
  "my_status": "registered",      // 可选：个人报名状态 registered | confirmed
  "my_note": "已报名，待抽签",
  "my_updated": "2026-12-09",
  "source_url": "https://...",
  "verified_at": "2026-12-09"
}
```

`status` 是人工核验的基准；`update.py` 会：

1. 对 `utmb_tenant` 有值的赛事，从 UTMB 赛事页内嵌 JSON 读取该赛事
   `registration_open / closed / sold_out`，按年份匹配后覆盖状态。
   **人工标记为 `lottery` / `closed` / `sold_out` 的状态不会被覆盖**
   （例如莫干山 2027 预报名已结束、等待 12/30 抽签，UTMB 页面仍显示 open）。
2. 根据 `opens` / `closes` 推导 `upcoming / closing_soon / closed`；
3. 写入 `status` / `status_label` / `days_to_race` / `days_to_close`；
4. 生成 `data.js` 并 push。

UTMB 的 “20K” 是组别名，实际距离常为 20–31 km；本看板按实际距离收录。
日期标 `tba` / `estimated` 的场次，订票前请以官网为准。
